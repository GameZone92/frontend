import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, MessageCircle, MessagesSquare, X } from 'lucide-react';
import { useAuthStore } from '@shared/store/authStore';
import { navigateTo } from '@shared/utils/navigation';
import { authPath, currentPath } from '@/auth/routes';
import { Button, Heading, Paragraph } from '@shared/components/ui';
import {
  type ChatMessage,
  type ChatTone,
  toneForString,
  useChatStore,
} from '@shared/store/chatStore';
import { ChatComposer } from './ChatComposer';
import { ChatMessageItem } from './ChatMessageItem';
import { ChatRulesModal } from './ChatRulesModal';

/** Messages from one author closer together than this share a header. */
const GROUP_WINDOW_MS = 2 * 60_000;
/** How close to the bottom (px) still counts as "following" the chat. */
const STICK_THRESHOLD = 48;

interface ChatIdentity {
  id: string;
  username: string;
  tone: ChatTone;
}

/**
 * Live chat panel. From `md` up it is docked in the site layout as a right
 * column (the sidebar's mirror), so the page content makes room for it; its
 * toggle lives in the header. Below `md` it is a full screen overlay opened
 * from the bottom tabs. Guests can read the room but the composer is locked
 * until they sign in (clicking it goes to the login page).
 */
export function Chat() {
  const isAuthed = useAuthStore((s) => s.currentEmail != null);
  const currentUser = useAuthStore((s) =>
    s.currentEmail ? s.users[s.currentEmail] : null,
  );
  const open = useChatStore((s) => s.open);
  const messages = useChatStore((s) => s.messages);
  const closeDrawer = useChatStore((s) => s.closeDrawer);
  const ensureSeeded = useChatStore((s) => s.ensureSeeded);
  const send = useChatStore((s) => s.send);

  useEffect(() => {
    ensureSeeded();
  }, [ensureSeeded]);

  // Guests get `null`: they can read the room, but the composer stays locked.
  const me = useMemo<ChatIdentity | null>(() => {
    if (!isAuthed || !currentUser) return null;
    return {
      id: 'me',
      username: currentUser.name || currentUser.email.split('@')[0] || 'You',
      tone: toneForString(currentUser.email),
    };
  }, [isAuthed, currentUser]);

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <ChatPanel
          key="chat-panel"
          messages={messages}
          me={me}
          onClose={closeDrawer}
          onSend={(text) => {
            if (me) send(text, me);
          }}
        />
      ) : null}
    </AnimatePresence>
  );
}

function ChatPanel({
  messages,
  me,
  onClose,
  onSend,
}: {
  messages: ChatMessage[];
  /** Null for guests (read-only chat). */
  me: ChatIdentity | null;
  onClose: () => void;
  onSend: (text: string) => void;
}) {
  const [rulesOpen, setRulesOpen] = useState(false);
  const [following, setFollowing] = useState(true);
  /** Id of the newest message when the reader scrolled up (null while following). */
  const [lastSeenId, setLastSeenId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const lastId = useRef(messages[messages.length - 1]?.id);
  const [autoFocus] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: fine)').matches,
  );

  const scrollToBottom = useCallback((smooth = false) => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  // Start at the latest message.
  useLayoutEffect(() => {
    scrollToBottom();
  }, [scrollToBottom]);

  // New messages: follow along when at the bottom (or when it's our own).
  // Otherwise they show up in the "new messages" pill.
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (!last || last.id === lastId.current) return;
    lastId.current = last.id;
    if (following || last.authorId === me?.id) scrollToBottom(true);
  }, [messages, following, me?.id, scrollToBottom]);

  const missed = useMemo(() => {
    if (following || lastSeenId == null) return 0;
    const idx = messages.findIndex((m) => m.id === lastSeenId);
    return idx === -1 ? messages.length : messages.length - 1 - idx;
  }, [following, lastSeenId, messages]);

  // Below `md` the panel is full screen (see `.chat-dock`), so the page behind
  // it would otherwise keep its own scrollbar — two scrollbars for one visible
  // surface. Lock it there, same trick as Modal.tsx. From `md` up the panel is
  // docked beside the page and the page stays scrollable.
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767.98px)');
    const prevPosition = document.body.style.position;
    const prevTop = document.body.style.top;
    const prevWidth = document.body.style.width;
    const prevOverflow = document.body.style.overflow;
    let locked = false;
    let savedScrollY = 0;

    const lock = () => {
      if (locked) return;
      locked = true;
      savedScrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${savedScrollY}px`;
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';
    };
    const unlock = () => {
      if (!locked) return;
      locked = false;
      document.body.style.position = prevPosition;
      document.body.style.top = prevTop;
      document.body.style.width = prevWidth;
      document.body.style.overflow = prevOverflow;
      window.scrollTo(0, savedScrollY);
    };

    const sync = () => (mq.matches ? lock() : unlock());
    sync();
    mq.addEventListener('change', sync);

    return () => {
      mq.removeEventListener('change', sync);
      unlock();
    };
  }, []);

  const onlineCount = useMemo(() => {
    const ids = new Set<string>(me ? [me.id] : []);
    for (const m of messages) if (!m.system) ids.add(m.authorId);
    return ids.size;
  }, [messages, me]);

  const mentionTag = me ? `@${me.username}`.toLowerCase() : null;

  const goToLogin = () => {
    onClose();
    navigateTo(authPath('login', currentPath()));
  };

  return (
    <motion.aside
      aria-label="Live chat"
      // The panel sits beside the page, so Escape only closes it while focus
      // is inside. Keys from the rules modal bubble here too (React portal).
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !rulesOpen) onClose();
      }}
      initial={{ opacity: 0, x: 32 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 32 }}
      transition={{ duration: 0.26, ease: [0.18, 0.84, 0.31, 1] }}
      className="chat-dock surface-sheen flex flex-col overflow-hidden bg-card pb-[env(safe-area-inset-bottom)] md:pb-0"
    >
      <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-violet-light">
            <MessageCircle className="size-4.5" aria-hidden />
          </span>
          <div className="min-w-0">
            <Heading as="h2" variant="item">
              Live chat
            </Heading>
            <Paragraph variant="caption" className="truncate">
              Global room · English
            </Paragraph>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close chat"
        >
          <X />
        </Button>
      </header>

      <div className="relative min-h-0 flex-1">
        <div
          ref={listRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            const atBottom =
              el.scrollHeight - el.scrollTop - el.clientHeight <
              STICK_THRESHOLD;
            if (atBottom === following) return;
            setFollowing(atBottom);
            setLastSeenId(
              atBottom ? null : (messages[messages.length - 1]?.id ?? null),
            );
          }}
          role="log"
          aria-live="polite"
          aria-label="Chat messages"
          className="flex h-full flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5"
        >
          {messages.length === 0 ? (
            <div className="m-auto flex flex-col items-center gap-2 text-center">
              <span className="flex size-11 items-center justify-center rounded-lg bg-secondary text-violet-light">
                <MessagesSquare className="size-5" aria-hidden />
              </span>
              <Heading as="h3" variant="item">
                No messages yet
              </Heading>
              <Paragraph variant="small">Be the first to say hi.</Paragraph>
            </div>
          ) : (
            messages.map((m, i) => {
              const prev = messages[i - 1];
              const grouped =
                !m.system &&
                prev != null &&
                !prev.system &&
                prev.authorId === m.authorId &&
                m.timestamp - prev.timestamp < GROUP_WINDOW_MS;
              return (
                <ChatMessageItem
                  key={m.id}
                  message={m}
                  isMine={m.authorId === me?.id}
                  grouped={grouped}
                  mentionsMe={
                    me != null &&
                    mentionTag != null &&
                    m.authorId !== me.id &&
                    m.text.toLowerCase().includes(mentionTag)
                  }
                />
              );
            })
          )}
        </div>

        <AnimatePresence>
          {!following ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-x-0 bottom-3 flex justify-center"
            >
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => scrollToBottom(true)}
                className="rounded-full shadow-lg"
              >
                <ArrowDown />
                {missed > 0
                  ? `${missed} new ${missed === 1 ? 'message' : 'messages'}`
                  : 'Jump to latest'}
              </Button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <ChatComposer
        onSend={onSend}
        onlineCount={onlineCount}
        onShowRules={() => setRulesOpen(true)}
        autoFocus={autoFocus}
        locked={me == null}
        onLockedClick={goToLogin}
      />

      <ChatRulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </motion.aside>
  );
}
