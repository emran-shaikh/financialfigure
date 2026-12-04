import Link from "next/link";
import type { Metadata } from "next";
import FaqSection, { faqJsonLd } from "@/components/FaqSection";
import JsonLd from "@/components/JsonLd";
import PageShell from "@/components/PageShell";
import { pageMetadata } from "@/lib/metadata";
import { calculatePaycheck } from "@/lib/tax/paycheck";
import { STATES_2026, getState } from "@/lib/tax/states2026";

export const metadata: Metadata = pageMetadata({
  title: "9 States With No Income Tax (2026 & 2027 Paycheck Comparison)",
  description:
    "Compare take-home pay across all 9 US states with no state income tax (AK, FL, NV, NH, SD, TN, TX, WA, WY) at $75k, $100k, and $150k — including Washington payroll rules.",
  path: "/states-with-no-income-tax",
});

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const faqs = [
  {
    q: "Which 9 US states have no state income tax on wages?",
    a: "Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington, and Wyoming impose zero state individual income tax on W-2 wages and salaries.",
  },
  {
    q: "Does New Hampshire still tax investment income?",
    a: "No. New Hampshire repealed its 5% Interest and Dividends Tax effective January 1, 2025, making it a true zero-income-tax state for both wages and investment income in 2026 and 2027.",
  },
  {
    q: "Does Washington really have zero paycheck taxes?",
    a: "Washington has no state income tax on wages, but W-2 workers still pay two state payroll deductions: WA Cares (0.58% uncapped) and Washington Paid Family & Medical Leave (~0.807% employee share in 2026 up to $184,500; ~0.848% in 2027 up to $192,300). Washington also has a capital gains excise tax on certain long-term gains: 7% on the first $1 million of taxable gains and 9.9% above that (from tax year 2025), after a standard deduction.",
  },
  {
    q: "How much more do you keep in a no-income-tax state on a $100,000 salary?",
    a: "Compared with California ($71,528 take-home) or New York ($74,383 take-home before NYC local tax), a single filer earning $100,000 in Texas or Florida keeps $79,235/yr in 2026 — roughly $4,850 to $7,700 more per year in net pay.",
  },
  {
    q: "Are there any downsides to moving to a state with no income tax?",
    a: "States without wage income taxes often rely more heavily on property taxes (such as Texas and New Hampshire), sales taxes (such as Tennessee and Washington), or tourism/severance taxes (such as Nevada, Alaska, and Wyoming). Always compare total cost of living alongside paycheck savings.",
  },
];

export default function StatesWithNoIncomeTaxPage() {
  const noTaxStates = STATES_2026.filter((s) => s.none);
  const ca = getState("california")!;
  const ny = getState("new-york")!;

  const rows = noTaxStates.map((st) => {
    const r75 = calculatePaycheck({ grossAnnual: 75000, filing: "single", preTaxAnnual: 0, periodsPerYear: 26, state: st });
    const r100 = calculatePaycheck({ grossAnnual: 100000, filing: "single", preTaxAnnual: 0, periodsPerYear: 26, state: st });
    const r150 = calculatePaycheck({ grossAnnual: 150000, filing: "single", preTaxAnnual: 0, periodsPerYear: 26, state: st });
    const r100_27 = calculatePaycheck({ grossAnnual: 100000, filing: "single", preTaxAnnual: 0, periodsPerYear: 26, state: st, taxYear: 2027 });
    return { st, r75, r100, r150, r100_27 };
  });

  const ca100 = calculatePaycheck({ grossAnnual: 100000, filing: "single", preTaxAnnual: 0, periodsPerYear: 26, state: ca });
  const ny100 = calculatePaycheck({ grossAnnual: 100000, filing: "single", preTaxAnnual: 0, periodsPerYear: 26, state: ny });

  return (
    <PageShell
      title="9 States With No Income Tax (2026 & 2027)"
      updated="2026-12-03"
      crumbs={[
        { href: "/salary-after-tax", label: "Paycheck by state" },
        { href: "/states-with-no-income-tax", label: "No-income-tax states" },
      ]}
      adSlotId="guide-no-tax-states"
      intro={
        <p>
          Nine US states charge <strong>0% state income tax on wages</strong>. Below is the complete
          2026 and 2027 take-home pay breakdown across all nine states — including Washington&apos;s
          mandatory payroll deductions — compared against California and New York.
        </p>
      }
    >
      <h2>All 9 no-income-tax states side by side (2026)</h2>
      <p>
        Values below show annual take-home pay for a single filer using the 2026 federal standard
        deduction ($16,100) and FICA taxes (6.2% Social Security + 1.45% Medicare) with no pre-tax
        contributions:
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm tabular-nums">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-2">State</th>
              <th className="p-2">$75k net/yr</th>
              <th className="p-2">$100k net/yr</th>
              <th className="p-2">$150k net/yr</th>
              <th className="p-2">2027 $100k net</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ st, r75, r100, r150, r100_27 }) => (
              <tr key={st.slug} className="border-t border-slate-100">
                <td className="p-2 font-medium">
                  <Link href={`/salary-after-tax/${st.slug}`}>{st.name}</Link>
                </td>
                <td className="p-2">{usd(r75.net)}</td>
                <td className="p-2">{usd(r100.net)}</td>
                <td className="p-2">{usd(r150.net)}</td>
                <td className="p-2">{usd(r100_27.net)}</td>
              </tr>
            ))}
            <tr className="border-t-2 border-slate-200 bg-slate-50 text-slate-600">
              <td className="p-2 font-medium">
                <Link href="/salary-after-tax/new-york">New York (benchmark)</Link>
              </td>
              <td className="p-2">—</td>
              <td className="p-2">{usd(ny100.net)}</td>
              <td className="p-2">—</td>
              <td className="p-2">—</td>
            </tr>
            <tr className="border-t border-slate-100 bg-slate-50 text-slate-600">
              <td className="p-2 font-medium">
                <Link href="/salary-after-tax/california">California (benchmark)</Link>
              </td>
              <td className="p-2">—</td>
              <td className="p-2">{usd(ca100.net)}</td>
              <td className="p-2">—</td>
              <td className="p-2">—</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Why Washington differs from the other 8 states</h2>
      <p>
        Eight of the nine states (Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee,
        Texas, and Wyoming) impose zero state wage income tax and zero state-level employee payroll
        deductions, leaving a single filer on $100,000 with <strong>$79,235</strong> in 2026 (and{" "}
        <strong>$79,461</strong> in 2027).
      </p>
      <p>
        <Link href="/salary-after-tax/washington">Washington</Link> also levies zero wage income tax,
        but deducts two mandatory employee payroll contributions: <strong>WA Cares (0.58%)</strong>{" "}
        and <strong>WA Paid Family &amp; Medical Leave (~0.807% in 2026)</strong>, totaling $1,387 on
        a $100,000 salary ($77,848 net). Washington also has a capital gains excise tax on certain
        long-term gains: 7% on the first $1 million of taxable gains and 9.9% above that (from tax
        year 2025), after a standard deduction (source:{" "}
        <a
          href="https://dor.wa.gov/taxes-rates/other-taxes/capital-gains-tax"
          target="_blank"
          rel="noopener noreferrer"
        >
          Washington Department of Revenue
        </a>
        ).
      </p>

      <h2>Quick links to every no-tax paycheck calculator</h2>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {noTaxStates.map((st) => (
          <li key={st.slug}>
            <Link href={`/salary-after-tax/${st.slug}`}>{st.name} paycheck calculator</Link>
          </li>
        ))}
      </ul>

      <p>
        Want to see all 50 states and Washington DC ranked side by side? View our{" "}
        <Link href="/100k-salary-after-tax">$100,000 salary after taxes by state study</Link>, run a
        custom salary in the{" "}
        <Link href="/salary-after-tax">paycheck calculator by state</Link>, or check{" "}
        <Link href="/2027-tax-brackets">2027 IRS tax brackets</Link>.
      </p>

      <FaqSection faqs={faqs} />
      <JsonLd data={faqJsonLd(faqs)} />
    </PageShell>
  );
}
