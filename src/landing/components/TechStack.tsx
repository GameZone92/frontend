import { Heading, Paragraph, Tag } from '@shared/components/ui';
import { STACK, STACK_STATS } from '../data/catalog';
import { TechIcon } from './TechIcon';


// const PRINCIPLE_ICONS = {
//   package: Package,
//   shield: ShieldCheck,
//   palette: Palette,
//   zap: Zap,
// } as const;

export function TechStack() {
  return (
    <section
      id="stack"
      className="section flex flex-col gap-10"
    >
      <div className="flex flex-col justify-between gap-6 content-xl:flex-row flex-wrap content-xl:items-end">
        <div className="max-w-xl content-xl:w-[calc(50%-48px)]">
          <Tag as="div" variant="eyebrow-accent">
            Built with
          </Tag>
          <Heading as="h3" variant="band">
            Modern, batteries-included stack
          </Heading>
          <Paragraph variant="small" className="mt-3">
            Every game is a single folder you can drop into any modern React app
            — no bespoke build pipeline, no proprietary runtime.
          </Paragraph>
        </div>

        <dl className="grid grid-cols-3 gap-3 content-sm:gap-4">
          {STACK_STATS.map(([value, label]) => (
            <div
              key={label}
              className="surface-sheen rounded-xl border border-border bg-card px-4 py-3 content-sm:min-w-max"
            >
              <dt className="font-[family-name:var(--font-heading)] text-3xl font-semibold leading-none tracking-normal tabular-nums text-violet-light">
                {value}
              </dt>
              <dd className="mt-1.5 text-sm text-muted-foreground">
                {label}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="grid grid-cols-1 gap-3 content-xs:grid-cols-2 content-sm:gap-4 content-md:grid-cols-3 content-2xl:grid-cols-4">
        {STACK.map((s) => (
          <Tag key={s.name} as="div" variant="stack">
            <TechIcon icon={s.icon} color={s.color} />
            <span className="flex min-w-0 flex-col leading-tight">
              <span>{s.name}</span>
              <span className="mt-0.5 text-xs font-normal text-muted-foreground">
                {s.role}
              </span>
            </span>
          </Tag>
        ))}
      </div>

      {/* <div className="grid grid-cols-1 gap-6 content-sm:grid-cols-2 content-md:grid-cols-4">
        {STACK_PRINCIPLES.map((p) => {
          const Icon = PRINCIPLE_ICONS[p.icon];
          return (
            <div key={p.title} className="flex gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-violet-light">
                <Icon className="size-5" />
              </span>
              <div>
                <Heading as="h4" variant="item">
                  {p.title}
                </Heading>
                <Paragraph variant="small" className="mt-1">
                  {p.text}
                </Paragraph>
              </div>
            </div>
          );
        })}
      </div> */}
    </section>
  );
}
