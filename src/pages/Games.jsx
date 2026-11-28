import GameCatalog from '../components/GameCatalog';

export default function Games() {
  return (
    <div className="page">
      <GameCatalog title="Game catalogue" syncUrl as="h1" />
    </div>
  );
}
