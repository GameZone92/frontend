// After a deploy the old hashed chunks are gone, so a tab still running the
// previous build fails to lazy-load them. A reload picks up the new index.html.
const RELOAD_KEY = 'winpeer_stale_chunk_reload';
const RELOAD_COOLDOWN_MS = 10_000;

const CHUNK_ERROR =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS/i;

export function isStaleChunkError(error: unknown): boolean {
  return error instanceof Error && CHUNK_ERROR.test(error.message);
}

/** Reloads once per cooldown window; returns false if we already tried (avoids loops). */
export function reloadForStaleChunk(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
    if (Date.now() - last < RELOAD_COOLDOWN_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // Storage blocked: still reload, the cooldown is only a safety net.
  }
  window.location.reload();
  return true;
}
