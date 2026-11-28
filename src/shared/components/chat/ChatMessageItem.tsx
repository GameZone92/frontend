import { Info } from 'lucide-react';
import { cn } from '@shared/lib/cn';
import {
  type ChatMessage,
  type ChatTone,
  formatChatTime,
} from '@shared/store/chatStore';

const TONE_AVATAR: Record<ChatTone, string> = {
  green: 'bg-accent-green/15 text-accent-green',
  cyan: 'bg-accent-cyan/15 text-accent-cyan',
  gold: 'bg-accent-gold/15 text-accent-gold',
  pink: 'bg-accent-pink/15 text-accent-pink',
  purple: 'bg-accent-purple/15 text-accent-purple',
  red: 'bg-accent-red/15 text-accent-red',
  blue: 'bg-accent-blue/15 text-accent-blue',
  yellow: 'bg-accent-yellow/15 text-accent-yellow',
};

const TONE_TEXT: Record<ChatTone, string> = {
  green: 'text-accent-green',
  cyan: 'text-accent-cyan',
  gold: 'text-accent-gold',
  pink: 'text-accent-pink',
  purple: 'text-accent-purple',
  red: 'text-accent-red',
  blue: 'text-accent-blue',
  yellow: 'text-accent-yellow',
};

interface ChatMessageItemProps {
  message: ChatMessage;
  isMine: boolean;
  /** Same author as the previous message, a moment ago: hide avatar and name. */
  grouped: boolean;
  /** The message @-mentions the current user. */
  mentionsMe: boolean;
}

/** One chat row: avatar, name and time, then the message card (Shuffle style). */
export function ChatMessageItem({
  message,
  isMine,
  grouped,
  mentionsMe,
}: ChatMessageItemProps) {
  if (message.system) {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-border bg-secondary px-3 py-2.5 text-xs leading-normal text-muted-foreground">
        <Info
          className="mt-px size-3.5 shrink-0 text-violet-light"
          aria-hidden
        />
        <span>{message.text}</span>
      </div>
    );
  }

  const initial = (message.username[0] ?? '?').toUpperCase();
  const time = formatChatTime(message.timestamp);

  return (
    <div className={cn('group flex gap-2.5', grouped ? '-mt-1.5' : 'mt-1')}>
      {grouped ? (
        <span aria-hidden className="w-8 shrink-0" />
      ) : (
        <span
          aria-hidden
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
            TONE_AVATAR[message.tone],
          )}
        >
          {initial}
        </span>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {grouped ? null : (
          <div className="flex items-baseline justify-between gap-2">
            <span
              className={cn(
                'truncate text-sm font-semibold',
                TONE_TEXT[message.tone],
              )}
            >
              {message.username}
              {isMine ? (
                <span className="ml-1.5 font-normal text-muted-foreground">
                  (you)
                </span>
              ) : null}
            </span>
            <time
              dateTime={new Date(message.timestamp).toISOString()}
              className="shrink-0 text-xs tabular-nums text-muted-foreground"
            >
              {time}
            </time>
          </div>
        )}
        <p
          title={grouped ? time : undefined}
          className={cn(
            'm-0 w-fit max-w-full rounded-lg border px-3 py-2 text-sm leading-normal text-foreground wrap-break-word',
            mentionsMe
              ? 'border-gold/40 bg-gold/10'
              : isMine
                ? 'border-primary/30 bg-primary/10'
                : 'border-transparent bg-secondary',
          )}
        >
          {message.text}
        </p>
      </div>
    </div>
  );
}
