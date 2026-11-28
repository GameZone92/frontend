import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { generateFloats, randomSeed, round2, sha256 } from '../lib/fair';

const WalletContext = createContext(null);
const STORAGE_KEY = 'gamezone-wallet-v1';
const START_BALANCE = 1000;

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

async function makeSeedPair() {
  const serverSeed = randomSeed(64);
  return { serverSeed, serverHash: await sha256(serverSeed), clientSeed: randomSeed(16), nonce: 0 };
}

export function WalletProvider({ children }) {
  const saved = useRef(loadSaved()).current;
  const [balance, setBalance] = useState(saved.balance ?? START_BALANCE);
  const [user, setUser] = useState(saved.user ?? null);
  const [demo, setDemo] = useState(saved.demo ?? true);
  const [history, setHistory] = useState(saved.history ?? []);
  const [seeds, setSeeds] = useState(saved.seeds ?? null);
  const [revealed, setRevealed] = useState(saved.revealed ?? []);

  const balanceRef = useRef(balance);
  const seedsRef = useRef(seeds);

  useEffect(() => {
    if (!seedsRef.current) {
      makeSeedPair().then((pair) => {
        if (!seedsRef.current) {
          seedsRef.current = pair;
          setSeeds(pair);
        }
      });
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ balance, user, demo, history: history.slice(0, 40), seeds, revealed: revealed.slice(0, 10) }),
      );
    } catch {
      /* storage unavailable — state still works in memory */
    }
  }, [balance, user, demo, history, seeds, revealed]);

  const adjust = useCallback((delta) => {
    balanceRef.current = round2(balanceRef.current + delta);
    setBalance(balanceRef.current);
  }, []);

  /** Deducts a stake. Returns false if the balance can't cover it. */
  const placeBet = useCallback(
    (amount) => {
      if (!(amount >= 0) || amount > balanceRef.current) return false;
      adjust(-amount);
      return true;
    },
    [adjust],
  );

  const credit = useCallback((amount) => amount > 0 && adjust(amount), [adjust]);

  /** Consumes one nonce and returns `count` provably-fair floats plus the proof. */
  const roll = useCallback(async (count) => {
    let s = seedsRef.current;
    if (!s) {
      s = await makeSeedPair();
    }
    seedsRef.current = { ...s, nonce: s.nonce + 1 };
    setSeeds(seedsRef.current);
    const values = await generateFloats(s.serverSeed, s.clientSeed, s.nonce, count);
    return { values, proof: { serverHash: s.serverHash, clientSeed: s.clientSeed, nonce: s.nonce } };
  }, []);

  const rotateSeeds = useCallback(async (clientSeed) => {
    const old = seedsRef.current;
    const pair = await makeSeedPair();
    if (clientSeed?.trim()) pair.clientSeed = clientSeed.trim();
    if (old) setRevealed((r) => [{ ...old, revealedAt: Date.now() }, ...r]);
    seedsRef.current = pair;
    setSeeds(pair);
  }, []);

  const record = useCallback((entry) => {
    setHistory((h) => [{ id: crypto.randomUUID(), at: Date.now(), ...entry }, ...h].slice(0, 40));
  }, []);

  const resetBalance = useCallback(() => {
    balanceRef.current = START_BALANCE;
    setBalance(START_BALANCE);
  }, []);

  const value = {
    balance,
    placeBet,
    credit,
    resetBalance,
    roll,
    seeds,
    revealed,
    rotateSeeds,
    history,
    record,
    demo,
    setDemo,
    canPlay: demo || !!user,
    user,
    signIn: (name) => setUser({ name }),
    signOut: () => setUser(null),
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used inside WalletProvider');
  return ctx;
}
