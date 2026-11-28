import fs from 'fs';
import path from 'path';

const targetDir = path.resolve(process.cwd(), 'exported-games');

if (fs.existsSync(targetDir)) {
  fs.rmSync(targetDir, { recursive: true, force: true });
  console.log(`🗑️ Successfully deleted: ${targetDir}`);
} else {
  console.log(`ℹ️ No 'exported-games' folder found at: ${targetDir}`);
}
