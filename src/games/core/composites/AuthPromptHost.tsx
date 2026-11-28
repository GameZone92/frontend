import { getPlatform } from '../platform';

interface AuthPromptHostProps {
  open: boolean;
  onClose: () => void;
}

/** Renders the host app's sign-in dialog (from the platform adapter). */
export function AuthPromptHost({ open, onClose }: AuthPromptHostProps) {
  const { AuthPrompt } = getPlatform().ui;
  return <AuthPrompt open={open} onClose={onClose} initialMode="login" />;
}
