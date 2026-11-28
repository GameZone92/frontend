import { useEffect } from 'react';
import { authPath, currentPath, type AuthMode } from '@/auth/routes';
import { navigateTo } from '@shared/utils/navigation';

interface AuthRedirectProps {
  open: boolean;
  onClose: () => void;
  initialMode?: AuthMode;
}

/**
 * Sign-in prompt for callers that used to open the auth modal (and the games
 * platform's `AuthPrompt`): when `open` flips on, it sends the user to the
 * auth page, which brings them back here once they're signed in.
 */
export function AuthRedirect({
  open,
  onClose,
  initialMode = 'login',
}: AuthRedirectProps) {
  useEffect(() => {
    if (!open) return;
    onClose();
    navigateTo(authPath(initialMode, currentPath()));
  }, [open, onClose, initialMode]);

  return null;
}
