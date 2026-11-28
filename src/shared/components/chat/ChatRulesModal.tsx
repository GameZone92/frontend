import { Button, Modal, Paragraph } from '@shared/components/ui';

const RULES = [
  'Be respectful. No harassment, hate speech or personal attacks.',
  'No spam, flooding or repeated messages.',
  'No begging for tips, loans or rain.',
  'Never share personal details, passwords or account information.',
  'No links, promotions or referral codes.',
  'English only in this room, so everyone can follow along.',
];

interface ChatRulesModalProps {
  open: boolean;
  onClose: () => void;
}

export function ChatRulesModal({ open, onClose }: ChatRulesModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title="Chat rules"
      footer={
        <Button type="button" onClick={onClose}>
          Got it
        </Button>
      }
    >
      <Paragraph variant="small" className="mb-4">
        Keep the chat friendly for everyone. Breaking these rules can get you
        muted.
      </Paragraph>
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {RULES.map((rule, i) => (
          <li key={rule} className="flex gap-3 text-sm leading-normal">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-semibold tabular-nums text-violet-light">
              {i + 1}
            </span>
            <span className="pt-0.5 text-foreground">{rule}</span>
          </li>
        ))}
      </ol>
    </Modal>
  );
}
