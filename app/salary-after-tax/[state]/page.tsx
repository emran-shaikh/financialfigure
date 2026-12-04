import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqSection from "@/components/FaqSection";
import JsonLd from "@/components/JsonLd";
import PaycheckCalculator from "@/components/PaycheckCalculator";
import QuickCalculator from "@/components/QuickCalculator";
import { pageMetadata } from "@/lib/metadata";
import { calculatorSchema } from "@/lib/structuredData";
import { getComparisonStates } from "@/lib/tax/comparisons";
import { calculatePaycheck } from "@/lib/tax/paycheck";
import { STATES_2026, getState, type StateDef } from "@/lib/tax/states2026";

export const dynamicParams = false;
export const generateStaticParams = () => STATES_2026.map((s) => ({ state: s.slug }));

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const SALARIES = [40000, 60000, 80000, 100000, 150000, 200000];

function buildDescription(st: StateDef): string {
  const sample = calculatePaycheck({
    grossAnnual: 75000,
    filing: "single",
    preTaxAnnual: 0,
    periodsPerYear: 26,
    state: st,
  });
  return `Estimate 2026 ${st.name} take-home pay: a $75,000 single filer nets ${usd(sample.net)}/yr (${usd(sample.perPeriodNet)} biweekly) after federal, FICA & ${st.none ? "payroll" : "state"} taxes.`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ state: string }>;
}): Promise<Metadata> {
  const st = getState((await params).state)!;
  return pageMetadata({
    title: `${st.name} Paycheck Calculator 2026: Take-Home Pay After Taxes`,
    description: buildDescription(st),
    path: `/salary-after-tax/${st.slug}`,
  });
}

function describe(st: StateDef): string {
  if (st.none) {
    const payrollDesc = st.payroll?.length
      ? ` and state payroll deductions (${st.payroll.map((p) => p.label).join(", ")})`
      : "";
    return `${st.name} does not tax wages at the state level, so your take-home pay is reduced only by federal income tax, FICA payroll taxes${payrollDesc}.`;
  }
  const top = Math.max(...st.single!.map((b) => b[1]));
  const kind =
    st.single!.length === 1
      ? `a flat rate of ${top}%`
      : `graduated rates from ${st.single![0][1]}% up to ${top}%`;
  return `${st.name} taxes wages at ${kind}. This calculator applies the 2026 state schedule after your standard deduction or exemption, plus federal income tax, FICA, and any 2027 federal preview.`;
}

export default async function Page({ params }: { params: Promise<{ state: string }> }) {
  const st = getState((await params).state)!;
  const comparisons = getComparisonStates(st.slug);
  const rows = SALARIES.map((g) => ({
    g,
    r: calculatePaycheck({
      grossAnnual: g,
      filing: "single",
      preTaxAnnual: 0,
      periodsPerYear: 26,
      state: st,
    }),
  }));

  const sample75 = calculatePaycheck({
    grossAnnual: 75000,
    filing: "single",
    preTaxAnnual: 0,
    periodsPerYear: 26,
    state: st,
  });
  const sample100 = rows.find((x) => x.g === 100000)!.r;
  const sample75_2027 = calculatePaycheck({
    grossAnnual: 75000,
    filing: "single",
    preTaxAnnual: 0,
    periodsPerYear: 26,
    state: st,
    taxYear: 2027,
  });

  const singleDeduction = st.deduction?.single ?? 0;
  const marriedDeduction = st.deduction?.married ?? 0;
  const topRate = st.none ? 0 : Math.max(...st.single!.map((b) => b[1]));

  const localTaxAnswer = st.note
    ? `${st.note} Municipal or county income taxes are not automatically deducted in the calculator unless explicitly listed as a state payroll item.`
    : `This estimate includes federal income tax, FICA, and ${st.name} state-level taxes. Most municipalities in ${st.name} do not levy separate local wage taxes, though you should confirm if your city or school district has a local assessment.`;

  const faqs = [
    {
      q: `How much tax do I pay on a $75,000 salary in ${st.name}?`,
      a: `A single filer earning $75,000 in ${st.name} takes home about ${usd(sample75.net)} per year (${usd(sample75.perPeriodNet)} every two weeks) in 2026 after ${usd(sample75.federalIncomeTax)} federal income tax, ${usd(sample75.socialSecurity + sample75.medicare)} FICA, and ${usd(sample75.stateIncomeTax + sample75.statePayroll)} in ${st.name} taxes — an effective total tax rate of ${(sample75.effectiveTotalRate * 100).toFixed(1)}%.`,
    },
    {
      q: `What is the take-home pay for $100,000 in ${st.name}?`,
      a: `At $100,000 gross annual pay with no pre-tax 401(k) or HSA deductions, a single filer in ${st.name} nets roughly ${usd(sample100.net)} per year (${usd(sample100.net / 12)} per month) in 2026.`,
    },
    {
      q: `Does ${st.name} have state income tax or employee payroll deductions?`,
      a: st.none
        ? `${st.name} imposes zero state income tax on wages.${st.payroll?.length ? ` However, employees pay ${st.payroll.map((p) => `${p.label} (${p.ratePercent}%)`).join(" and ")}.` : ""}${st.slug === "washington" ? " Washington also has a capital gains excise tax on certain long-term gains: 7% on the first $1 million of taxable gains and 9.9% above that (from tax year 2025), after a standard deduction." : ""}`
        : `${st.name} taxes wage income at ${st.single!.length === 1 ? `a flat ${topRate}% rate` : `graduated rates up to ${topRate}%`}${singleDeduction > 0 ? ` after a ${usd(singleDeduction)} single deduction/exemption (${usd(marriedDeduction)} married filing jointly)` : ""}.${st.payroll?.length ? ` Employees also contribute to ${st.payroll.map((p) => `${p.label} (${p.ratePercent}%)`).join(" and ")}.` : ""}`,
    },
    {
      q: "Does this include local or city income taxes?",
      a: localTaxAnswer,
    },
    {
      q: `How will 2027 IRS tax changes affect my ${st.name} paycheck?`,
      a: `In 2027, the federal standard deduction rises to $16,600 (single) and $33,200 (married), federal brackets widen for inflation, and the Social Security wage base increases to $192,300. On a $75,000 salary in ${st.name}, a single filer's projected 2027 take-home pay is ${usd(sample75_2027.net)}/yr before any 2027 state bracket updates.`,
    },
  ];

  const crumbs = [
    { href: "/salary-after-tax", label: "Paycheck by state" },
    { href: `/salary-after-tax/${st.slug}`, label: st.name },
  ];

  const pageSchema = calculatorSchema({
    path: `/salary-after-tax/${st.slug}`,
    name: `${st.name} Paycheck Calculator 2026`,
    description: buildDescription(st),
    crumbs: [
      { path: "/", name: "Home" },
      { path: "/salary-after-tax", name: "Paycheck by state" },
      { path: `/salary-after-tax/${st.slug}`, name: st.name },
    ],
    faqs,
  });

  const diff2027 = Math.round(sample75_2027.net - sample75.net);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 text-slate-900 xl:pr-72">
      <Breadcrumbs crumbs={crumbs} />

      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        {st.name} paycheck calculator (2026)
      </h1>
      <p className="mt-2 text-xs text-slate-500">
        Data reviewed <time dateTime="2026-12-03">2026-12-03</time> ·{" "}
        <Link href="/methodology" className="text-teal-800 underline underline-offset-2">
          Sources &amp; formulas
        </Link>{" "}
        ·{" "}
        <Link href="/2027-tax-brackets" className="text-teal-800 underline underline-offset-2">
          2027 IRS changes
        </Link>
      </p>

      <p className="mt-3 max-w-prose text-slate-600">{describe(st)}</p>

      <div className="mt-8">
        <PaycheckCalculator initialState={st.slug} />
      </div>

      {/* Ad slot directly after the results; reserved height keeps CLS at zero. */}
      <AdSlot slotId="state-after-results" minHeight={280} />

      <section className="max-w-prose">
        <h2 className="text-xl font-semibold">Take-home pay in {st.name} by salary</h2>
        <p className="mt-1 text-sm text-slate-600">
          Single filer, 2026 tax year, standard deduction, no pre-tax 401(k)/HSA deductions.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="bg-slate-100">
              <tr>
                <th className="p-2">Salary</th>
                <th className="p-2">Take-home / year</th>
                <th className="p-2">Per paycheck (biweekly)</th>
                <th className="p-2">Total tax rate</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ g, r }) => (
                <tr key={g} className="border-t border-slate-100">
                  <td className="p-2">{usd(g)}</td>
                  <td className="p-2">{usd(r.net)}</td>
                  <td className="p-2">{usd(r.perPeriodNet)}</td>
                  <td className="p-2">{(r.effectiveTotalRate * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* State-specific tax context (E-E-A-T + unique non-templated substance) */}
      <section className="mt-10 max-w-prose space-y-4 text-slate-700">
        <h2 className="text-xl font-semibold text-slate-900">
          How {st.name} taxes your paycheck in 2026
        </h2>
        <p>
          {st.none ? (
            <>
              Because <strong>{st.name} levies no state individual income tax on wages</strong>,
              most of the difference between your gross pay and your paycheck comes from federal
              income tax (10% to 37% marginal brackets after the $16,100 single or $32,200 married
              standard deduction) and federal FICA payroll taxes (6.2% Social Security up to
              $184,500 and 1.45% Medicare, plus 0.9% Additional Medicare Tax above $200,000 single
              or $250,000 married).
            </>
          ) : (
            <>
              On top of federal income tax and FICA, {st.name} applies{" "}
              {st.single!.length === 1 ? (
                <>a flat {topRate}% state income tax</>
              ) : (
                <>
                  a {st.single!.length}-bracket progressive income tax starting at{" "}
                  {st.single![0][1]}% and reaching {topRate}%
                </>
              )}
              {singleDeduction > 0 ? (
                <>
                  {" "}
                  after a {usd(singleDeduction)} single deduction/exemption ({usd(marriedDeduction)}{" "}
                  married filing jointly)
                </>
              ) : (
                <> with no standard deduction modeled</>
              )}
              . On a $75,000 single salary, state income tax comes to{" "}
              <strong>{usd(sample75.stateIncomeTax)}</strong> per year.
            </>
          )}
        </p>

        {st.payroll && st.payroll.length > 0 && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
            <h3 className="font-semibold text-slate-900">
              {st.name} employee payroll deductions
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {st.payroll.map((p) => (
                <li key={p.label}>
                  <strong>{p.label}:</strong> {p.ratePercent}%
                  {p.cap ? ` up to ${usd(p.cap)} in wages` : " on all gross wages (uncapped)"}
                  {p.sourceUrl && (
                    <>
                      {" "}
                      (
                      <a
                        href={p.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-teal-800 underline underline-offset-2"
                      >
                        official agency source
                      </a>
                      )
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {st.slug === "washington" && (
          <p>
            Washington also has a capital gains excise tax on certain long-term gains: 7% on the
            first $1 million of taxable gains and 9.9% above that (from tax year 2025), after a
            standard deduction (see the{" "}
            <a
              href="https://dor.wa.gov/taxes-rates/other-taxes/capital-gains-tax"
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-800 underline underline-offset-2"
            >
              Washington Department of Revenue capital gains tax guide
            </a>
            ). This excise tax does not apply to W-2 wages and is excluded from take-home paycheck
            calculations.
          </p>
        )}

        <p>
          <strong>2027 federal preview:</strong> Under IRS Revenue Procedure 2026-35 and the SSA
          2027 wage base ($192,300), a single filer earning $75,000 in {st.name} is projected to{" "}
          {diff2027 >= 0 ? `keep ${usd(diff2027)} more` : `net ${usd(Math.abs(diff2027))} less`}{" "}
          in 2027 ({usd(sample75_2027.net)}/yr). Switch the <em>Tax year</em> selector above to{" "}
          <strong>2027 (Preview)</strong> or see the full{" "}
          <Link href="/2027-tax-brackets" className="text-teal-800 underline underline-offset-2">
            2027 tax brackets &amp; paycheck guide
          </Link>
          .
        </p>

        <h3 className="pt-2 font-semibold text-slate-900">What this calculator leaves out</h3>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>
            Federal and state tax credits (Child Tax Credit, EITC, dependent care credits) and
            itemized deductions.
          </li>
          <li>
            City, county, or school-district local income taxes (check your local tax authority if
            you live or work in a taxing municipality).
          </li>
          <li>
            Employer-sponsored medical/dental/vision premiums (enter 401(k) and HSA deferrals in
            the pre-tax field above).
          </li>
          <li>
            Form W-4 extra withholding, multiple-job adjustments, and supplemental bonus rates (use
            our{" "}
            <Link
              href="/bonus-tax-calculator"
              className="text-teal-800 underline underline-offset-2"
            >
              bonus tax calculator
            </Link>{" "}
            for bonuses).
          </li>
        </ul>
      </section>

      {/* Relocation & Neighboring State Comparisons */}
      {comparisons.length > 0 && (
        <section className="mt-12 max-w-prose">
          <h2 className="text-xl font-semibold">
            Comparing states? Take-home pay on a $100k salary
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            See how after-tax earnings in {st.name} compare with popular relocation destinations and
            nearby states (single filer, 2026, no pre-tax deductions).
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {comparisons.map((comp) => {
              const isHigher = comp.netDiffAnnual > 0;
              const isSame = comp.netDiffAnnual === 0;
              return (
                <Link
                  key={comp.state.slug}
                  href={`/salary-after-tax/${comp.state.slug}`}
                  className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 transition-all hover:border-teal-700 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-teal-900">{comp.state.name}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                      {comp.taxSummary}
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between text-sm">
                    <span className="text-slate-500">Take-home:</span>
                    <span className="font-semibold text-slate-900">{usd(comp.benchmarkNet)}</span>
                  </div>
                  <div className="mt-1 flex items-baseline justify-between text-xs">
                    <span className="text-slate-500">Difference:</span>
                    <span
                      className={`font-medium ${
                        isHigher
                          ? "text-emerald-700"
                          : isSame
                            ? "text-slate-600"
                            : "text-amber-700"
                      }`}
                    >
                      {isSame
                        ? "Same take-home"
                        : `${isHigher ? "+" : ""}${usd(comp.netDiffAnnual)}/yr (${isHigher ? "+" : ""}${usd(comp.netDiffMonthly)}/mo)`}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <FaqSection faqs={faqs} heading={`Common questions about ${st.name} paychecks`} />

      <nav className="mt-12 max-w-prose" aria-label="Related paycheck and tax tools">
        <h2 className="text-xl font-semibold">Related paycheck &amp; tax calculators</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link
            href="/hourly-to-salary-calculator"
            className="rounded-lg border border-slate-200 bg-white p-4 hover:border-teal-700 hover:shadow-sm"
          >
            <span className="font-medium text-teal-900">Hourly to salary calculator</span>
            <span className="mt-1 block text-sm text-slate-600">
              Convert an hourly wage into annual pay before entering it here.
            </span>
          </Link>
          <Link
            href="/bonus-tax-calculator"
            className="rounded-lg border border-slate-200 bg-white p-4 hover:border-teal-700 hover:shadow-sm"
          >
            <span className="font-medium text-teal-900">Bonus tax calculator</span>
            <span className="mt-1 block text-sm text-slate-600">
              Compare 22% flat supplemental withholding against the aggregate method.
            </span>
          </Link>
          <Link
            href="/self-employment-tax-calculator"
            className="rounded-lg border border-slate-200 bg-white p-4 hover:border-teal-700 hover:shadow-sm"
          >
            <span className="font-medium text-teal-900">Self-employment tax calculator</span>
            <span className="mt-1 block text-sm text-slate-600">
              Estimate 15.3% SECA tax and quarterly payments for 1099 contractors.
            </span>
          </Link>
          <Link
            href="/401k-calculator"
            className="rounded-lg border border-slate-200 bg-white p-4 hover:border-teal-700 hover:shadow-sm"
          >
            <span className="font-medium text-teal-900">401(k) growth calculator</span>
            <span className="mt-1 block text-sm text-slate-600">
              See how pre-tax 401(k) contributions reduce taxable income and compound.
            </span>
          </Link>
        </div>
      </nav>

      <nav className="mt-12" aria-label="Other states">
        <h2 className="text-xl font-semibold">Paycheck calculators for other states</h2>
        <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3 md:grid-cols-4">
          {STATES_2026.filter((s) => s.slug !== st.slug).map((s) => (
            <li key={s.slug}>
              <Link
                className="text-teal-800 underline underline-offset-2"
                href={`/salary-after-tax/${s.slug}`}
              >
                {s.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <p className="mt-8 max-w-prose text-xs text-slate-500">
        Estimates only, not tax advice. Sources: IRS Rev. Proc. 2025-32 &amp; 2026-35, SSA Wage
        Base, Tax Foundation 2026 state rate tables, and state revenue/labor agencies.
      </p>

      <JsonLd data={pageSchema} />
      <QuickCalculator />
    </main>
  );
}
