import { type HTMLAttributes, type ReactNode } from 'react';
import { Heading } from './Heading';

interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  padded?: boolean;
  /**
   * `panel` is the platform-theme surface used by info pages; `surface` is the
   * top-lit landing card (same recipe as `.workflow-item`).
   */
  variant?: 'default' | 'glass' | 'panel' | 'surface';
}

export function Card({
  title,
  icon,
  action,
  padded = true,
  variant = 'glass',
  className = '',
  children,
  ...rest
}: CardProps) {
  const surface =
    variant === 'glass'
      ? 'glass'
      : variant === 'panel'
        ? 'border border-border bg-card shadow-[inset_0_0_16px_4px_var(--border)]'
        : variant === 'surface'
          ? 'surface-sheen border border-border bg-card'
          : 'bg-bg-800 border border-white/5 shadow-card';

  return (
    <div
      className={[
        'relative flex flex-col overflow-hidden',
        variant === 'surface' ? 'rounded-xl' : 'rounded-2xl',
        surface,
        className,
      ].join(' ')}
      {...rest}
    >
      {title || action ? (
        <div
          className={[
            'flex items-center justify-between gap-2 border-b',
            variant === 'surface'
              ? 'border-border px-5 py-4 sm:px-7'
              : 'border-white/5 px-4 py-3',
          ].join(' ')}
        >
          <div className="flex items-center gap-2">
            {icon ? (
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/5 text-white/70">
                {icon}
              </span>
            ) : null}
            <Heading as="h3" variant="label">
              {title}
            </Heading>
          </div>
          {action ? <div>{action}</div> : null}
        </div>
      ) : null}
      <div className={['flex-1 min-h-0', padded ? 'p-4' : ''].join(' ')}>
        {children}
      </div>
    </div>
  );
}
