import pokerBanner from '../../assets/poker-banner.png';

export function PromoBanner() {
  return (
    <section className="poker-banner">
      <img
        className="promo-banner-image"
        src={pokerBanner}
        width={1536}
        height={512}
        loading="lazy"
        alt="Pokarz"
      />
    </section>
  );
}
