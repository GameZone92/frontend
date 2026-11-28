import { type TextareaHTMLAttributes, forwardRef } from 'react';

import { cn } from '@shared/lib/cn';
import {
  fieldBox,
  fieldBoxError,
  fieldError,
  fieldLabel,
} from './field';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  /** Extra classes for the label, merged over the default label style. */
  labelClassName?: string;
  error?: string;
  /** `field` uses the platform theme tokens; `default` is the legacy in-game look. */
  variant?: 'default' | 'field';
}

/** Multi-line counterpart of `Input`: same surface, label and error treatment. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    { label, labelClassName, error, variant = 'default', className = '', id, ...rest },
    ref,
  ) {
    const textareaId = id ?? `ta-${Math.random().toString(36).slice(2, 8)}`;

    if (variant === 'field') {
      return (
        <div className="flex flex-col gap-1.5">
          {label ? (
            <label htmlFor={textareaId} className={cn(fieldLabel, labelClassName)}>
              {label}
            </label>
          ) : null}
          <div className={cn(fieldBox, 'items-stretch', error && fieldBoxError)}>
            <textarea
              ref={ref}
              id={textareaId}
              className={cn(
                'w-full resize-none bg-transparent py-2.5 text-sm font-normal text-foreground outline-none placeholder:text-muted-foreground/60',
                className,
              )}
              {...rest}
            />
          </div>
          {error ? <span className={fieldError}>{error}</span> : null}
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-1.5">
        {label ? (
          <label
            htmlFor={textareaId}
            className={cn(
              'text-xs font-semibold uppercase tracking-wider text-muted',
              labelClassName,
            )}
          >
            {label}
          </label>
        ) : null}
        <div
          className={[
            'rounded-lg border border-white/5 bg-bg-700/70 px-3',
            'focus-within:border-accent-blue/50 focus-within:bg-bg-700',
            'transition-colors duration-150',
            error ? 'border-accent-red/60' : '',
          ].join(' ')}
        >
          <textarea
            ref={ref}
            id={textareaId}
            className={cn(
              'w-full resize-none bg-transparent py-2.5 text-base font-semibold text-white outline-none',
              'placeholder:text-muted/60',
              'font-mono',
              className,
            )}
            {...rest}
          />
        </div>
        {error ? (
          <span className="text-xs text-accent-red">{error}</span>
        ) : null}
      </div>
    );
  },
);
