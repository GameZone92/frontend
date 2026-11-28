import { useState, type ReactNode } from 'react';
import { ArrowRight, Plus, Settings } from 'lucide-react';
import {
  Button,
  Card,
  Heading,
  Input,
  Link,
  Modal,
  Paragraph,
  Tag,
  type ButtonProps,
  type HeadingProps,
  type LinkProps,
  type ParagraphProps,
  type TagProps,
} from '@shared/components/ui';

/**
 * Design-system playground (route: /design-system).
 *
 * Every variant of every shared UI component is rendered here. The variant
 * lists are typed as exhaustive records, so adding a variant to a component
 * without adding it here is a compile error.
 */

type Variant<P extends { variant?: string | null }> = NonNullable<P['variant']>;

const keys = <T extends string>(record: Record<T, unknown>) =>
  Object.keys(record) as T[];

const BUTTON_VARIANTS = keys<Variant<ButtonProps>>({
  default: 0,
  destructive: 0,
  outline: 0,
  secondary: 0,
  success: 0,
  gold: 0,
  ghost: 0,
  link: 0,
  'destructive-soft': 0,
  muted: 0,
  toggle: 0,
  tab: 0,
  plain: 0,
});

const BUTTON_SIZES = keys<NonNullable<ButtonProps['size']>>({
  default: 0,
  sm: 0,
  lg: 0,
  xl: 0,
  xxl: 0,
  icon: 0,
  'icon-sm': 0,
  'icon-lg': 0,
  none: 0,
});

const HEADING_VARIANTS = keys<Variant<HeadingProps>>({
  display: 0,
  banner: 0,
  section: 0,
  cta: 0,
  dialog: 0,
  band: 0,
  item: 0,
  label: 0,
  brand: 0,
});

const HEADING_LEVELS = keys<NonNullable<HeadingProps['as']>>({
  h1: 0,
  h2: 0,
  h3: 0,
  h4: 0,
  h5: 0,
  h6: 0,
});

const PARAGRAPH_VARIANTS = keys<Variant<ParagraphProps>>({
  lead: 0,
  body: 0,
  small: 0,
  caption: 0,
});

const PARAGRAPH_TONES = keys<NonNullable<ParagraphProps['tone']>>({
  muted: 0,
  default: 0,
  destructive: 0,
  success: 0,
});

const LINK_VARIANTS = keys<Variant<LinkProps>>({
  plain: 0,
  inline: 0,
  brand: 0,
  brandModal: 0,
  nav: 0,
  side: 0,
  footer: 0,
  social: 0,
  mobile: 0,
  tab: 0,
});

const TAG_VARIANTS = keys<Variant<TagProps>>({
  eyebrow: 0,
  'eyebrow-accent': 0,
  'eyebrow-pill': 0,
  status: 0,
  meta: 0,
  pill: 0,
  stack: 0,
  count: 0,
  ribbon: 0,
  step: 0,
  price: 0,
  note: 0,
  chip: 0,
  highlight: 0,
});

type ModalDemo = 'md' | 'lg' | 'xl' | 'no-title' | 'footer' | null;

const SECTIONS = [
  'buttons',
  'headings',
  'paragraphs',
  'links',
  'tags',
  'cards',
  'inputs',
  'modals',
] as const;

function Group({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-border py-10">
      <Heading as="h2" variant="cta">
        {title}
      </Heading>
      <Paragraph variant="body" className="mb-6 mt-2 max-w-2xl">
        {description}
      </Paragraph>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

function Row({
  label,
  note,
  children,
}: {
  label: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid items-center gap-3 rounded-lg border border-border bg-card p-4 md:grid-cols-[180px_1fr]">
      <div>
        <code className="font-mono text-xs text-violet-light">{label}</code>
        {note ? (
          <Paragraph variant="caption" className="mt-1">
            {note}
          </Paragraph>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        {children}
      </div>
    </div>
  );
}

interface DesignSystemPageProps {
  onBack: () => void;
}

export function DesignSystemPage({ onBack }: DesignSystemPageProps) {
  const [modal, setModal] = useState<ModalDemo>(null);
  const close = () => setModal(null);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-border bg-background px-6 py-3">
        <Heading as="h1" variant="brand">
          Design system
        </Heading>
        <nav
          aria-label="Design system sections"
          className="flex flex-wrap gap-x-4 gap-y-1"
        >
          {SECTIONS.map((s) => (
            <Link key={s} variant="nav" href={`#${s}`} className="capitalize">
              {s}
            </Link>
          ))}
        </nav>
        <Button variant="secondary" size="sm" className="ml-auto" onClick={onBack}>
          Back to home
        </Button>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-24">
        {/* ------------------------------------------------------------ Buttons */}
        <Group
          id="buttons"
          title="Button"
          description="Every variant across every size, plus disabled, with-icon, asChild and pressed states."
        >
          {BUTTON_VARIANTS.map((variant) => (
            <Row key={variant} label={`variant="${variant}"`}>
              {BUTTON_SIZES.map((size) => {
                const iconOnly = size.startsWith('icon');
                return (
                  <div key={size} className="flex flex-col items-start gap-1">
                    <Button
                      variant={variant}
                      size={size}
                      aria-label={iconOnly ? `${variant} ${size}` : undefined}
                      aria-pressed={
                        variant === 'toggle' || variant === 'tab'
                          ? false
                          : undefined
                      }
                    >
                      {iconOnly ? <Plus /> : 'Button'}
                    </Button>
                    <span className="font-mono text-2xs text-muted-foreground">
                      {size}
                    </span>
                  </div>
                );
              })}
            </Row>
          ))}

          <Row
            label="pressed state"
            note="toggle / tab read aria-pressed (toggle also aria-checked, aria-selected, aria-current=page)."
          >
            <Button variant="toggle" aria-pressed>
              toggle on
            </Button>
            <Button variant="toggle" aria-pressed={false}>
              toggle off
            </Button>
            <Button variant="toggle" role="switch" aria-checked>
              switch on
            </Button>
            <Button variant="toggle" aria-current="page">
              current page
            </Button>
            <Button variant="tab" aria-pressed>
              tab on
            </Button>
            <Button variant="tab" aria-pressed={false}>
              tab off
            </Button>
          </Row>
          <Row label="disabled">
            {BUTTON_VARIANTS.map((variant) => (
              <Button key={variant} variant={variant} disabled>
                {variant}
              </Button>
            ))}
          </Row>
          <Row label="with icons">
            <Button>
              <Plus /> Leading icon
            </Button>
            <Button variant="secondary">
              Trailing icon <ArrowRight />
            </Button>
            <Button variant="outline" size="icon" aria-label="Settings">
              <Settings />
            </Button>
          </Row>
          <Row label="asChild" note="Button styling applied to a Link.">
            <Button asChild>
              <Link variant="plain" href="#buttons">
                Link as button <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link variant="plain" href="https://example.com" external>
                External link
              </Link>
            </Button>
          </Row>
        </Group>

        {/* ----------------------------------------------------------- Headings */}
        <Group
          id="headings"
          title="Heading"
          description="Each variant is a style; the HTML level is chosen separately with the `as` prop."
        >
          {HEADING_VARIANTS.map((variant) => (
            <Row key={variant} label={`variant="${variant}"`}>
              <Heading as="h3" variant={variant}>
                The quick brown fox
              </Heading>
            </Row>
          ))}
          <Row
            label="as=h1…h6"
            note="Same variant, different element. Inspect the DOM."
          >
            {HEADING_LEVELS.map((level) => (
              <Heading key={level} as={level} variant="item">
                {level}
              </Heading>
            ))}
          </Row>
        </Group>

        {/* --------------------------------------------------------- Paragraphs */}
        <Group
          id="paragraphs"
          title="Paragraph"
          description="Size variants crossed with tone."
        >
          {PARAGRAPH_VARIANTS.map((variant) => (
            <Row key={variant} label={`variant="${variant}"`}>
              <div className="grid w-full gap-2 md:grid-cols-2">
                {PARAGRAPH_TONES.map((tone) => (
                  <div key={tone}>
                    <span className="font-mono text-2xs text-muted-foreground">
                      tone="{tone}"
                    </span>
                    <Paragraph variant={variant} tone={tone}>
                      Production-ready games for operators. Each game
                      ships as a self-contained React module.
                    </Paragraph>
                  </div>
                ))}
              </div>
            </Row>
          ))}
        </Group>

        {/* -------------------------------------------------------------- Links */}
        <Group
          id="links"
          title="Link"
          description="Anchor variants. The `side` variant is shown inactive and active (data-active)."
        >
          {LINK_VARIANTS.map((variant) => (
            <Row key={variant} label={`variant="${variant}"`}>
              <Link variant={variant} href="#links">
                {variant === 'brand' ? 'GameZone.' : `Link — ${variant}`}
              </Link>
              {variant === 'side' ? (
                <Link variant="side" href="#links" data-active="true">
                  Link — side (active)
                </Link>
              ) : null}
            </Row>
          ))}
          <Row label="external" note="Opens a new tab with a safe rel.">
            <Link href="https://example.com" external>
              example.com
            </Link>
          </Row>
        </Group>

        {/* --------------------------------------------------------------- Tags */}
        <Group
          id="tags"
          title="Tag"
          description="Labels, chips and badges. `status` is hidden below 1150px by design; `ribbon` is absolutely positioned inside its relative box."
        >
          {TAG_VARIANTS.map((variant) => (
            <Row key={variant} label={`variant="${variant}"`}>
              <div className="relative flex min-h-8 w-full flex-wrap items-center gap-3">
                <Tag as={variant.startsWith('eyebrow') ? 'div' : 'span'} variant={variant}>
                  {variant}
                </Tag>
                {variant === 'eyebrow' ||
                  variant === 'eyebrow-accent' ||
                  variant === 'status' ? (
                  <Tag
                    as={variant === 'status' ? 'span' : 'div'}
                    variant={variant}
                    live
                  >
                    {variant} + live
                  </Tag>
                ) : null}
              </div>
            </Row>
          ))}
        </Group>

        {/* -------------------------------------------------------------- Cards */}
        <Group
          id="cards"
          title="Card"
          description="Surface variants, with and without header, icon, action and padding."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Card variant="glass" title="glass (default)" icon={<Settings size={14} />} action={<Button size="sm" variant="secondary">Action</Button>}>
              <Paragraph variant="body">Card body content.</Paragraph>
            </Card>
            <Card variant="default" title="default" icon={<Settings size={14} />} action={<Button size="sm" variant="secondary">Action</Button>}>
              <Paragraph variant="body">Card body content.</Paragraph>
            </Card>
            <Card variant="glass">
              <Paragraph variant="body">glass · no header</Paragraph>
            </Card>
            <Card variant="default">
              <Paragraph variant="body">default · no header</Paragraph>
            </Card>
            <Card variant="glass" title="padded={false}" padded={false}>
              <Paragraph variant="body" className="bg-secondary p-3">
                Body is flush to the edges.
              </Paragraph>
            </Card>
            <Card variant="default" title="padded={false}" padded={false}>
              <Paragraph variant="body" className="bg-secondary p-3">
                Body is flush to the edges.
              </Paragraph>
            </Card>
          </div>
        </Group>

        {/* ------------------------------------------------------------- Inputs */}
        <Group
          id="inputs"
          title="Input"
          description="Default, labelled, prefix / suffix, error, disabled and number states."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Input placeholder="Default" />
            <Input label="With label" placeholder="you@example.com" />
            <Input label="Prefix" prefix="$" placeholder="0.00" />
            <Input label="Suffix" suffix="×" placeholder="2.00" />
            <Input label="Prefix + suffix" prefix="$" suffix="USD" defaultValue="100" />
            <Input label="Error" error="This field is required" defaultValue="oops" />
            <Input label="Disabled" disabled defaultValue="Can’t edit" />
            <Input label="Number" type="number" defaultValue={42} />
            <Input label="Password" type="password" defaultValue="secret" />
          </div>
        </Group>

        {/* ------------------------------------------------------------- Modals */}
        <Group
          id="modals"
          title="Modal"
          description="Sizes and slot combinations. Click to open; Esc or the backdrop closes."
        >
          <Row label="size">
            <Button variant="secondary" onClick={() => setModal('md')}>
              size="md"
            </Button>
            <Button variant="secondary" onClick={() => setModal('lg')}>
              size="lg"
            </Button>
            <Button variant="secondary" onClick={() => setModal('xl')}>
              size="xl"
            </Button>
          </Row>
          <Row label="slots">
            <Button variant="secondary" onClick={() => setModal('no-title')}>
              no title
            </Button>
            <Button variant="secondary" onClick={() => setModal('footer')}>
              title + footer
            </Button>
          </Row>
        </Group>
      </main>

      <Modal
        open={modal === 'md' || modal === 'lg' || modal === 'xl'}
        onClose={close}
        size={modal === 'lg' || modal === 'xl' ? modal : 'md'}
        title={`Modal · size ${modal ?? ''}`}
      >
        <Paragraph variant="lead">
          Dialog body copy to check spacing, line length and contrast.
        </Paragraph>
      </Modal>
      <Modal open={modal === 'no-title'} onClose={close}>
        <Paragraph variant="lead">A modal without a title.</Paragraph>
      </Modal>
      <Modal
        open={modal === 'footer'}
        onClose={close}
        title="Title and footer"
        footer={
          <>
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button onClick={close}>Confirm</Button>
          </>
        }
      >
        <Paragraph variant="lead">Body with a footer action row.</Paragraph>
      </Modal>
    </div>
  );
}
