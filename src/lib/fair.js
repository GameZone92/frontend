// Provably fair helpers built on Web Crypto (HMAC-SHA256).
// Outcome floats = HMAC_SHA256(serverSeed, `${clientSeed}:${nonce}:${round}`),
// read 4 bytes at a time → a float in [0, 1).

const enc = new TextEncoder();

const toHex = (buf) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export function randomSeed(hexLength = 64) {
  const bytes = new Uint8Array(hexLength / 2);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

export async function sha256(text) {
  return toHex(await crypto.subtle.digest('SHA-256', enc.encode(text)));
}

async function hmacBytes(key, message) {
  const k = await crypto.subtle.importKey(
    'raw',
    enc.encode(key),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(message)));
}

export async function generateFloats(serverSeed, clientSeed, nonce, count) {
  const out = [];
  for (let round = 0; out.length < count; round++) {
    const bytes = await hmacBytes(serverSeed, `${clientSeed}:${nonce}:${round}`);
    for (let i = 0; i + 4 <= bytes.length && out.length < count; i += 4) {
      out.push(
        bytes[i] / 256 +
          bytes[i + 1] / 256 ** 2 +
          bytes[i + 2] / 256 ** 3 +
          bytes[i + 3] / 256 ** 4,
      );
    }
  }
  return out;
}

// Partial Fisher–Yates: picks `k` distinct indices from 0..n-1 using k floats.
export function pickDistinct(n, k, floats) {
  const pool = Array.from({ length: n }, (_, i) => i);
  for (let i = 0; i < k; i++) {
    const j = i + Math.floor(floats[i] * (n - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, k).sort((a, b) => a - b);
}

export const round2 = (n) => Math.round(n * 100) / 100;
