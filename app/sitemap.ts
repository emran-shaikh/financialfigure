import type { MetadataRoute } from "next";
import { CALCULATORS } from "@/lib/calculators";
import { STATES_2026 } from "@/lib/tax/states2026";
import { absoluteUrl } from "@/lib/site";

/**
 * Sitemap for every indexable route with accurate per-section lastModified dates
 * matching our actual content/data updates.
 */
const TAX_DATA_UPDATED = new Date("2026-12-03");
const HUB_UPDATED = new Date("2026-11-24");
const PRIVACY_UPDATED = new Date("2026-11-17");
const CORE_STATIC_UPDATED = new Date("2026-11-12");

type Entry = {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  lastModified: Date;
};

const CORE_PAGES: Entry[] = [
  { path: "/", priority: 1.0, changeFrequency: "weekly", lastModified: TAX_DATA_UPDATED },
  { path: "/2027-tax-brackets", priority: 0.9, changeFrequency: "weekly", lastModified: TAX_DATA_UPDATED },
  { path: "/100k-salary-after-tax", priority: 0.9, changeFrequency: "weekly", lastModified: TAX_DATA_UPDATED },
  { path: "/states-with-no-income-tax", priority: 0.9, changeFrequency: "weekly", lastModified: TAX_DATA_UPDATED },
  { path: "/home-affordability-by-salary", priority: 0.9, changeFrequency: "weekly", lastModified: TAX_DATA_UPDATED },
  { path: "/mortgages", priority: 0.9, changeFrequency: "weekly", lastModified: HUB_UPDATED },
  { path: "/calculators", priority: 0.9, changeFrequency: "weekly", lastModified: HUB_UPDATED },
  { path: "/salary-after-tax", priority: 0.9, changeFrequency: "weekly", lastModified: TAX_DATA_UPDATED },
  { path: "/loans", priority: 0.7, changeFrequency: "monthly", lastModified: CORE_STATIC_UPDATED },
  { path: "/saving-and-investing", priority: 0.7, changeFrequency: "monthly", lastModified: CORE_STATIC_UPDATED },
  { path: "/methodology", priority: 0.6, changeFrequency: "monthly", lastModified: TAX_DATA_UPDATED },
  { path: "/about", priority: 0.4, changeFrequency: "yearly", lastModified: CORE_STATIC_UPDATED },
  { path: "/contact", priority: 0.4, changeFrequency: "yearly", lastModified: CORE_STATIC_UPDATED },
  { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly", lastModified: PRIVACY_UPDATED },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly", lastModified: CORE_STATIC_UPDATED },
  { path: "/disclaimer", priority: 0.3, changeFrequency: "yearly", lastModified: CORE_STATIC_UPDATED },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const calculatorPages: Entry[] = CALCULATORS.map((c) => ({
    path: `/${c.slug}`,
    priority: c.featured ? 0.9 : 0.8,
    changeFrequency: "monthly",
    lastModified: c.dataDriven ? TAX_DATA_UPDATED : HUB_UPDATED,
  }));

  const statePages: Entry[] = STATES_2026.map((s) => ({
    path: `/salary-after-tax/${s.slug}`,
    priority: 0.7,
    changeFrequency: "monthly",
    lastModified: TAX_DATA_UPDATED,
  }));

  const seen = new Set<string>();
  const entries: Entry[] = [];
  for (const entry of [...CORE_PAGES, ...calculatorPages, ...statePages]) {
    if (seen.has(entry.path)) continue;
    seen.add(entry.path);
    entries.push(entry);
  }

  return entries.map((entry) => ({
    url: absoluteUrl(entry.path),
    lastModified: entry.lastModified,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));
}
