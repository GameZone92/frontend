import { hashServerSeed, randomSeedHex } from './engine';

/**
 * Secret half of the **local** seed authority: the raw server seeds of the
 * active pair and of the next (pre-committed) pair.
 *
 * Local rounds (demo mode, and the games that always resolve in the browser)
 * have no server, so the browser plays the server's role. These seeds live in
 * their own storage key, apart from the public seed store the UI reads, and are
 * only handed out to `beginFairRound()` (to seed a round) and to the rotation
 * (to reveal a retired pair). A real deployment keeps them on the server and
 * talks to it through `remoteSeeds.ts`.
 */
const SECRETS_KEY = 'winpeer-fair-server-secrets';

export interface LocalSecrets {
  active: string;
  next: string;
}

let memory: LocalSecrets | null = null;

function load(): LocalSecrets | null {
  if (memory) return memory;
  try {
    const raw = localStorage.getItem(SECRETS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalSecrets>;
      if (typeof parsed.active === 'string' && typeof parsed.next === 'string') {
        memory = { active: parsed.active, next: parsed.next };
      }
    }
  } catch {
    // Storage unavailable: keep the secrets in memory only.
  }
  return memory;
}

function save(secrets: LocalSecrets): void {
  memory = secrets;
  try {
    localStorage.setItem(SECRETS_KEY, JSON.stringify(secrets));
  } catch {
    // Storage unavailable: the pair lives until the page closes.
  }
}

export const newServerSeed = (): string => randomSeedHex(32);

/**
 * The secrets matching the public hashes. When they are missing or do not
 * hash to the published values (storage cleared, edited), a fresh pair is
 * created and the caller must publish its hashes.
 */
export function secretsFor(activeHash: string, nextHash: string): LocalSecrets | null {
  const s = load();
  if (!s) return null;
  if (hashServerSeed(s.active) !== activeHash || hashServerSeed(s.next) !== nextHash) return null;
  return s;
}

/** Creates a brand-new active + next secret. */
export function createSecrets(seed?: Partial<LocalSecrets>): LocalSecrets {
  const secrets = { active: seed?.active ?? newServerSeed(), next: seed?.next ?? newServerSeed() };
  save(secrets);
  return secrets;
}

/** Retires the active secret: the next one becomes active, a new next is drawn. Returns the retired seed. */
export function advanceSecrets(current: LocalSecrets): { retired: string; secrets: LocalSecrets } {
  const secrets = { active: current.next, next: newServerSeed() };
  save(secrets);
  return { retired: current.active, secrets };
}
