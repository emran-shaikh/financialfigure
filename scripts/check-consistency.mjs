/**
 * Sitemap consistency audit script.
 *
 * Reads every URL from sitemap.xml on a target base URL (default: http://127.0.0.1:3005)
 * and checks every page for:
 *   1. Non-200 HTTP status
 *   2. Missing og:image
 *   3. Header "Mortgage" link not pointing to /mortgages
 *   4. Breadcrumb whose level-2 URL equals the page's own URL (on 3+ level pages or level-2 links)
 *   5. British spellings ("amortisation", "amortising", "maths", "modelled")
 *   6. Missing search-intent words in <title>
 *   7. Logo requested with w=3840
 */

const baseUrl = (process.argv[2] || "http://127.0.0.1:3005").replace(/\/$/, "");
const UTILITY_PATHS = new Set(["/", "/about", "/contact", "/privacy-policy", "/terms", "/disclaimer", "/methodology"]);
const INTENT_RE = /(calculator|calculators|guide|study|brackets|take-home|afford|schedule|break-even|payoff|taxes|2026|2027)/i;
const UK_SPELLING_RE = /\b(amortisation|amortising|maths|modelled)\b/i;

function extractTag(html, regex) {
  const m = html.match(regex);
  return m ? m[1] : "";
}

async function run() {
  const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
  if (sitemapRes.status !== 200) {
    console.error(`Failed to fetch ${baseUrl}/sitemap.xml (status ${sitemapRes.status})`);
    process.exit(1);
  }
  const sitemapXml = await sitemapRes.text();
  const locs = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

  console.log(`Checking ${locs.length} URLs from ${baseUrl}/sitemap.xml ...\n`);

  const issues = [];

  for (const loc of locs) {
    const parsed = new URL(loc);
    const path = parsed.pathname || "/";
    const res = await fetch(`${baseUrl}${path}`);
    const pageIssues = [];

    if (res.status !== 200) {
      pageIssues.push(`HTTP ${res.status}`);
      issues.push({ path, problems: pageIssues });
      continue;
    }

    const html = await res.text();

    // 1. og:image check
    const hasOgImage = /<meta[^>]+property=["']og:image["'][^>]+content=["'][^"']+["']/i.test(html);
    if (!hasOgImage) pageIssues.push("Missing og:image");

    // 2. Header "Mortgage" link must point to /mortgages
    const headerMatch = html.match(/<header[\s\S]*?<\/header>/i);
    if (headerMatch) {
      const mortgageLinkMatch = headerMatch[0].match(/<a[^>]+href=["']([^"']+)["'][^>]*>\s*Mortgage\s*<\/a>/i);
      if (!mortgageLinkMatch || mortgageLinkMatch[1] !== "/mortgages") {
        pageIssues.push(`Header Mortgage link is "${mortgageLinkMatch?.[1] ?? "missing"}"`);
      }
    }

    // 3. Breadcrumb level-2 URL check
    const navMatch = html.match(/<nav[^>]+aria-label=["']Breadcrumb["'][\s\S]*?<\/nav>/i);
    if (navMatch) {
      const listItems = [...navMatch[0].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => m[1]);
      if (listItems.length >= 2) {
        const level2Href = extractTag(listItems[1], /<a[^>]+href=["']([^"']+)["']/i);
        if (level2Href && level2Href === path) {
          pageIssues.push(`Level-2 breadcrumb links to self (${level2Href})`);
        }
      }
      if (listItems.length >= 3) {
        const level2Href = extractTag(listItems[1], /<a[^>]+href=["']([^"']+)["']/i);
        if (!level2Href || level2Href === path) {
          pageIssues.push(`Level-2 breadcrumb invalid (${level2Href || "none"})`);
        }
      }
    }

    const ldScripts = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    for (const [, jsonText] of ldScripts) {
      try {
        const data = JSON.parse(jsonText);
        const nodes = Array.isArray(data["@graph"]) ? data["@graph"] : [data];
        for (const node of nodes) {
          if (node["@type"] === "BreadcrumbList" && Array.isArray(node.itemListElement)) {
            if (node.itemListElement.length >= 3) {
              const level2Url = node.itemListElement[1]?.item;
              if (level2Url === loc) {
                pageIssues.push(`BreadcrumbList level-2 equals self (${level2Url})`);
              }
            }
          }
        }
      } catch {
        pageIssues.push("Invalid JSON-LD");
      }
    }

    // 4. British spellings check (visible HTML body text outside scripts)
    const bodyWithoutScripts = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ");
    const ukMatch = bodyWithoutScripts.match(UK_SPELLING_RE);
    if (ukMatch) {
      pageIssues.push(`British spelling found: "${ukMatch[0]}"`);
    }

    // 5. Title intent words check
    const title = extractTag(html, /<title>([^<]*)<\/title>/i);
    if (!UTILITY_PATHS.has(path) && !INTENT_RE.test(title)) {
      pageIssues.push(`Title lacks intent words: "${title}"`);
    }

    // 6. Logo w=3840 check
    if (/logo[^"']*w=3840/i.test(html)) {
      pageIssues.push("Logo requests w=3840");
    }

    if (pageIssues.length > 0) {
      issues.push({ path, problems: pageIssues });
    }
  }

  if (issues.length === 0) {
    console.log("| Page | Issues |\n| --- | --- |\n*(Empty — 0 issues across all " + locs.length + " URLs)*");
    return;
  }

  console.log("| Page | Issues |");
  console.log("| --- | --- |");
  for (const item of issues) {
    console.log(`| ${item.path} | ${item.problems.join("; ")} |`);
  }
  process.exit(1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
