import type { CSSProperties } from 'react';
import { ArrowRight, Gem } from 'lucide-react';
import { gameMap } from '@games/installedGames';
import { Button, Heading, Paragraph, Tag } from '@shared/components/ui';
import { PRICING_FEATURES, TIERS, artColorFor, type Tier } from '../data/catalog';
import { SectionHeading } from './SectionHeading';
import { CheckIcon } from '@/shared/components/ui/icons';

interface PricingProps {
  onRequestQuote: (gameIds?: string[]) => void;
}

const TIER_VARIANT = {
  '': 'secondary',
  featured: 'default',
  premium: 'gold',
} as const satisfies Record<Tier['style'], 'secondary' | 'default' | 'gold'>;

export function Pricing({ onRequestQuote }: PricingProps) {
  return (
    <section id="pricing" className="section">
      <SectionHeading
        icon={Gem}
        title="Per-game licence"
        meta="Launch offer · 50% off"
      />
      <div className="pricing-grid">
        {TIERS.map((t) => (
          <article className={`price-card ${t.style}`} key={t.name}>
            <Heading as="h3" variant="label">
              {t.name}
            </Heading>
            {t.highlight ? <Tag variant="ribbon">Most popular</Tag> : null}
            <div className="price-value">
              {t.price}
              <small className="line-through">{t.originalPrice}</small>
            </div>
            <Tag as="div" variant="highlight" className="price-save">
              Save 50% · Launch offer
            </Tag>
            <Paragraph variant="small">{t.tagline}</Paragraph>
            <Tag
              as="div"
              variant="note"
              className="price-games-label"
            >
              Games in this tier
            </Tag>
            <div className="game-pills">
              {t.gameIds.map((id) => (
                <Tag
                  key={id}
                  variant="pill"
                  style={{ '--pill-bg': artColorFor(id) } as CSSProperties}
                >
                  {gameMap.get(id)?.name ?? id}
                </Tag>
              ))}
            </div>
            <ul className="price-features">
              {PRICING_FEATURES.map((f) => (
                <li key={f}>
                  <CheckIcon />
                  {f}
                </li>
              ))}
            </ul>
            <Button
              size="lg"
              variant={TIER_VARIANT[t.style]}
              onClick={() => onRequestQuote(t.gameIds)}
            >
              Request these games <ArrowRight />
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}
