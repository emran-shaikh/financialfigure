import Link from "next/link";
import type { ReactNode } from "react";
import AdSlot from "@/components/AdSlot";
import Breadcrumbs, { breadcrumbJsonLd } from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { hubSchema } from "@/lib/structuredData";

interface PageShellProps {
  title: string;
  /** Short lead paragraph under the H1. */
  intro?: ReactNode;
  /** Last-updated / data-reviewed date (ISO) shown under the title. */
  updated?: string;
  updatedLabel?: string;
  /** Show the "Sources & formulas" link next to the date. Defaults to true. */
  showSourcesLink?: boolean;
  /** Breadcrumb trail, excluding the leading "Home" item. */
  crumbs: { href: string; label: string }[];
  /**
   * AdSense `data-ad-slot` id for a single ad reserved *below* the page content.
   *
   * Opt-in, and only for hub/category pages that carry substantial original
   * copy (the calculator directory, category pages, the state index). Leave it
   * unset on about, contact, methodology and the legal pages: Google's
   * placement policies require ads to sit on pages with real content, and
   * utility pages should stay clean.
   */
  adSlotId?: string;
  collection?: {
    path: string;
    name: string;
    description: string;
    items: { name: string; path: string }[];
  };
  children: ReactNode;
}

/**
 * Simple content page shell used by the static pages (hub, category, legal).
 * Renders no advertising unless `adSlotId` is set, so legal and utility pages
 * stay clean by construction.
 */
export default function PageShell({
  title,
  intro,
  updated,
  updatedLabel = "Data reviewed",
  showSourcesLink = true,
  crumbs,
  adSlotId,
  collection,
  children,
}: PageShellProps) {
  const schemaCrumbs = [{ href: "/", label: "Home" }, ...crumbs];
  const schema = collection
    ? hubSchema({
        ...collection,
        crumbs: schemaCrumbs.map(({ href, label }) => ({ path: href, name: label })),
      })
    : breadcrumbJsonLd(schemaCrumbs);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs crumbs={crumbs} />
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h1>
      {updated && (
        <p className="mt-2 text-xs text-slate-500">
          {updatedLabel} <time dateTime={updated}>{updated}</time>
          {showSourcesLink && (
            <>
              {" "}
              ·{" "}
              <Link href="/methodology" className="text-teal-800 underline underline-offset-2">
                Sources &amp; formulas
              </Link>
            </>
          )}
        </p>
      )}
      {intro && <div className="mt-4 text-lg text-slate-600">{intro}</div>}
      <div className="mt-8 space-y-4 text-slate-700 [&_a]:text-teal-800 [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-slate-900 [&_h3]:mt-6 [&_h3]:font-semibold [&_h3]:text-slate-900 [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_table]:w-full [&_table]:text-left [&_table]:text-sm [&_td]:border-t [&_td]:border-slate-200 [&_td]:p-2 [&_th]:p-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
        {children}
      </div>
      {/* Ad slot below all content — never above the fold, reserved height = no CLS. */}
      {adSlotId && <AdSlot slotId={adSlotId} minHeight={280} />}
      <JsonLd data={schema} />
    </main>
  );
}
