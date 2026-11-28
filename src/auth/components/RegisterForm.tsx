import { useEffect, useRef, useState } from 'react';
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
  NAME_MAX_LENGTH,
  NAME_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
  useAuthStore,
  validateEmail,
  validateName,
  validatePassword,
} from '@shared/store/authStore';
import {
  COUNTRIES,
  DEFAULT_COUNTRY_CODE,
  countryFor,
  detectCountryCode,
  dialFor,
  validatePhoneForCountry,
} from '../countries';
import { CountryDialSelect } from './CountryDialSelect';
import {
  FormError,
  PasswordStrengthMeter,
  PasswordVisibilityToggle,
} from './FormParts';
import { errorMessage } from '../errors';

interface RegisterValues {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirm: string;
}

export function RegisterForm({
  onSuccess,
  onSwitchToLogin,
}: {
  onSuccess: () => void;
  onSwitchToLogin: () => void;
}) {
  const register = useAuthStore((s) => s.register);

  const [countryCode, setCountryCode] = useState(DEFAULT_COUNTRY_CODE);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [topError, setTopError] = useState<string | null>(null);

  const userPickedCountryRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    detectCountryCode().then((code) => {
      if (cancelled || !code) return;
      if (userPickedCountryRef.current) return;
      if (COUNTRIES.some((c) => c.code === code)) {
        setCountryCode(code);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const composePhone = (cc: string, local: string) => {
    const dial = dialFor(cc);
    const trimmed = local.trim();
    return trimmed ? `${dial} ${trimmed}` : '';
  };

  // Run the same checks the store runs on submit, so every failure is shown
  // on its own field instead of in the generic banner under the form.
  // Empty values are left to `required`, which gives the clearer message.
  const fromValidator =
    (validate: (v: string) => string | null) =>
    (value: string | undefined, ctx: yup.TestContext) => {
      if (!value) return true;
      const err = validate(value);
      return err ? ctx.createError({ message: err }) : true;
    };

  // yup reports errors in rule order and Formik shows the first one per field,
  // so keep `required` first, then length, then format.
  const RegisterSchema = yup.object({
    name: yup
      .string()
      .required('Enter your name.')
      .min(NAME_MIN_LENGTH, `Name must be at least ${NAME_MIN_LENGTH} characters.`)
      .max(NAME_MAX_LENGTH, `Name must be at most ${NAME_MAX_LENGTH} characters.`)
      .test('name-format', fromValidator(validateName)),
    email: yup
      .string()
      .required('Enter your email address.')
      .test('email-format', fromValidator(validateEmail)),
    phone: yup
      .string()
      .optional()
      .test('phone-format', 'Enter a valid phone number.', (value) => {
        if (!value) return true;
        return validatePhoneForCountry(value, countryFor(countryCode)) == null;
      }),
    password: yup
      .string()
      .required('Enter a password.')
      .test('password-rules', fromValidator(validatePassword)),
    confirm: yup
      .string()
      .oneOf([yup.ref('password')], 'Passwords do not match.')
      .required('Confirm your password.'),
  });

  const handleSubmit = async (
    values: RegisterValues,
    { setSubmitting, setFieldError }: FormikHelpers<RegisterValues>,
  ) => {
    setTopError(null);
    const fullPhone = composePhone(countryCode, values.phone || '');
    try {
      const result = await register({
        name: values.name,
        email: values.email,
        phone: fullPhone,
        password: values.password,
      });
      if (!result.ok) {
        const message = result.error ?? 'Sign up failed.';
        if (result.field) {
          setFieldError(result.field, message);
        } else {
          setTopError(message);
        }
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
      initialValues={{ name: '', email: '', phone: '', password: '', confirm: '' }}
      validationSchema={RegisterSchema}
      onSubmit={handleSubmit}
    >
      {({ isSubmitting, errors: ferrors, touched }) => (
        <Form className="flex flex-col gap-4" noValidate>
          <Field name="name">
            {({ field }: FieldProps<string>) => (
              <Input
                variant="field"
                name={field.name}
                label="Name"
                type="text"
                autoComplete="name"
                maxLength={NAME_MAX_LENGTH}
                value={field.value}
                onChange={field.onChange}
                placeholder="Your name"
                {...(ferrors.name && touched.name
                  ? { error: String(ferrors.name) }
                  : {})}
              />
            )}
          </Field>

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

          <Field name="phone">
            {({ field }: FieldProps<string>) => (
              <Input
                variant="field"
                name={field.name}
                label="Phone (optional)"
                type="tel"
                autoComplete="tel"
                inputMode="numeric"
                maxLength={20}
                value={field.value}
                onChange={(e) => {
                  const v = e.target.value.replace(/[^\d\s()-]/g, '');
                  field.onChange({ target: { name: field.name, value: v } });
                  setTopError(null);
                }}
                prefix={
                  <CountryDialSelect
                    countryCode={countryCode}
                    onChange={(cc) => {
                      userPickedCountryRef.current = true;
                      setCountryCode(cc);
                      setTopError(null);
                    }}
                  />
                }
                placeholder={`${countryFor(countryCode).minDigits} digits`}
                {...(ferrors.phone && touched.phone
                  ? { error: String(ferrors.phone) }
                  : {})}
              />
            )}
          </Field>

          <div className="flex flex-col gap-2">
            <Field name="password">
              {({ field }: FieldProps<string>) => (
                <Input
                  variant="field"
                  name={field.name}
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  maxLength={PASSWORD_MAX_LENGTH}
                  value={field.value}
                  onChange={(e) => {
                    field.onChange({
                      target: { name: field.name, value: e.target.value },
                    });
                    setTopError(null);
                  }}
                  placeholder="8+ chars · Aa1!"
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
            <Field name="password">
              {({ field }: FieldProps<string>) => <PasswordStrengthMeter value={field.value} />}
            </Field>
          </div>

          <Field name="confirm">
            {({ field }: FieldProps<string>) => (
              <Input
                variant="field"
                name={field.name}
                label="Confirm password"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                maxLength={PASSWORD_MAX_LENGTH}
                value={field.value}
                onChange={(e) => {
                  field.onChange({
                    target: { name: field.name, value: e.target.value },
                  });
                  setTopError(null);
                }}
                placeholder="Repeat password"
                suffix={
                  <PasswordVisibilityToggle
                    visible={showConfirm}
                    onToggle={() => setShowConfirm((s) => !s)}
                  />
                }
                {...(ferrors.confirm && touched.confirm
                  ? { error: String(ferrors.confirm) }
                  : {})}
              />
            )}
          </Field>

          {topError ? <FormError>{topError}</FormError> : null}

          <Button
            type="submit"
            size="xl"
            disabled={isSubmitting}
            className="mt-1 w-full"
          >
            {isSubmitting ? 'Creating…' : 'Create account'}
          </Button>

          <Paragraph variant="small" className="text-center">
            Already have an account?{' '}
            <Button
              type="button"
              variant="link"
              size="none"
              onClick={onSwitchToLogin}
              className="font-semibold"
            >
              Sign in
            </Button>
          </Paragraph>
        </Form>
      )}
    </Formik>
  );
}
