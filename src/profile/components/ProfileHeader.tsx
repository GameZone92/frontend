import { useState } from 'react';
import { Lock, LogOut, Mail, Pencil, Phone } from 'lucide-react';
import {
  Button,
  Card,
  Heading,
  Input,
  Modal,
  Paragraph,
  Tag,
} from '@shared/components/ui';
import {
  NAME_MAX_LENGTH,
  useAuthStore,
  useCurrentUser,
  validateName,
  validatePhone,
} from '@shared/store/authStore';

const initialsFor = (name: string) => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return (parts[0]?.[0] ?? '?').toUpperCase();
  return (
    (parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '')
  ).toUpperCase();
};

function memberSince(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

interface EditModalProps {
  open: boolean;
  onClose: () => void;
}

function EditProfileModal({ open, onClose }: EditModalProps) {
  const user = useCurrentUser();
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [topError, setTopError] = useState<string | null>(null);

  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open && user) {
      setName(user.name);
      setPhone(user.phone);
      setErrors({});
      setTopError(null);
    }
  }

  if (!user) return null;

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setTopError(null);

    const next: typeof errors = {};
    const ne = validateName(name);
    if (ne) next.name = ne;
    const pe = validatePhone(phone);
    if (pe) next.phone = pe;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const result = await updateProfile({ name, phone });
    if (!result.ok) {
      setTopError(result.error ?? 'Could not save profile.');
      return;
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} size="md" title="Edit profile">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Paragraph variant="small">
          You can change your name and phone number. Your email stays the same.
        </Paragraph>

        <Input
          variant="field"
          label="Name"
          type="text"
          autoComplete="name"
          maxLength={NAME_MAX_LENGTH}
          value={name}
          onChange={(e) => {
            const v = e.target.value;
            setName(v);
            setTopError(null);
            if (errors.name && validateName(v) == null) {
              setErrors((prev) => {
                const next = { ...prev };
                delete next.name;
                return next;
              });
            }
          }}
          placeholder="Your name"
          {...(errors.name ? { error: errors.name } : {})}
        />

        <Input
          variant="field"
          label="Phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          maxLength={20}
          value={phone}
          onChange={(e) => {
            const v = e.target.value.replace(/[^\d\s()+-]/g, '');
            setPhone(v);
            setTopError(null);
            if (errors.phone && validatePhone(v) == null) {
              setErrors((prev) => {
                const next = { ...prev };
                delete next.phone;
                return next;
              });
            }
          }}
          placeholder="+91 9876543210"
          {...(errors.phone ? { error: errors.phone } : {})}
        />

        <Input
          variant="field"
          label="Email"
          readOnly
          value={user.email}
          className="text-muted-foreground"
          suffix={<Lock className="size-4" aria-label="Locked" />}
        />

        {topError ? (
          <Paragraph
            variant="small"
            tone="destructive"
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2"
          >
            {topError}
          </Paragraph>
        ) : null}

        <div className="mt-1 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save changes</Button>
        </div>
      </form>
    </Modal>
  );
}

export function ProfileHeader({ onSignOut }: { onSignOut: () => void }) {
  const user = useCurrentUser();
  const [editOpen, setEditOpen] = useState(false);

  if (!user) return null;

  return (
    <>
      <Card variant="surface" padded={false}>
        <div className="flex h-full flex-col gap-6 p-5 content-sm:p-7">
          <div className="flex items-center gap-4">
            <span
              aria-hidden
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-semibold text-primary-foreground [font-family:var(--font-heading)] content-sm:size-16 content-sm:text-xl"
            >
              {initialsFor(user.name)}
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <Heading as="h2" variant="section" className="truncate">
                  {user.name}
                </Heading>
                <Tag>Demo account</Tag>
              </div>
              <Paragraph variant="small">
                Member since {memberSince(user.createdAt)}
              </Paragraph>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 content-sm:grid-cols-2">
            <Input
              variant="field"
              label="Email"
              readOnly
              value={user.email}
              prefix={<Mail className="size-4" aria-hidden />}
            />
            <Input
              variant="field"
              label="Phone"
              readOnly
              value={user.phone}
              prefix={<Phone className="size-4" aria-hidden />}
            />
          </div>

          <div className="mt-auto flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditOpen(true)}
              className="flex-1 content-sm:flex-none"
            >
              <Pencil />
              Edit profile
            </Button>
            <Button
              type="button"
              variant="destructive-soft"
              onClick={onSignOut}
              className="flex-1 content-sm:flex-none"
            >
              <LogOut />
              Sign out
            </Button>
          </div>
        </div>
      </Card>

      <EditProfileModal open={editOpen} onClose={() => setEditOpen(false)} />
    </>
  );
}
