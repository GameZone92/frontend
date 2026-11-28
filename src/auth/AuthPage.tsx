import {  useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Button, Card, Heading, Paragraph } from '@shared/components/ui';
import { useAuthStore } from '@shared/store/authStore';
import { navigateTo } from '@shared/utils/navigation';
import { Brand } from '@/landing/components/Brand';
import { AuthBannerPanel, AuthBannerStrip } from './components/AuthBanner';
import { LoginForm } from './components/LoginForm';
import { RegisterForm } from './components/RegisterForm';
import { SuitPattern } from './components/SuitPattern';
import { authPath, readAuthNext, type AuthMode } from './routes';
import { useNavigate } from 'react-router';

interface AuthPageProps {
  mode: AuthMode;
  gameCount: number;
}

const COPY: Record<AuthMode, { title: string; subtitle: string }> = {
  login: {
    title: 'Welcome back',
    subtitle: 'Sign in to your wallet.',
  },
  register: {
    title: 'Create your account',
    subtitle: 'One account for every game on GameZone.',
  },
};

/**
 * `/login` and `/register`. Desktop splits the form (left) and banner (right);
 * phones and tablets stack a banner strip above the form.
 */
export function AuthPage({ mode, gameCount }: AuthPageProps) {
  const isAuthed = useAuthStore((s) => s.currentEmail != null);
  const leftRef = useRef(false);
  const navigate = useNavigate();

  /** Back to wherever the user came from, without leaving /login in history. */
  const leave = useCallback(() => {
    if (leftRef.current) return;
    leftRef.current = true;
    navigateTo(readAuthNext(), true);
  }, []);

  // Already signed in (or the session restored while on this page).
  useEffect(() => {
    if (isAuthed) leave();
  }, [isAuthed, leave]);

  const switchTo = (next: AuthMode) =>
    navigateTo(authPath(next, readAuthNext()), true);

  const { title, subtitle } = COPY[mode];

  return (
    <div className="relative isolate flex min-h-dvh bg-background lg:gap-4 lg:p-4">
      <SuitPattern className="-z-10" />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between px-4 sm:px-6 lg:h-14 lg:px-6">
          <Brand variant="brand" />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            aria-label="Close"
            title="Close"
            className="text-muted-foreground"
          >
            <X className="size-5" />
          </Button>
        </header>

        <main className="flex flex-1 justify-center px-4 pb-10 pt-4 sm:px-6 sm:pt-6 lg:items-center lg:py-8">
          <Card
            variant="surface"
            padded={false}
            className="h-fit w-full max-w-md shadow-xl md:max-w-lg lg:max-w-md"
          >
            <div className="flex flex-col gap-6 p-5 sm:p-7">
              <div className="flex flex-col gap-1.5">
                <Heading as="h1" variant="section">
                  {title}
                </Heading>
                <Paragraph variant="small">{subtitle}</Paragraph>
              </div>

              <AuthBannerStrip gameCount={gameCount} className="lg:hidden" />

              <div className="flex gap-1 rounded-lg border border-border bg-card p-1.5">
                {(['login', 'register'] as const).map((m) => (
                  <Button
                    key={m}
                    type="button"
                    variant="tab"
                    size="none"
                    onClick={() => switchTo(m)}
                    aria-pressed={mode === m}
                    className="h-9 flex-1 justify-center rounded-md"
                  >
                    {m === 'login' ? 'Sign in' : 'Sign up'}
                  </Button>
                ))}
              </div>

              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
              >
                {mode === 'login' ? (
                  <LoginForm
                    onSuccess={leave}
                    onSwitchToRegister={() => switchTo('register')}
                  />
                ) : (
                  <RegisterForm
                    onSuccess={leave}
                    onSwitchToLogin={() => switchTo('login')}
                  />
                )}
              </motion.div>
            </div>
          </Card>
        </main>
      </div>

      <AuthBannerPanel
        gameCount={gameCount}
        className="sticky top-4 hidden h-[calc(100dvh-2rem)] w-[46%] shrink-0 lg:flex xl:w-1/2"
      />
    </div>
  );
}
