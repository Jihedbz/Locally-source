import { Badge } from '@/components/ui/badge'

export type ChangelogEntry = {
  version: string
  date: string
  title: string
  description: string
  items?: string[]
  image?: string
}

export interface Changelog1Props {
  title?: string
  description?: string
  entries?: ChangelogEntry[]
  className?: string
}

const Changelogs = ({
  title = 'Changelog',
  description = 'Track updates, features, and fixes shipped in Locally.',
  entries = defaultChangelogData,
}: Changelog1Props) => {
  return (
    <div className="min-h-full flex-1 px-4 py-5 md:px-6 md:py-7">
      <div className="mx-auto max-w-[1600px] space-y-8">
        <header className="border-b border-border/70 pb-6">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Release history
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {title}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{description}</p>
        </header>

        <div className="max-w-4xl space-y-12 pb-8">
          {entries.map((entry, index) => (
            <article
              key={`${entry.version}-${index}`}
              className="relative flex flex-col gap-4 md:flex-row md:gap-12"
            >
              <div className="flex h-min shrink-0 items-center gap-3 md:sticky md:top-24 md:w-48 md:flex-col md:items-start md:gap-2">
                <Badge variant="secondary" className="text-xs">
                  {entry.version}
                </Badge>
                <span className="text-xs font-medium text-muted-foreground">{entry.date}</span>
              </div>
              <div className="min-w-0 flex-1 rounded-2xl border border-border/70 bg-card/60 p-6">
                <h2 className="text-lg font-semibold leading-tight text-foreground md:text-xl">
                  {entry.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{entry.description}</p>
                {entry.items && entry.items.length > 0 && (
                  <ul className="mt-4 ml-5 space-y-1.5 text-sm text-muted-foreground">
                    {entry.items.map((item, itemIndex) => (
                      <li key={itemIndex} className="list-disc leading-6">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
                {entry.image && (
                  <img
                    src={entry.image}
                    alt={`${entry.version} visual`}
                    className="mt-6 w-full rounded-lg border border-border/60 object-cover"
                  />
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}

export { Changelogs }

export const defaultChangelogData: ChangelogEntry[] = [
  {
    version: 'v0.1.0 — Hardening',
    date: '23 December 2026',
    title: 'Bug fixes, safety hardening, and green CI',
    description:
      'Addressed audit findings across project safety, state synchronization, dev server sessions, and automated checks.',
    items: [
      'Restored managed-path validation for delete_project and clean_project so imported projects cannot be accidentally deleted from disk (#9)',
      'Scoped dev server logs and status per project and emitted failed exit status on non-zero exits (#11)',
      'Fixed checkbox double-toggling in the Import Projects dialog and synced selectedProject when pinning or unpinning (#10)',
      'Fixed ESLint HTMLDivElement global, pinned CI runners to ubuntu-24.04 for Playwright, added a Node 24+ localStorage test fallback, and updated E2E tests for ConfirmDialog (#9)',
    ],
  },
  {
    version: 'v0.1.0 — Community',
    date: '22 December 2026',
    title: 'Open-source docs and contributor guides',
    description:
      'Prepared the repository for community contributions with licensing, guidelines, and issue templates.',
    items: [
      'Added MIT License, Contributor Covenant Code of Conduct, and CONTRIBUTING.md',
      'Updated SECURITY.md reporting process and GitHub issue templates',
      'Added development disclosure to README.md',
    ],
  },
  {
    version: 'v0.1.0 — Features',
    date: 'September 2026',
    title: 'Core workspace, npm management, and developer toolkit',
    description:
      'Built out the core desktop experience for creating, importing, managing, and inspecting local web projects.',
    items: [
      'Added dev server start/stop controls with live log streaming and process cleanup on exit',
      'Added npm package management, outdated package checks, security auditing, and fix workflows with cancellation',
      'Expanded the Developer Toolkit with JWT decoding, regex testing, and line-by-line diff viewing alongside JSON formatting, Base64, and hashing',
      'Added project scaffolding, cleanup, directory analysis, Git status, and native editor/terminal/explorer integration',
    ],
  },
  {
    version: 'v0.1.0 — Initial',
    date: 'May 2026',
    title: 'Initial foundation',
    description:
      'Started Locally with React, TypeScript, Tailwind CSS, Zustand, Rust, and Tauri 2.',
    items: [
      'Set up the desktop shell, sidebar navigation, theme provider, and persistent project store',
      'Added the initial Developer Toolkit page and frontend unit tests',
    ],
  },
]
