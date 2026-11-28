/**
 * Portable games kit: platform adapter, UI primitives, frame and composites.
 * See README.md in this folder for how to install the games in another app.
 */
import './styles/games.css';
import './styles/depth.css';

export * from './platform';
export * from './types';
export * from './theme';
export { cn } from './lib/cn';
export * from './utils/format';

// UI primitives (games-only clones of the platform kit)
export * from './ui/GameButton';
export * from './ui/GameHeading';
export * from './ui/GameParagraph';
export * from './ui/GameLink';
export * from './ui/GameTag';
export * from './ui/GameInput';
export * from './ui/GameSelect';
export * from './ui/GameDropdown';
export * from './ui/GameSlider';
export * from './ui/GameSegmented';
export * from './ui/GameTabs';
export * from './ui/GameToggle';
export * from './ui/GameModal';
export * from './ui/GameCard';
export * from './ui/icons';
export * from './ui/PlayingCard';

// 3D depth kit (tiles, coin, die, chips, gems, backdrops, tilt)
export * from './depth';

// Frame
export * from './frame/GameFrame';
export * from './frame/FrameControls';
export * from './frame/FrameStage';
export * from './frame/FrameFooter';
export * from './frame/StageStatus';
export * from './frame/StageResultToast';
export * from './frame/RecentResults';

// Composites
export * from './composites/AuthPromptHost';
export * from './composites/BetAmountField';
export * from './composites/PlayButton';
export * from './composites/FormNote';
export * from './composites/ProfitOnWinField';
export * from './composites/StatsPanel';
export * from './composites/RoundHistoryPanel';
export * from './composites/GameInfoTabs';
export * from './composites/RulesDialog';

// Hooks
export * from './hooks/useBetInput';
export * from './hooks/useCompactStage';
export * from './hooks/useGameSound';

// Skin layer: attribute switch, JS bridge (useSkinVar), asset slots (GameAsset)
export * from './skin';

// Built-in skins (CSS is inert until `data-g-skin` selects one)
export * from './skins';

// Provably fair: seeded engine, seed pairs, round snapshots, verifier dialog
export * from './fair';
