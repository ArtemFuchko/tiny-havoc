// Two games live on one server: this one has `stats.` in front of its name, the other one stands under /stats of the same name.
// The bar over both panels leads from one to the other. Anywhere else there is no other game and no bar.
const PREFIX = 'stats.';
const server = location.hostname.startsWith(PREFIX) ? location.hostname.slice(PREFIX.length) : '';

export function Games(): React.JSX.Element | null {
  if (!server) return null;
  return (
    <nav className="games" aria-label="Ігри">
      <a href={`https://${server}/stats`}>🧊 Кубічні історії</a>
      <a href="/" aria-current="page">🏎️ TINY HAVOC</a>
    </nav>
  );
}
