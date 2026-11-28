import { Gamepad2 } from 'lucide-react';
import { Link } from '@shared/components/ui';
import { navigateTo } from '@shared/utils/navigation';

/** GameZone wordmark. Scrolls to the top on the landing page, otherwise goes home. */
export function Brand({variant = "brand"} : {variant: any}) {
  return (
    <Link
      variant={variant}
      href="/"
      aria-label="GameZone home"
      onClick={(e) => {
        e.preventDefault();
        if (window.location.pathname !== '/') {
          navigateTo('/');
          return;
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    >
      <span className="brand-mark">
        <Gamepad2 size={21} />
      </span>
      <span className="brand-word">
        GameZone<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}
