import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Brain, Database, MessagesSquare, Network, X } from 'lucide-react';
import { archive, builds, featured, profile, type Build, type Cover, type FeaturedProject, type Link } from '../../content/site';
import { ProjectFigure } from '../figures/ProjectFigure';
import { DashList } from '../ui/DashList';
import { Details } from '../ui/Details';
import { MaybePlaceholder } from '../ui/Placeholder';
import { Reveal } from '../ui/Reveal';
import { Section } from '../ui/Section';
import { TextLink } from '../ui/TextLink';

function Block({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <h4 className="eyebrow">{label}</h4>
      <div className="mt-2">{children}</div>
    </div>
  );
}

// Accent glow over a dot grid, so schematic covers have the same depth as image covers.
const diagramBg = {
  backgroundImage: [
    'radial-gradient(ellipse 75% 70% at 70% 15%, rgb(var(--accent) / 0.16), transparent 70%)',
    'radial-gradient(ellipse 60% 60% at 10% 100%, rgb(var(--accent) / 0.07), transparent 70%)',
    'radial-gradient(rgb(var(--line) / calc(var(--line-alpha) * 1.3)) 1px, transparent 1px)',
  ].join(', '),
  backgroundSize: '100% 100%, 100% 100%, 16px 16px',
};

function CoverArt({ cover, decorative = false }: { cover: Cover; decorative?: boolean }) {
  if ('image' in cover) {
    return (
      <img
        src={cover.image}
        alt={decorative ? '' : cover.alt}
        // Cards lazy-load; the dialog only mounts when opened, so its copy loads at once.
        loading={decorative ? 'lazy' : 'eager'}
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
    );
  }
  return (
    <div className="grid h-full w-full place-items-center bg-bg/50 px-6 py-4" style={diagramBg} aria-hidden={decorative || undefined}>
      <div className="w-full max-w-[520px] transition-transform duration-500 ease-out group-hover:scale-[1.03]">
        <ProjectFigure kind={cover.figure} />
      </div>
    </div>
  );
}

/** Cover card. The whole card opens the full case study. */
function ProjectCard({ p, onOpen }: { p: FeaturedProject; onOpen: () => void }) {
  return (
    <article
      id={p.id}
      aria-labelledby={`${p.id}-title`}
      className="card card-interactive group relative flex h-full flex-col overflow-hidden"
    >
      <div className="aspect-[16/10] overflow-hidden border-b hairline">
        <CoverArt cover={p.cover} decorative />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-2 text-xs text-subtle">
          <span className="font-mono">{p.index}</span>
          <span aria-hidden>·</span>
          {p.context}
        </p>
        <h3 id={`${p.id}-title`} className="mt-2 text-heading font-semibold">
          <button
            type="button"
            onClick={onOpen}
            aria-haspopup="dialog"
            className="text-left after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-accent"
          >
            {p.title}
          </button>
        </h3>
        <p className="mt-2 line-clamp-3 text-pretty text-sm leading-relaxed text-muted">{p.summary}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div className="flex flex-wrap gap-1.5">
            {p.stack.slice(0, 3).map((s) => (
              <span key={s} className="chip">
                {s}
              </span>
            ))}
            {p.stack.length > 3 ? <span className="chip">+{p.stack.length - 3}</span> : null}
          </div>
          <span aria-hidden className="inline-flex shrink-0 items-center gap-1 text-xs text-muted transition-colors group-hover:text-fg">
            Case study <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}

/** Full case study in a native modal dialog: context → problem → approach → result. */
function ProjectDialog({ p, onClose }: { p: FeaturedProject | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (p && !el.open) {
      el.showModal();
      el.scrollTop = 0;
      document.documentElement.style.overflow = 'hidden';
    } else if (!p && el.open) {
      el.close();
    }
  }, [p]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={p ? `${p.id}-dialog-title` : undefined}
      onClose={() => {
        document.documentElement.style.overflow = '';
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto overscroll-contain rounded-2xl border bg-surface p-0 text-fg shadow-2xl hairline backdrop:bg-black/60 backdrop:backdrop-blur-sm open:animate-fade-up"
    >
      {p ? (
        <article>
          <div
            className={`relative overflow-hidden border-b hairline ${
              'image' in p.cover ? 'aspect-[16/10]' : 'aspect-[16/9] sm:aspect-[2/1]'
            }`}
          >
            <CoverArt cover={p.cover} />
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Close case study"
            className="icon-btn absolute right-3 top-3 bg-surface/80 backdrop-blur"
          >
            <X size={18} />
          </button>

          <div className="p-6 sm:p-8">
            <p className="flex items-center gap-2 text-xs text-subtle">
              <span className="font-mono">{p.index}</span>
              <span aria-hidden>·</span>
              {p.context}
            </p>
            <h3 id={`${p.id}-dialog-title`} className="mt-2 text-title font-semibold">
              {p.title}
            </h3>
            <p className="mt-3 text-pretty text-sm leading-relaxed text-muted">{p.summary}</p>
            <p className="mt-3 text-sm">
              <span className="text-subtle">Role: </span>
              {p.role}
            </p>

            <div className="mt-6 grid gap-6 border-t hairline pt-6 md:grid-cols-2 md:gap-8">
              <div className="space-y-6">
                <Block label="Problem">
                  <p className="text-pretty text-sm leading-relaxed text-muted">{p.problem}</p>
                </Block>
                <Block label="Result">
                  <DashList items={p.results.map((r) => ({ key: r, content: <MaybePlaceholder text={r} /> }))} />
                </Block>
              </div>
              <Block label="What I did">
                <DashList
                  items={p.contributions.map((c) => ({
                    key: c.text,
                    content: (
                      <>
                        {c.text}
                        {c.ref ? (
                          <>
                            {' '}
                            <a
                              href={c.ref.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Pull request ${c.ref.label}`}
                              className="whitespace-nowrap text-xs text-fg/70 underline decoration-fg/20 underline-offset-4 hover:text-fg"
                            >
                              PR {c.ref.label}
                            </a>
                          </>
                        ) : null}
                      </>
                    ),
                  }))}
                />
              </Block>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t hairline pt-5">
              <div className="flex flex-wrap gap-1.5">
                {p.stack.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </div>
              {p.links.length ? (
                <div className="flex flex-wrap gap-x-4 gap-y-1 sm:ml-auto">
                  {p.links.map((l) => (
                    <TextLink key={l.href} href={l.href}>
                      {l.label}
                    </TextLink>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </article>
      ) : null}
    </dialog>
  );
}

const buildLinks = (b: Build): Link[] => [
  ...(b.repo ? [{ label: 'Code', href: b.repo }] : []),
  ...(b.live ? [{ label: 'Demo', href: b.live }] : []),
  ...(b.writeup ? [{ label: 'Write-up', href: b.writeup }] : []),
];

const categoryIcon: Record<Build['category'], typeof Brain> = {
  'LLM systems': MessagesSquare,
  'Machine learning': Brain,
  'Data engineering': Database,
  Reasoning: Network,
};

/** Three-line description that can be expanded when (and only when) it is cut off. */
function ClampedText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [clamped, setClamped] = useState(false);
  const id = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el || open) return;
    const check = () => setClamped(el.scrollHeight > el.clientHeight + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);

  return (
    <div>
      <p id={id} ref={ref} className={`text-sm leading-relaxed text-muted ${open ? '' : 'line-clamp-3'}`}>
        {text}
      </p>
      {clamped || open ? (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={id}
          className="link mt-1 text-xs"
        >
          {open ? 'Less' : 'More'}
        </button>
      ) : null}
    </div>
  );
}

function BuildCard({ b }: { b: Build }) {
  const Icon = categoryIcon[b.category];
  return (
    <article className="card card-interactive flex h-full flex-col p-5">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border hairline bg-fg/[0.05] text-muted"
        >
          <Icon size={18} strokeWidth={1.6} />
        </span>
        <div className="min-w-0">
          <h4 className="font-medium leading-snug">{b.title}</h4>
          <p className="mt-0.5 text-xs text-subtle">
            {b.category} · {b.year}
          </p>
        </div>
      </div>
      <div className="mt-3 flex-1">
        <ClampedText text={b.description} />
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
        {buildLinks(b).map((l) => (
          <TextLink key={l.href} href={l.href}>
            {l.label}
          </TextLink>
        ))}
      </div>
    </article>
  );
}

function BuildRow({ b }: { b: Build }) {
  return (
    <li className="py-5">
      <div className="flex items-baseline justify-between gap-4">
        <h4 className="font-medium">{b.title}</h4>
        <span className="shrink-0 text-xs tabular-nums text-subtle">{b.year}</span>
      </div>
      <p className="mt-1 text-pretty text-sm leading-relaxed text-muted">{b.description}</p>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {buildLinks(b).map((l) => (
          <TextLink key={l.href} href={l.href}>
            {l.label}
          </TextLink>
        ))}
      </div>
    </li>
  );
}

const ALL = 'All';
const categories = [ALL, ...new Set(builds.map((b) => b.category))];

export function Projects() {
  const [filter, setFilter] = useState<string>(ALL);
  const visible = filter === ALL ? builds : builds.filter((b) => b.category === filter);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = featured.find((p) => p.id === openId) ?? null;

  // Links like /#tizita (shared, or from the research interests) open that case study.
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (featured.some((p) => p.id === id)) setOpenId(id);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  const close = () => {
    const id = openId;
    setOpenId(null);
    // Drop the hash so the same link can open the dialog again, and return focus to the card.
    if (id && window.location.hash === `#${id}`) history.replaceState(null, '', window.location.pathname + window.location.search);
    if (id) document.querySelector<HTMLButtonElement>(`#${id} h3 button`)?.focus({ preventScroll: true });
  };

  return (
    <Section id="work" label="Projects" intro="Five case studies, then smaller builds. Open a card for the full story.">
      <ul className="grid gap-4 sm:grid-cols-2">
        {featured.map((p) => (
          <Reveal as="li" key={p.id}>
            <ProjectCard p={p} onOpen={() => setOpenId(p.id)} />
          </Reveal>
        ))}
      </ul>
      <ProjectDialog p={open} onClose={close} />

      <Reveal className="mt-14">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-sm font-medium text-muted">Other projects</h3>
          {/* Fades at the right edge hint that the chips scroll on narrow screens. */}
          <div
            role="group"
            aria-label="Filter projects by category"
            className="-mx-1 flex gap-1 overflow-x-auto px-1 [mask-image:linear-gradient(to_right,black_85%,transparent)] sm:[mask-image:none]"
          >
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setFilter(c)}
                aria-pressed={filter === c}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs transition-colors ${
                  filter === c ? 'border-fg bg-fg text-bg' : 'hairline-strong text-muted hover:text-fg'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {visible.map((b) => (
            <li key={b.title}>
              <BuildCard b={b} />
            </li>
          ))}
        </ul>
        <Details
          label={`Earlier analytics work (${archive.length})`}
          className="mt-6"
          actions={<TextLink href={profile.social.github}>More on GitHub</TextLink>}
        >
          <ul className="divide-y divide-hairline border-y hairline">
            {archive.map((b) => (
              <BuildRow key={b.title} b={b} />
            ))}
          </ul>
        </Details>
      </Reveal>
    </Section>
  );
}
