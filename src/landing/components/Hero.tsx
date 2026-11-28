import { ArrowRight, Gamepad2 } from 'lucide-react';
import { Button, Heading, Paragraph, Tag } from '@shared/components/ui';
import { navigateTo } from '@shared/utils/navigation';
import catalogBanner from '../../assets/banners/catalog-banner.png';

/** Landing hero: copy on the left, the originals artwork on the right, over the neon texture. */
export function Hero() {
  return (
    <section className="intro-banner">
      {/* <img
        className="banner-texture"
        src={catalogTexture}
        width={2160}
        height={728}
        alt=""
        aria-hidden
      /> */}
      <img
        className="banner-art"
        src={catalogBanner}
        width={1529}
        height={1029}
        alt="Crash, Mines, Dice, Hash Dice and Wheel game cards around a mystery chest"
        fetchPriority="high"
      />
      <div className="banner-copy">
        <Tag as="div" variant="eyebrow-pill" className="banner-eyebrow hidden sm:flex">
          Original games
        </Tag>
        <Heading as="h1" variant="display">
          Play Exclusive <span>Original Games</span>
        </Heading>
        <Paragraph tone="default" className="my-2">
          Unique. Fun. Made for You.
        </Paragraph>
        <Paragraph className="">
          Discover a world of one-of-a-kind games, crafted for endless entertainment.
        </Paragraph>
        <Button size="xl" className="mt-4" onClick={() => navigateTo('/games')}>
          <Gamepad2 aria-hidden />
          Explore Games
          <ArrowRight aria-hidden />
        </Button>
      </div>
    </section>
  );
}
