import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      if (
        entry.name === 'node_modules' ||
        entry.name === 'dist' ||
        entry.name === '.git' ||
        entry.name === 'exported-games'
      ) {
        continue;
      }
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Map folder name to the exported GameDefinition variable in index.ts
const EXPORT_VAR_MAP = {
  hashdice: 'hashDiceGame',
  'hash-dice': 'hashDiceGame',
  videopoker: 'videopokerGame',
  'video-poker': 'videopokerGame',
  coinflip: 'coinflipGame',
  'coin-flip': 'coinflipGame',
  'russian-roulette': 'russianRouletteGame',
};

function getGameExportVar(folder) {
  const key = folder.toLowerCase().replace(/[-_]/g, '');
  if (key === 'hashdice') return 'hashDiceGame';
  return EXPORT_VAR_MAP[folder] || `${folder}Game`;
}

async function main() {
  const args = process.argv.slice(2);
  const gameInput = args[0];

  if (!gameInput) {
    console.error('❌ Error: Please specify the game(s) to export.');
    console.log('Usage: npm run export:game <game_names> [output_dir]');
    console.log('Example: npm run export:game tower');
    console.log('Example: npm run export:game tower,mines');
    console.log('Example: npm run export:game tower,mines,double ../client-frontend');
    process.exit(1);
  }

  const requestedGames = gameInput
    .split(',')
    .map((g) => g.trim().toLowerCase())
    .filter(Boolean);

  const gamesDir = path.join(rootDir, 'src/games');
  const availableFolders = fs
    .readdirSync(gamesDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'core')
    .map((d) => d.name);

  const matchedGames = [];

  for (const req of requestedGames) {
    const cleanReq = req.replace(/_game$/, '').replace(/-/g, '');
    const match = availableFolders.find(
      (folder) =>
        folder.toLowerCase() === req ||
        folder.toLowerCase() === cleanReq ||
        folder.toLowerCase().replace(/-/g, '') === cleanReq
    );

    if (!match) {
      console.error(`❌ Error: Game '${req}' not found in src/games/. Available games:`);
      console.log(availableFolders.join(', '));
      process.exit(1);
    }

    if (!matchedGames.some((m) => m.folder === match)) {
      matchedGames.push({
        id: match,
        folder: match,
        exportVar: getGameExportVar(match),
      });
    }
  }

  const defaultOutName = `winpeer-frontend-${matchedGames.map((m) => m.folder).join('-')}`;
  const outDir = path.resolve(args[1] || path.join(rootDir, 'exported-games', defaultOutName));

  console.log(`\n📦 Exporting Frontend Package for: [${matchedGames.map((m) => m.folder).join(', ')}]`);
  console.log(`📂 Destination: ${outDir}\n`);

  fs.mkdirSync(outDir, { recursive: true });

  // 1. Copy Root Configuration Files
  const rootFiles = [
    'package.json',
    'package-lock.json',
    'tsconfig.json',
    'tsconfig.node.json',
    'vite.config.ts',
    'tailwind.config.js',
    'index.html',
    '.gitignore',
  ];

  for (const file of rootFiles) {
    const srcPath = path.join(rootDir, file);
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, path.join(outDir, file));
    }
  }

  // 2. Copy public directory
  copyDirRecursive(path.join(rootDir, 'public'), path.join(outDir, 'public'));

  // 3. Copy base src directories (excluding games)
  const baseSrcDirs = [
    'app',
    'assets',
    'auth',
    'design-system',
    'landing',
    'profile',
    'provably-fair',
    'services',
    'shared',
    'types',
  ];

  for (const dir of baseSrcDirs) {
    copyDirRecursive(path.join(rootDir, 'src', dir), path.join(outDir, 'src', dir));
  }

  // 4. Copy src root files
  const srcRootFiles = ['App.tsx', 'main.tsx', 'index.css', 'vite-env.d.ts'];
  for (const file of srcRootFiles) {
    const srcPath = path.join(rootDir, 'src', file);
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, path.join(outDir, 'src', file));
    }
  }

  // 5. Setup src/games structure in output
  const outGamesDir = path.join(outDir, 'src/games');
  fs.mkdirSync(outGamesDir, { recursive: true });

  // Copy src/games/core (shared game framework) & types
  copyDirRecursive(path.join(rootDir, 'src/games/core'), path.join(outGamesDir, 'core'));
  if (fs.existsSync(path.join(rootDir, 'src/games/types.ts'))) {
    fs.copyFileSync(path.join(rootDir, 'src/games/types.ts'), path.join(outGamesDir, 'types.ts'));
  }

  // Copy ONLY requested game directories
  for (const g of matchedGames) {
    console.log(`  ➕ Copying game: src/games/${g.folder}`);
    copyDirRecursive(path.join(rootDir, 'src/games', g.folder), path.join(outGamesDir, g.folder));
  }

  // 6. Generate tailored src/games/installedGames.ts
  const importsStr = matchedGames
    .map((g) => `import { ${g.exportVar} } from './${g.folder}';`)
    .join('\n');

  const gameListStr = matchedGames.map((g) => `  ${g.exportVar},`).join('\n');

  const installedGamesContent = `${importsStr}
import type { GameDefinition } from './types';

export const games: GameDefinition[] = [
${gameListStr}
];

export const gameMap: Map<string, GameDefinition> = new Map(
  games.map((g) => [g.id, g]),
);

export const DEFAULT_GAME_ID = games[0]?.id ?? null;

export type { GameDefinition } from './types';
`;

  fs.writeFileSync(path.join(outGamesDir, 'installedGames.ts'), installedGamesContent, 'utf8');

  // 7. Generate .env.example and .env with null values
  const envExample = `# Frontend Environment Configuration
VITE_API_URL=http://localhost:5001/api
VITE_API_BASE_URL=http://localhost:5001/api
VITE_APP_ENV=development
`;
  const envNull = `# Frontend Environment Configuration
VITE_API_URL=
VITE_API_BASE_URL=
VITE_APP_ENV=
`;
  fs.writeFileSync(path.join(outDir, '.env.example'), envExample, 'utf8');
  fs.writeFileSync(path.join(outDir, '.env'), envNull, 'utf8');

  // 8. Generate client README.md
  const readmeContent = `# Winpeer Frontend Package

Standalone frontend containing:
${matchedGames.map((m) => `- **${m.folder}**`).join('\n')}

## Quick Start

1. **Install Dependencies:**
\`\`\`bash
npm install
\`\`\`

2. **Configure Environment:**
Copy \`.env.example\` to \`.env\` and point to your running game backend:
\`\`\`bash
cp .env.example .env
\`\`\`
Edit \`.env\`:
\`\`\`env
VITE_API_BASE_URL=http://localhost:5000/api
\`\`\`

3. **Start Development Server:**
\`\`\`bash
npm run dev
\`\`\`

4. **Production Build:**
\`\`\`bash
npm run build
\`\`\`

## Embedding into Existing Websites (Iframe Mode)
You can embed any game directly into your existing original-games or platform using an iframe:
\`\`\`html
<iframe
  src="http://your-frontend-domain.com/game/${matchedGames[0]?.id}?embed=true"
  width="100%"
  height="750px"
  frameborder="0"
></iframe>
\`\`\`
*(When \`?embed=true\` is passed, headers, sidebars, and chat are automatically hidden so only the pure game canvas and controls render!)*
`;

  fs.writeFileSync(path.join(outDir, 'README.md'), readmeContent, 'utf8');

  console.log(`\n✅ Successfully exported isolated frontend to:`);
  console.log(`   ${outDir}\n`);
  console.log(`🎉 You can now zip and share this folder with the client with ZERO extra dependencies!`);
}

main().catch((err) => {
  console.error('Export failed:', err);
  process.exit(1);
});
