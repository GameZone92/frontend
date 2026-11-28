import { games } from '@games/installedGames';
import { FAQ } from './components/FAQ';
import { GamesGrid } from './components/GamesGrid';
import { Hero } from './components/Hero';
import { Pricing } from './components/Pricing';
import { PromoBanner } from './components/PromoBanner';
import { TechStack } from './components/TechStack';

const MAX_ALL_GAMES = 18;

interface LandingPageContentProps {
  onSelect: (gameId: string) => void;
  onRequestQuote: (gameIds?: string[]) => void;
}

/** Landing sections that render inside the site layout's `.main-content`. */
export function LandingPageContent({
  onSelect,
  onRequestQuote,
}: LandingPageContentProps) {
  const requestGames = () => onRequestQuote();

  return (
    <>
      <Hero />
      <GamesGrid
        games={games}
        onSelect={onSelect}
        maxGames={MAX_ALL_GAMES}
      />
      {/* <HowItWorks /> */}
      <Pricing onRequestQuote={onRequestQuote} />
      <TechStack />
      <FAQ onRequestQuote={requestGames} />
      <PromoBanner />
    </>
  );
}
