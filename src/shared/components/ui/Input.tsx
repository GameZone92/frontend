import {
  type InputHTMLAttributes,
  type ReactNode,
  forwardRef,
  useId,
} from 'react';

import { cn } from '@shared/lib/cn';
import {
  fieldBox,
  fieldBoxError,
  fieldControl,
  fieldError,
  fieldLabel,
} from './field';

interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'prefix'
> {
  label?: string;
  /** Extra classes for the label, merged over the default label style. */
  labelClassName?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  error?: string;
  /** `field` uses the platform theme tokens; `default` is the legacy in-game look. */
  variant?: 'default' | 'field';
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    labelClassName,
    prefix,
    suffix,
    error,
    variant = 'default',
    className = '',
    id,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  if (variant === 'field') {
    return (
      <div className="flex flex-col gap-1.5">
        {label ? (
          <label htmlFor={inputId} className={cn(fieldLabel, labelClassName)}>
            {label}
          </label>
        ) : null}
        <div className={cn(fieldBox, error && fieldBoxError)}>
          {prefix ? (
            <span className="text-sm text-muted-foreground">{prefix}</span>
          ) : null}
          <input
            ref={ref}
            id={inputId}
            className={cn(fieldControl, className)}
            {...rest}
          />
          {suffix ? (
            <span className="flex items-center text-sm text-muted-foreground">
              {suffix}
            </span>
          ) : null}
        </div>
        {error ? <span className={fieldError}>{error}</span> : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label
          htmlFor={inputId}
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
          'flex items-center gap-2 rounded-lg border border-white/5 bg-bg-700/70 px-3',
          'focus-within:border-accent-blue/50 focus-within:bg-bg-700',
          'transition-colors duration-150',
          error ? 'border-accent-red/60' : '',
        ].join(' ')}
      >
        {prefix ? <span className="text-sm text-muted">{prefix}</span> : null}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'h-11 w-full bg-transparent text-base font-semibold text-white outline-none',
            'placeholder:text-muted/60',
            'font-mono',
            className,
          )}
          {...rest}
        />
        {suffix ? <span className="text-sm text-muted">{suffix}</span> : null}
      </div>
      {error ? <span className="text-xs text-accent-red">{error}</span> : null}
    </div>
  );
});
