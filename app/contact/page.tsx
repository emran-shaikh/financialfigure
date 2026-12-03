import Link from "next/link";
import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import PageShell from "@/components/PageShell";
import { pageMetadata } from "@/lib/metadata";
import { SITE } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact Financial Figure with calculator feedback, data corrections, questions or suggestions. Send a message using our contact form or email us directly.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <PageShell
      title="Contact us"
      crumbs={[{ href: "/contact", label: "Contact" }]}
      intro={
        <p>
          Found a number that looks wrong, or a calculator you would like us to build? Send us a
          message with the form below or email{" "}
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a> directly. We read every message.
        </p>
      }
    >
      <ContactForm />

      <h2>Direct email</h2>
      <p>
        You can reach us directly at{" "}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a> for calculator feedback, editorial
        corrections, or advertising inquiries.
      </p>

      <h2>Reporting a data error</h2>
      <p>
        If a tax bracket, rate or threshold looks incorrect, please include the page URL and, if you
        have it, a link to the official source that contradicts it. Tax data is reviewed against the
        IRS, the Social Security Administration and state revenue departments, and every data file
        records the date it was last checked.
      </p>

      <h2>Privacy requests</h2>
      <p>
        For questions about what the site collects — and how to opt out of personalized advertising —
        see the <Link href="/privacy-policy">privacy policy</Link>.
      </p>
    </PageShell>
  );
}
