import { useEffect, useState } from 'react';
import {
  Formik,
  Form,
  Field,
  type FieldProps,
  type FormikHelpers,
} from 'formik';
import * as yup from 'yup';
import { Button, Input, Paragraph } from '@shared/components/ui';
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  useAuthStore,
} from '@shared/store/authStore';
import { FormError, PasswordVisibilityToggle } from './FormParts';
import { errorMessage } from '../errors';

interface LoginValues {
  email: string;
  password: string;
}

const LoginSchema = yup.object({
  email: yup
    .string()
    .email('Enter a valid email address.')
    .required('Enter your email address.'),
  password: yup
    .string()
    .min(
      PASSWORD_MIN_LENGTH,
      `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`,
    )
    .required('Enter your password.'),
});

function useNow(active: boolean, intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [active, intervalMs]);
  return now;
}

function lockoutMessage(unlockAt: number, now: number): string {
  const seconds = Math.max(0, Math.ceil((unlockAt - now) / 1000));
  if (seconds <= 0) return 'You can try again now.';
  if (seconds >= 60) {
    const m = Math.ceil(seconds / 60);
    return `Too many failed attempts. Try again in ${m} minute${m === 1 ? '' : 's'}.`;
  }
  return `Too many failed attempts. Try again in ${seconds}s.`;
}

export function LoginForm({
  onSuccess,
  onSwitchToRegister,
}: {
  onSuccess: () => void;
  onSwitchToRegister: () => void;
}) {
  const login = useAuthStore((s) => s.login);
  const [showPassword, setShowPassword] = useState(false);
  const [topError, setTopError] = useState<string | null>(null);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);

  const now = useNow(lockedUntil != null);

  useEffect(() => {
    if (lockedUntil == null) return;
    const remaining = Math.max(0, lockedUntil - Date.now());
    const id = window.setTimeout(() => {
      setLockedUntil(null);
      setTopError(null);
    }, remaining);
    return () => window.clearTimeout(id);
  }, [lockedUntil]);

  const isLocked = lockedUntil != null && lockedUntil > now;
  const displayedTopError =
    isLocked && lockedUntil ? lockoutMessage(lockedUntil, now) : topError;

  const handleSubmit = async (
    values: LoginValues,
    { setSubmitting }: FormikHelpers<LoginValues>,
  ) => {
    setTopError(null);
    try {
      const result = await login(values);
      if (!result.ok) {
        setTopError(result.error ?? 'Sign in failed.');
        setSubmitting(false);
        return;
      }

      onSuccess();
    } catch (err) {
      setTopError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={{ email: '', password: '' }}
      validationSchema={LoginSchema}
      onSubmit={handleSubmit}
    >
      {({ isSubmitting, errors: ferrors, touched }) => (
        <Form className="flex flex-col gap-4" noValidate>
          <Field name="email">
            {({ field }: FieldProps<string>) => (
              <Input
                variant="field"
                name={field.name}
                label="Email"
                type="email"
                autoComplete="email"
                maxLength={254}
                value={field.value}
                onChange={field.onChange}
                placeholder="you@winpeer.io"
                {...(ferrors.email && touched.email
                  ? { error: String(ferrors.email) }
                  : {})}
              />
            )}
          </Field>

          <Field name="password">
            {({ field }: FieldProps<string>) => (
              <Input
                variant="field"
                name={field.name}
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                maxLength={PASSWORD_MAX_LENGTH}
                value={field.value}
                onChange={field.onChange}
                placeholder="••••••••"
                suffix={
                  <PasswordVisibilityToggle
                    visible={showPassword}
                    onToggle={() => setShowPassword((s) => !s)}
                  />
                }
                {...(ferrors.password && touched.password
                  ? { error: String(ferrors.password) }
                  : {})}
              />
            )}
          </Field>

          {displayedTopError ? <FormError>{displayedTopError}</FormError> : null}

          <Button
            type="submit"
            variant={isLocked ? 'secondary' : 'default'}
            size="xl"
            disabled={isLocked || isSubmitting}
            className="mt-1 w-full"
          >
            {isLocked ? 'Locked' : isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>

          <Paragraph variant="small" className="text-center">
            Don't have an account?{' '}
            <Button
              type="button"
              variant="link"
              size="none"
              onClick={onSwitchToRegister}
              className="font-semibold"
            >
              Create one
            </Button>
          </Paragraph>
        </Form>
      )}
    </Formik>
  );
}
