import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ChatTone =
  | 'green'
  | 'cyan'
  | 'gold'
  | 'pink'
  | 'purple'
  | 'red'
  | 'blue'
  | 'yellow';

export interface ChatMessage {
  id: string;
  authorId: string;
  username: string;
  tone: ChatTone;
  text: string;
  timestamp: number;
  system?: boolean;
}

interface ChatState {
  messages: ChatMessage[];
  unread: number;
  open: boolean;
  seeded: boolean;

  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  send: (
    text: string,
    author: { id: string; username: string; tone: ChatTone },
  ) => void;
  ensureSeeded: () => void;
  reset: () => void;
}

const SEED_USERS: { id: string; username: string; tone: ChatTone }[] = [
  { id: 'mock_alex', username: 'Alex_W', tone: 'cyan' },
  { id: 'mock_moon', username: 'moonshot42', tone: 'purple' },
  { id: 'mock_rose', username: 'luckyrose', tone: 'pink' },
  { id: 'mock_neon', username: 'neon_strike', tone: 'gold' },
  { id: 'mock_zen', username: 'zen_dragon', tone: 'green' },
];

interface SeedTemplate {
  authorIndex: number;
  text: string;
  minutesAgo: number;
}

const SEED_TEMPLATE: SeedTemplate[] = [
  {
    authorIndex: -1,
    text: 'Welcome to the chat. Be respectful, no spam — have fun!',
    minutesAgo: 60,
  },
  { authorIndex: 0, text: 'anyone playing crash today?', minutesAgo: 28 },
  { authorIndex: 1, text: 'just cashed out at 4.8x 🚀', minutesAgo: 26 },
  { authorIndex: 2, text: 'lol nice, I keep busting at 1.5', minutesAgo: 24 },
  { authorIndex: 3, text: 'wheel high risk is unreal rn', minutesAgo: 19 },
  {
    authorIndex: 0,
    text: 'i prefer plinko, watching the balls is therapy',
    minutesAgo: 15,
  },
  { authorIndex: 4, text: 'plinko + lofi = best combo', minutesAgo: 12 },
  { authorIndex: 1, text: 'gn folks gl on the next round', minutesAgo: 7 },
  { authorIndex: 2, text: 'who else is on hi-lo streak?', minutesAgo: 4 },
  { authorIndex: 3, text: 'me, 8 in a row before busting 😭', minutesAgo: 2 },
];

function makeSeed(now: number): ChatMessage[] {
  return SEED_TEMPLATE.map((tpl, i) => {
    const ts = now - tpl.minutesAgo * 60_000;
    if (tpl.authorIndex === -1) {
      return {
        id: `seed_sys_${i}`,
        authorId: 'system',
        username: 'System',
        tone: 'green',
        text: tpl.text,
        timestamp: ts,
        system: true,
      };
    }
    const u = SEED_USERS[tpl.authorIndex];
    if (!u) {
      return null;
    }
    return {
      id: `seed_${u.id}_${i}`,
      authorId: u.id,
      username: u.username,
      tone: u.tone,
      text: tpl.text,
      timestamp: ts,
    };
  }).filter((m): m is ChatMessage => m !== null);
}

const MAX_MESSAGES = 200;

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      messages: [],
      unread: 0,
      open: false,
      seeded: false,

      openDrawer: () => set({ open: true, unread: 0 }),
      closeDrawer: () => set({ open: false }),
      toggleDrawer: () =>
        set((s) => ({
          open: !s.open,
          unread: !s.open ? 0 : s.unread,
        })),

      send: (text, author) => {
        const trimmed = text.trim();
        if (!trimmed) return;
        const msg: ChatMessage = {
          id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          authorId: author.id,
          username: author.username,
          tone: author.tone,
          text: trimmed.slice(0, 500),
          timestamp: Date.now(),
        };
        set((s) => {
          const next = [...s.messages, msg].slice(-MAX_MESSAGES);
          return { messages: next };
        });
      },

      ensureSeeded: () => {
        if (get().seeded) return;
        const seeded = makeSeed(Date.now());
        set({
          messages: seeded,
          seeded: true,
          unread: 0,
        });
      },

      reset: () => set({ messages: [], unread: 0, open: false, seeded: false }),
    }),
    {
      name: 'winpeer-chat',
      version: 1,
      partialize: (s) => ({
        messages: s.messages,
        unread: s.unread,
        seeded: s.seeded,
      }),
    },
  ),
);

export function toneForString(s: string): ChatTone {
  const tones: ChatTone[] = [
    'green',
    'cyan',
    'gold',
    'pink',
    'purple',
    'red',
    'blue',
    'yellow',
  ];
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  const idx = Math.abs(h) % tones.length;
  return tones[idx] ?? 'cyan';
}

export function formatChatTime(ts: number): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}
