import { getPlatform } from '../platform';
import { activeFairGameIds } from './activeRounds';
import { activeRoundsMessage } from './seedStore';
import type { FairSeedInfo } from './types';

/**
 * Seed authority of **server** rounds: the backend owns the server seed and
 * only reveals it when the pair is rotated. Endpoints (documented in
 * README.md; not implemented by the backend yet):
 *
 *   POST /provably-fair/seeds/rotate      { clientSeed? } → { revealed, active }
 *   GET  /provably-fair/seeds/:hash                       → { serverSeed | null, … }
 */
export const FAIR_SEEDS_ENDPOINT = '/provably-fair/seeds';

export interface RevealedServerPair {
  clientSeed: string;
  serverSeed: string;
  serverSeedHash: string;
  nonce: number;
}

function pick(obj: Record<string, unknown> | null | undefined, ...keys: string[]): unknown {
  if (!obj) return undefined;
  for (const k of keys) if (obj[k] != null) return obj[k];
  return undefined;
}

function unwrap(body: unknown): Record<string, unknown> | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  return (b.data && typeof b.data === 'object' ? (b.data as Record<string, unknown>) : b) ?? null;
}

/**
 * Seeds of a server round read from any API payload that carries them
 * (`server_seed_hash`/`serverSeedHash`/`gameHash`, `client_seed`/`clientSeed`,
 * `nonce`, and `server_seed`/`serverSeed` once revealed). Null when the payload
 * has none: such a round cannot be verified.
 */
export function serverSeedsOf(...payloads: unknown[]): FairSeedInfo | null {
  for (const p of payloads) {
    if (!p || typeof p !== 'object') continue;
    const o = p as Record<string, unknown>;
    const hash = pick(o, 'server_seed_hash', 'serverSeedHash', 'gameHash', 'game_hash');
    const client = pick(o, 'client_seed', 'clientSeed');
    if (typeof hash !== 'string' || !hash || typeof client !== 'string' || !client) continue;
    const nonce = Number(pick(o, 'nonce') ?? 0);
    const seed = pick(o, 'server_seed', 'serverSeed');
    return {
      clientSeed: client,
      serverSeedHash: hash.toLowerCase(),
      serverSeed: typeof seed === 'string' && seed ? seed : null,
      nonce: Number.isFinite(nonce) ? Math.round(nonce) : 0,
      source: 'server',
    };
  }
  return null;
}

export interface ActiveSeedPair {
  clientSeed: string;
  serverSeedHash: string;
  nonce: number;
}

export interface RotateServerSeedOptions {
  clientSeed?: string;
  source?: string;
}

/** Asks the server to rotate the player's seed pair (refused locally while a round is in progress). Returns revealed previous server seed and the new active seed pair. */
export async function rotateServerSeedPair(
  optionsOrClientSeed?: RotateServerSeedOptions | string,
  legacySource?: string
): Promise<{
  serverSeed: string | null;
  activeSeedPair: ActiveSeedPair | null;
}> {
  const options: RotateServerSeedOptions =
    typeof optionsOrClientSeed === 'string'
      ? { clientSeed: optionsOrClientSeed, source: legacySource }
      : optionsOrClientSeed ?? {};

  const clientSeed = options.clientSeed?.trim() || undefined;
  const source = options.source?.trim() || undefined;

  const running = activeFairGameIds();
  if (running.length > 0) throw new Error(activeRoundsMessage(running));
  const res = await getPlatform().api.post(`${FAIR_SEEDS_ENDPOINT}/rotate`, {
    newClientSeed: clientSeed,
    clientSeed,
    source,
  });
  const body = unwrap(res.data);
  const prev = (body?.previousSeedPair ?? body?.previous_seed_pair) as Record<string, unknown> | undefined;
  const seed = pick(prev, 'server_seed', 'serverSeed');

  const active = (body?.activeSeedPair ?? body?.active_seed_pair) as Record<string, unknown> | undefined;
  const activePair: ActiveSeedPair | null = active
    ? {
        clientSeed: String(pick(active, 'client_seed', 'clientSeed') ?? ''),
        serverSeedHash: String(pick(active, 'server_seed_hash', 'serverSeedHash') ?? '').toLowerCase(),
        nonce: Number(pick(active, 'nonce') ?? 0),
      }
    : null;

  return {
    serverSeed: typeof seed === 'string' && seed ? seed : null,
    activeSeedPair: activePair,
  };
}

/** Fetches current active seed pair from server. */
export async function fetchActiveServerSeedPair(): Promise<ActiveSeedPair | null> {
  try {
    const res = await getPlatform().api.get(FAIR_SEEDS_ENDPOINT);
    const body = unwrap(res.data);
    if (!body) return null;
    const hash = pick(body, 'server_seed_hash', 'serverSeedHash');
    const client = pick(body, 'client_seed', 'clientSeed');
    if (typeof hash !== 'string' || !hash) return null;
    return {
      clientSeed: typeof client === 'string' ? client : '',
      serverSeedHash: hash.toLowerCase(),
      nonce: Number(pick(body, 'nonce') ?? 0),
    };
  } catch {
    return null;
  }
}

/** The revealed server seed behind `hash`, or null while that pair is still active. */
export async function fetchRevealedServerSeed(hash: string): Promise<string | null> {
  const res = await getPlatform().api.get(`${FAIR_SEEDS_ENDPOINT}/${encodeURIComponent(hash)}`);
  const body = unwrap(res.data);
  const seed = pick(body, 'serverSeed', 'server_seed');
  return typeof seed === 'string' && seed ? seed : null;
}
