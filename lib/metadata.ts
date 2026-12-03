import type { Metadata } from "next";
import { getCalculator } from "./calculators";
import { absoluteUrl, SITE } from "./site";

const SOCIAL_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: `${SITE.name}`,
};

/**
 * Consistent metadata for calculator pages: unique title + description,
 * canonical URL, Open Graph and Twitter cards.
 */
export function calculatorMetadata(slug: string): Metadata {
  const meta = getCalculator(slug);
  if (!meta) throw new Error(`Unknown calculator slug: ${slug}`);
  const url = absoluteUrl(`/${meta.slug}`);
  const pageTitle = meta.seoTitle ?? meta.title;

  return {
    title: pageTitle,
    description: meta.description,
    alternates: { canonical: `/${meta.slug}` },
    openGraph: {
      type: "website",
      url,
      siteName: SITE.name,
      locale: SITE.locale,
      title: `${pageTitle} | ${SITE.name}`,
      description: meta.description,
      images: [SOCIAL_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${pageTitle} | ${SITE.name}`,
      description: meta.description,
      images: [SOCIAL_IMAGE.url],
    },
  };
}

/** Metadata for any non-calculator page. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url,
      siteName: SITE.name,
      locale: SITE.locale,
      title: `${title} | ${SITE.name}`,
      description,
      images: [SOCIAL_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE.name}`,
      description,
      images: [SOCIAL_IMAGE.url],
    },
  };
}
