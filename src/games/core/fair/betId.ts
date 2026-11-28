const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

function fnv1a(text: string, seed: number): number {
  let h = seed >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/**
 * Short, stable, user-facing bet id (8 base-62 characters, e.g. `Cfr8DsM7`)
 * derived from the round's real id, so server rows and local rows show the
 * same id every time they are listed.
 */
export function shortBetId(id: string): string {
  let a = fnv1a(id, 0x811c9dc5);
  let b = fnv1a(id, 0x9747b28c);
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += ALPHABET[a % 62];
    a = Math.floor(a / 62);
  }
  for (let i = 0; i < 4; i++) {
    out += ALPHABET[b % 62];
    b = Math.floor(b / 62);
  }
  return out;
}
