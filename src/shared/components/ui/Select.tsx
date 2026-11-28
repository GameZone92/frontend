import { type SelectHTMLAttributes, forwardRef, useId } from 'react';
import { ChevronDown } from 'lucide-react';

import { cn } from '@shared/lib/cn';
import {
  fieldBox,
  fieldBoxError,
  fieldControl,
  fieldError,
  fieldLabel,
} from './field';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
}

/** Native select in the same field surface as `Input` (`variant="field"`). */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ label, options, error, className, id, ...rest }, ref) {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    return (
      <div className="flex flex-col gap-1.5">
        {label ? (
          <label htmlFor={selectId} className={fieldLabel}>
            {label}
          </label>
        ) : null}
        <div className={cn(fieldBox, 'relative', error && fieldBoxError)}>
          <select
            ref={ref}
            id={selectId}
            className={cn(
              fieldControl,
              'cursor-pointer appearance-none pr-6',
              className,
            )}
            {...rest}
          >
            {options.map((o) => (
              <option key={o.value} value={o.value} className="bg-card">
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute right-3 size-4 text-muted-foreground"
          />
        </div>
        {error ? <span className={fieldError}>{error}</span> : null}
      </div>
    );
  },
);
