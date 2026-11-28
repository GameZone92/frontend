import { type FormEvent, useEffect, useRef, useState } from 'react';
import { ScrollText, SendHorizontal, Smile } from 'lucide-react';
import { Button, Input } from '@shared/components/ui';
import { cn } from '@shared/lib/cn';

export const CHAT_MAX_LENGTH = 500;

const EMOJIS = [
  '😀',
  '😂',
  '🤣',
  '😅',
  '😎',
  '🤑',
  '🥳',
  '😭',
  '😤',
  '🤯',
  '🙏',
  '👍',
  '👀',
  '🔥',
  '🚀',
  '💎',
  '💰',
  '🎉',
  '🍀',
  '🎯',
  '💀',
  '❤️',
  '✅',
  '📈',
];

interface ChatComposerProps {
  onSend: (text: string) => void;
  onlineCount: number;
  onShowRules: () => void;
  /** Focus the input on mount (skipped on touch screens, to keep the keyboard closed). */
  autoFocus?: boolean;
  /** Guest mode: the input is disabled and clicking it calls `onLockedClick`. */
  locked?: boolean;
  onLockedClick?: () => void;
}

/** Message input with an emoji picker, plus the online count and rules link. */
export function ChatComposer({
  onSend,
  onlineCount,
  onShowRules,
  autoFocus = false,
  locked = false,
  onLockedClick,
}: ChatComposerProps) {
  const [draft, setDraft] = useState('');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (autoFocus && !locked) inputRef.current?.focus();
  }, [autoFocus, locked]);

  useEffect(() => {
    if (!emojiOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!pickerRef.current?.contains(e.target as Node)) setEmojiOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setEmojiOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [emojiOpen]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (locked) return;
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setDraft('');
  };

  const insertEmoji = (emoji: string) => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? draft.length;
    const end = el?.selectionEnd ?? draft.length;
    const next = (draft.slice(0, start) + emoji + draft.slice(end)).slice(
      0,
      CHAT_MAX_LENGTH,
    );
    setDraft(next);
    setEmojiOpen(false);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const caret = Math.min(start + emoji.length, next.length);
      el.setSelectionRange(caret, caret);
    });
  };

  const remaining = CHAT_MAX_LENGTH - draft.length;

  return (
    <div className="border-t border-border p-3 sm:p-4">
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div ref={pickerRef} className="relative min-w-0 flex-1">
          <Input
            ref={inputRef}
            variant="field"
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={CHAT_MAX_LENGTH}
            placeholder={locked ? 'Log in to chat' : 'Type a message'}
            aria-label="Message"
            disabled={locked}
            autoComplete="off"
            enterKeyHint="send"
            suffix={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Insert emoji"
                aria-expanded={emojiOpen}
                aria-haspopup="true"
                disabled={locked}
                onClick={() => setEmojiOpen((v) => !v)}
                className={cn('-mr-1.5', emojiOpen && 'text-foreground')}
              >
                <Smile />
              </Button>
            }
          />
          {locked ? (
            // Disabled inputs swallow clicks, so a transparent button sits on top to catch them.
            <button
              type="button"
              aria-label="Log in to chat"
              onClick={onLockedClick}
              className="absolute inset-0 z-10 cursor-pointer rounded-lg"
            />
          ) : null}
          {emojiOpen ? (
            <div
              role="group"
              aria-label="Emoji"
              className="surface-sheen absolute bottom-full right-0 z-10 mb-2 grid w-full max-w-68 animate-pop-in grid-cols-8 gap-0.5 rounded-xl border border-border bg-card p-2 shadow-2xl"
            >
              {EMOJIS.map((emoji) => (
                <Button
                  key={emoji}
                  type="button"
                  variant="ghost"
                  size="none"
                  aria-label={`Insert ${emoji}`}
                  onClick={() => insertEmoji(emoji)}
                  className="aspect-square text-lg"
                >
                  {emoji}
                </Button>
              ))}
            </div>
          ) : null}
        </div>
        <Button
          type="submit"
          size="icon-lg"
          disabled={!draft.trim()}
          aria-label="Send message"
          className="shrink-0"
        >
          <SendHorizontal />
        </Button>
      </form>

      <div className="mt-2.5 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <i aria-hidden className="size-1.5 rounded-full bg-success" />
          <span className="tabular-nums">{onlineCount} online</span>
        </span>
        <span className="flex items-center gap-3">
          <span
            className={cn(
              'tabular-nums',
              remaining <= 50 && 'text-gold',
              remaining === 0 && 'text-destructive',
            )}
          >
            {draft.length}/{CHAT_MAX_LENGTH}
          </span>
          <Button
            type="button"
            variant="muted"
            size="none"
            onClick={onShowRules}
            className="gap-1.5 text-xs font-medium"
          >
            <ScrollText className="size-3.5" />
            Chat rules
          </Button>
        </span>
      </div>
    </div>
  );
}
