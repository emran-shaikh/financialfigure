import Link from "next/link";
import type { Metadata } from "next";
import FaqSection from "@/components/FaqSection";
import JsonLd from "@/components/JsonLd";
import PageShell from "@/components/PageShell";
import { faqJsonLd } from "@/components/FaqSection";
import { pageMetadata } from "@/lib/metadata";
import { FEDERAL_2026, PAYROLL_2026 } from "@/lib/tax/federal2026";
import { FEDERAL_2027, PAYROLL_2027 } from "@/lib/tax/federal2027";
import { calculatePaycheck } from "@/lib/tax/paycheck";
import { getState } from "@/lib/tax/states2026";

export const metadata: Metadata = pageMetadata({
  title: "2027 Federal Tax Brackets, Standard Deduction & Paycheck Changes",
  description:
    "Official 2027 IRS federal income tax brackets (Rev. Proc. 2026-35), $16,600 / $33,200 standard deduction, $192,300 Social Security wage base, and 2026 vs 2027 take-home pay comparison.",
  path: "/2027-tax-brackets",
});

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd2 = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });

const SALARIES = [40000, 60000, 75000, 100000, 150000, 200000, 250000];
const tx = getState("texas")!;

const comparisonRows = SALARIES.map((gross) => {
  const r26 = calculatePaycheck({
    grossAnnual: gross,
    filing: "single",
    preTaxAnnual: 0,
    periodsPerYear: 26,
    state: tx,
    taxYear: 2026,
  });
  const r27 = calculatePaycheck({
    grossAnnual: gross,
    filing: "single",
    preTaxAnnual: 0,
    periodsPerYear: 26,
    state: tx,
    taxYear: 2027,
  });
  return {
    gross,
    net26: r26.net,
    net27: r27.net,
    diff: r27.net - r26.net,
    fed26: r26.federalIncomeTax,
    fed27: r27.federalIncomeTax,
  };
});

const belowCapDiffs = comparisonRows
  .filter((row) => row.gross <= PAYROLL_2026.socialSecurityWageBase)
  .map((row) => Math.round(row.diff));
const minBelowCapGain = Math.min(...belowCapDiffs);
const maxBelowCapGain = Math.max(...belowCapDiffs);
const row200k = comparisonRows.find((row) => row.gross === 200000)!;
const rounded200kDiff = Math.round(row200k.diff);
const formatted200kDiff =
  rounded200kDiff >= 0 ? `+${usd(rounded200kDiff)}` : `-${usd(Math.abs(rounded200kDiff))}`;
const extraSsTaxMax =
  (PAYROLL_2027.socialSecurityWageBase - PAYROLL_2026.socialSecurityWageBase) *
  PAYROLL_2027.socialSecurityRate;

const faqs = [
  {
    q: "What is the 2027 standard deduction?",
    a: `For tax year 2027 (IRS IR-2026-133 / Revenue Procedure 2026-35), the standard deduction rises to ${usd(FEDERAL_2027.single.standardDeduction)} for single filers (up ${usd(FEDERAL_2027.single.standardDeduction - FEDERAL_2026.single.standardDeduction)} from ${usd(FEDERAL_2026.single.standardDeduction)} in 2026), ${usd(FEDERAL_2027.married.standardDeduction)} for married couples filing jointly (up ${usd(FEDERAL_2027.married.standardDeduction - FEDERAL_2026.married.standardDeduction)} from ${usd(FEDERAL_2026.married.standardDeduction)}), and ${usd(FEDERAL_2027.head.standardDeduction)} for heads of household (up ${usd(FEDERAL_2027.head.standardDeduction - FEDERAL_2026.head.standardDeduction)} from ${usd(FEDERAL_2026.head.standardDeduction)}).`,
  },
  {
    q: "What is the 2027 Social Security wage base limit?",
    a: `The Social Security Administration (SSA) set the 2027 contribution and benefit base at ${usd(PAYROLL_2027.socialSecurityWageBase)}, up from ${usd(PAYROLL_2026.socialSecurityWageBase)} in 2026. The 6.2% employee rate is unchanged, making the maximum employee Social Security tax ${usd2(PAYROLL_2027.socialSecurityWageBase * PAYROLL_2027.socialSecurityRate)} in 2027 (up ${usd2(extraSsTaxMax)} from ${usd2(PAYROLL_2026.socialSecurityWageBase * PAYROLL_2026.socialSecurityRate)} in 2026).`,
  },
  {
    q: "How do 2027 tax brackets change my paycheck?",
    a: `For salaries below the 2026 Social Security wage base (${usd(PAYROLL_2026.socialSecurityWageBase)}), wider 2027 federal brackets and the higher standard deduction increase annual take-home pay across the table below from +${usd(minBelowCapGain)} to +${usd(maxBelowCapGain)} per year. Above ${usd(PAYROLL_2026.socialSecurityWageBase)}, the higher 2027 Social Security wage base (${usd(PAYROLL_2027.socialSecurityWageBase)}, up to ${usd2(extraSsTaxMax)} more Social Security tax) can offset the federal income tax savings or reduce net pay — for example ${formatted200kDiff} at ${usd(row200k.gross)}.`,
  },
  {
    q: "What are the 2027 401(k), IRA, and HSA contribution limits?",
    a: "Under IRS Notice 2026-66 and Revenue Procedure 2026-24, the 2027 401(k) elective deferral limit increases to $25,500 ($8,500 catch-up age 50+, $11,750 super catch-up ages 60–63), the IRA limit remains $7,500 ($1,100 catch-up age 50+), and HSA limits increase to $4,500 (self-only) and $9,000 (family).",
  },
  {
    q: "Are 2027 state income tax brackets included yet?",
    a: "Most states publish inflation-adjusted 2027 brackets late in the year or early in January. Our paycheck calculator already includes published 2027 state payroll rates for California SDI (1.4%), Washington PFML (1.2% × 70.7%) and WA Cares (0.58%), and Massachusetts PFML (0.46% up to $192,300), while state income tax schedules remain on 2026 tables until each state confirms 2027 figures.",
  },
];

function formatBracketRange(lower: number, upper: number | null) {
  if (upper === null) return `Over ${usd(lower)}`;
  return `${usd(lower)} – ${usd(upper)}`;
}

export default function TaxBrackets2027Page() {

  const singleRows = FEDERAL_2027.single.brackets.map((b, i) => ({
    rate: `${Math.round(b.rate * 100)}%`,
    single: formatBracketRange(i === 0 ? 0 : FEDERAL_2027.single.brackets[i - 1].upTo!, b.upTo),
    married: formatBracketRange(i === 0 ? 0 : FEDERAL_2027.married.brackets[i - 1].upTo!, FEDERAL_2027.married.brackets[i].upTo),
    head: formatBracketRange(i === 0 ? 0 : FEDERAL_2027.head.brackets[i - 1].upTo!, FEDERAL_2027.head.brackets[i].upTo),
  }));

  return (
    <PageShell
      title="2027 Federal Tax Brackets, Standard Deduction & Paycheck Guide"
      updated="2026-12-03"
      crumbs={[{ href: "/2027-tax-brackets", label: "2027 Tax Brackets" }]}
      adSlotId="guide-2027-footer"
      intro={
        <p>
          Complete official 2027 US federal income tax brackets, standard deductions, Social
          Security wage base, and retirement limits — plus how the inflation adjustments change
          your 2027 paycheck compared to 2026.
        </p>
      }
    >
      <h2>2027 Standard Deduction (IRS Rev. Proc. 2026-35)</h2>
      <p>
        In IRS news release{" "}
        <a
          href="https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-the-working-families-tax-cuts"
          target="_blank"
          rel="noopener noreferrer"
        >
          IR-2026-133
        </a>{" "}
        and{" "}
        <a
          href="https://www.irs.gov/pub/irs-drop/rp-26-35.pdf"
          target="_blank"
          rel="noopener noreferrer"
        >
          Revenue Procedure 2026-35
        </a>{" "}
        (published November 5, 2026), the IRS raised the standard deduction for tax year 2027:
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm tabular-nums">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-2">Filing status</th>
              <th className="p-2">2026 deduction</th>
              <th className="p-2">2027 deduction</th>
              <th className="p-2">Increase</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-slate-100">
              <td className="p-2">Single / Married Filing Separately</td>
              <td className="p-2">{usd(FEDERAL_2026.single.standardDeduction)}</td>
              <td className="p-2 font-semibold">{usd(FEDERAL_2027.single.standardDeduction)}</td>
              <td className="p-2 text-emerald-700">
                +{usd(FEDERAL_2027.single.standardDeduction - FEDERAL_2026.single.standardDeduction)}
              </td>
            </tr>
            <tr className="border-t border-slate-100">
              <td className="p-2">Married Filing Jointly</td>
              <td className="p-2">{usd(FEDERAL_2026.married.standardDeduction)}</td>
              <td className="p-2 font-semibold">{usd(FEDERAL_2027.married.standardDeduction)}</td>
              <td className="p-2 text-emerald-700">
                +{usd(FEDERAL_2027.married.standardDeduction - FEDERAL_2026.married.standardDeduction)}
              </td>
            </tr>
            <tr className="border-t border-slate-100">
              <td className="p-2">Head of Household</td>
              <td className="p-2">{usd(FEDERAL_2026.head.standardDeduction)}</td>
              <td className="p-2 font-semibold">{usd(FEDERAL_2027.head.standardDeduction)}</td>
              <td className="p-2 text-emerald-700">
                +{usd(FEDERAL_2027.head.standardDeduction - FEDERAL_2026.head.standardDeduction)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>2027 Federal Income Tax Brackets</h2>
      <p>
        Marginal tax rates stay at 10%, 12%, 22%, 24%, 32%, 35%, and 37%, with every taxable income
        threshold indexed upward for inflation:
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm tabular-nums">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-2">Rate</th>
              <th className="p-2">Single</th>
              <th className="p-2">Married Filing Jointly</th>
              <th className="p-2">Head of Household</th>
            </tr>
          </thead>
          <tbody>
            {singleRows.map((row) => (
              <tr key={row.rate} className="border-t border-slate-100">
                <td className="p-2 font-semibold">{row.rate}</td>
                <td className="p-2">{row.single}</td>
                <td className="p-2">{row.married}</td>
                <td className="p-2">{row.head}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>2027 Social Security Wage Base &amp; FICA</h2>
      <p>
        The{" "}
        <a href="https://www.ssa.gov/oact/cola/cbb.html" target="_blank" rel="noopener noreferrer">
          Social Security Administration
        </a>{" "}
        increased the 2027 OASDI taxable maximum (wage base) from{" "}
        <strong>{usd(PAYROLL_2026.socialSecurityWageBase)}</strong> in 2026 to{" "}
        <strong>{usd(PAYROLL_2027.socialSecurityWageBase)}</strong> in 2027 (+
        {usd(PAYROLL_2027.socialSecurityWageBase - PAYROLL_2026.socialSecurityWageBase)}).
      </p>
      <ul>
        <li>
          <strong>Social Security (OASDI):</strong> 6.2% employee rate (max employee tax rises from
          $11,439.00 in 2026 to <strong>$11,922.60</strong> in 2027).
        </li>
        <li>
          <strong>Medicare (HI):</strong> 1.45% on all wages (no cap), plus 0.9% Additional Medicare
          Tax above $200,000 (single/HoH) or $250,000 (married filing jointly).
        </li>
      </ul>

      <h2>2027 401(k), IRA &amp; HSA Limits</h2>
      <p>
        Under IRS{" "}
        <a href="https://www.irs.gov/pub/irs-drop/n-26-66.pdf" target="_blank" rel="noopener noreferrer">
          Notice 2026-66
        </a>{" "}
        and Revenue Procedure 2026-24:
      </p>
      <ul>
        <li>
          <strong>401(k) / 403(b) / 457(b) elective deferral:</strong> $25,500 (up from $24,500 in
          2026)
        </li>
        <li>
          <strong>401(k) catch-up (age 50+):</strong> $8,500 ($34,000 total); ages 60–63 super
          catch-up: $11,750 ($37,250 total)
        </li>
        <li>
          <strong>IRA (Traditional &amp; Roth):</strong> $7,500 ($1,100 catch-up age 50+)
        </li>
        <li>
          <strong>HSA limits:</strong> $4,500 self-only / $9,000 family ($1,000 catch-up age 55+)
        </li>
      </ul>

      <h2>2026 vs 2027 Take-Home Pay Comparison</h2>
      <p>
        The table below compares annual take-home pay for a single filer with no state income tax
        (such as Texas or Florida) and no pre-tax deductions:
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm tabular-nums">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-2">Gross salary</th>
              <th className="p-2">2026 take-home</th>
              <th className="p-2">2027 take-home</th>
              <th className="p-2">Net difference</th>
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map((row) => (
              <tr key={row.gross} className="border-t border-slate-100">
                <td className="p-2">{usd(row.gross)}</td>
                <td className="p-2">{usd(row.net26)}</td>
                <td className="p-2">{usd(row.net27)}</td>
                <td
                  className={`p-2 font-medium ${
                    row.diff >= 0 ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  {row.diff >= 0 ? "+" : ""}
                  {usd(row.diff)}/yr
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Run your own numbers with our{" "}
        <Link href="/salary-after-tax">paycheck calculator by state</Link> (select{" "}
        <strong>2027 (Preview)</strong> in the Tax year dropdown), check{" "}
        <Link href="/salary-after-tax/california">California</Link>,{" "}
        <Link href="/salary-after-tax/texas">Texas</Link>,{" "}
        <Link href="/salary-after-tax/new-york">New York</Link>,{" "}
        <Link href="/salary-after-tax/florida">Florida</Link>, or{" "}
        <Link href="/salary-after-tax/washington">Washington</Link>, or project retirement savings
        with the <Link href="/401k-calculator">401(k) growth calculator</Link>.
      </p>

      <FaqSection faqs={faqs} />
      <JsonLd data={faqJsonLd(faqs)} />
    </PageShell>
  );
}
