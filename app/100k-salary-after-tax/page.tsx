import Link from "next/link";
import type { Metadata } from "next";
import FaqSection, { faqJsonLd } from "@/components/FaqSection";
import JsonLd from "@/components/JsonLd";
import PageShell from "@/components/PageShell";
import { pageMetadata } from "@/lib/metadata";
import { SITE } from "@/lib/site";
import { calculatePaycheck } from "@/lib/tax/paycheck";
import { STATES_2026 } from "@/lib/tax/states2026";

export const metadata: Metadata = pageMetadata({
  title: "$100,000 After Taxes by State (2026 & 2027 50-State Study)",
  description:
    "How much is $100,000 after taxes in every US state? Compare 2026 and 2027 take-home pay, monthly net, biweekly paycheck, and effective tax rate across all 50 states + DC.",
  path: "/100k-salary-after-tax",
});

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const faqs = [
  {
    q: "How much is $100,000 a year after taxes on average in the US?",
    a: "Depending on the state, a single filer earning $100,000 takes home between $71,528 (California) and $79,235 (no-income-tax states like Texas or Florida) in 2026, with most states landing between $74,000 and $76,800 per year ($6,167 to $6,400 per month).",
  },
  {
    q: "Which states let you keep the most of a $100,000 salary?",
    a: "Eight zero-income-tax states (Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, and Wyoming) tie for the highest take-home pay at $79,235 in 2026 ($79,461 in 2027), followed by North Dakota ($78,243) and Washington ($77,848).",
  },
  {
    q: "Which states take the most taxes out of a $100,000 salary?",
    a: "Among state-level taxes only, Oregon ($70,735 net due to 8.75%–9.9% brackets and Paid Leave Oregon) and California ($71,528 net including 1.3% CA SDI) have the lowest take-home pay on $100,000 for single filers in 2026, followed closely by Hawaii, Maine, and Minnesota.",
  },
  {
    q: "How much does 2027 federal tax inflation indexing save on $100,000?",
    a: "Because the 2027 standard deduction increases from $16,100 to $16,600 and federal brackets widen (Rev. Proc. 2026-35), a single filer earning $100,000 keeps about $226 more per year in federal take-home pay in 2027 compared to 2026.",
  },
];

export default function HundredKAfterTaxPage() {
  const ranked = STATES_2026.map((st) => {
    const r26 = calculatePaycheck({
      grossAnnual: 100000,
      filing: "single",
      preTaxAnnual: 0,
      periodsPerYear: 26,
      state: st,
      taxYear: 2026,
    });
    const r27 = calculatePaycheck({
      grossAnnual: 100000,
      filing: "single",
      preTaxAnnual: 0,
      periodsPerYear: 26,
      state: st,
      taxYear: 2027,
    });
    return { st, r26, r27 };
  }).sort((a, b) => b.r26.net - a.r26.net);

  const highest = ranked[0];
  const lowest = ranked[ranked.length - 1];
  const spread = Math.round(highest.r26.net - lowest.r26.net);

  return (
    <PageShell
      title="$100,000 After Taxes by State (2026 & 2027)"
      updated="2026-12-03"
      crumbs={[
        { href: "/salary-after-tax", label: "Paycheck by state" },
        { href: "/100k-salary-after-tax", label: "$100k after taxes" },
      ]}
      adSlotId="guide-100k-study"
      intro={
        <p>
          Where you live changes a $100,000 paycheck by up to <strong>{usd(spread)} per year</strong>.
          This 51-jurisdiction analysis ranks every US state and Washington DC from highest to lowest
          2026 take-home pay, alongside projected 2027 IRS/SSA figures.
        </p>
      }
    >
      <h2>Key findings</h2>
      <ul>
        <li>
          <strong>Highest take-home pay:</strong>{" "}
          <Link href={`/salary-after-tax/${highest.st.slug}`}>{highest.st.name}</Link> (and 7 other
          no-tax states) at <strong>{usd(highest.r26.net)}/yr</strong> (
          {usd(highest.r26.perPeriodNet)} biweekly).
        </li>
        <li>
          <strong>Lowest state-only take-home pay:</strong>{" "}
          <Link href={`/salary-after-tax/${lowest.st.slug}`}>{lowest.st.name}</Link> at{" "}
          <strong>{usd(lowest.r26.net)}/yr</strong> ({usd(lowest.r26.perPeriodNet)} biweekly) before
          any city/local taxes.
        </li>
        <li>
          <strong>Federal baseline (same in all states):</strong> $13,115 federal income tax +
          $6,200 Social Security + $1,450 Medicare = <strong>$20,765</strong> in 2026 ($20,540 in
          2027).
        </li>
      </ul>

      <h2>All 50 states + DC ranked by 2026 take-home pay on $100,000</h2>
      <p>
        Single filer, standard deduction, biweekly pay (26 paychecks/yr), no pre-tax 401(k)/HSA
        contributions. Click any state to run your exact salary and filing status:
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm tabular-nums">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-2">Rank</th>
              <th className="p-2">State</th>
              <th className="p-2">2026 Net/yr</th>
              <th className="p-2">Monthly</th>
              <th className="p-2">Biweekly</th>
              <th className="p-2">State Tax + Payroll</th>
              <th className="p-2">Eff. Rate</th>
              <th className="p-2">2027 Net/yr</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map(({ st, r26, r27 }, idx) => (
              <tr key={st.slug} className="border-t border-slate-100">
                <td className="p-2 text-slate-500">{idx + 1}</td>
                <td className="p-2 font-medium">
                  <Link href={`/salary-after-tax/${st.slug}`}>{st.name}</Link>
                </td>
                <td className="p-2 font-semibold">{usd(r26.net)}</td>
                <td className="p-2">{usd(r26.net / 12)}</td>
                <td className="p-2">{usd(r26.perPeriodNet)}</td>
                <td className="p-2">{usd(r26.stateIncomeTax + r26.statePayroll)}</td>
                <td className="p-2">{(r26.effectiveTotalRate * 100).toFixed(1)}%</td>
                <td className="p-2">{usd(r27.net)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Methodology &amp; citing this study</h2>
      <p>
        Calculations apply IRS Rev. Proc. 2025-32 (2026) and Rev. Proc. 2026-35 (2027), SSA FICA
        caps ($184,500 / $192,300), Tax Foundation 2026 state rate tables, California 2026 FTB
        brackets/deductions, and verified employee state payroll programs (CA SDI, WA Cares/PFML,
        MA/CO/CT/DE/ME/MN/OR PFML, NJ TDI/FLI, NY PFL, RI TDI). Local municipal income taxes (such
        as NYC or Philadelphia) are excluded. See full citations on our{" "}
        <Link href="/methodology">methodology page</Link>.
      </p>
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
        <strong>Cite or reference this data:</strong> Journalists and writers may cite this table
        with attribution to{" "}
        <code>
          {SITE.name} (https://www.financialfigure.com/100k-salary-after-tax)
        </code>
        .
      </div>

      <FaqSection faqs={faqs} />
      <JsonLd data={faqJsonLd(faqs)} />
    </PageShell>
  );
}
