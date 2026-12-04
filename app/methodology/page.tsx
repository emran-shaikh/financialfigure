import Link from "next/link";
import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import { pageMetadata } from "@/lib/metadata";
import { SITE } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Methodology",
  description:
    "The primary IRS, SSA, and state data sources, formulas, update schedule, and changelog behind every calculator on Financial Figure.",
  path: "/methodology",
});

export default function MethodologyPage() {
  return (
    <PageShell
      title="Methodology"
      updated="2026-12-03"
      showSourcesLink={false}
      crumbs={[{ href: "/methodology", label: "Methodology" }]}
      intro={
        <p>
          This page explains where our numbers come from, the exact formulas each calculator runs,
          how often data is updated, and what the models leave out. Read this alongside our{" "}
          <Link href="/disclaimer">disclaimer</Link>: every parameter is traced to primary sources,
          but results remain educational estimates.
        </p>
      }
    >
      <h2>Principles</h2>
      <ol>
        <li>
          <strong>Every number has a primary source.</strong> Tax and rate data lives in dedicated
          data modules carrying official URLs and review dates.
        </li>
        <li>
          <strong>Formulas are published.</strong> Each calculator uses standard textbook or
          statutory equations printed directly on the page.
        </li>
        <li>
          <strong>Logic is separate from the interface.</strong> Calculation math lives in pure,
          unit-tested TypeScript modules (180+ automated checks) so UI edits cannot skew answers.
        </li>
        <li>
          <strong>What cannot be verified is flagged, not guessed.</strong> Unconfirmed figures are
          labeled clearly rather than fabricated.
        </li>
      </ol>

      <h2>Primary data sources (2026 &amp; 2027)</h2>
      <p>
        Tax calculators read dated parameter tables for each tax year. When the IRS, SSA, or a state
        agency publishes new thresholds, only the data module changes — the calculation formulas
        stay identical.
      </p>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Dataset</th>
              <th>Primary source</th>
              <th>Last reviewed</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>2026 federal tax brackets &amp; standard deduction</td>
              <td>
                <a
                  href="https://www.irs.gov/pub/irs-drop/rp-25-32.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  IRS Rev. Proc. 2025-32 / IR-2025-103
                </a>
              </td>
              <td>2026-11-12</td>
            </tr>
            <tr>
              <td>2027 federal tax brackets &amp; standard deduction</td>
              <td>
                <a
                  href="https://www.irs.gov/pub/irs-drop/rp-26-35.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  IRS Rev. Proc. 2026-35 / IR-2026-133
                </a>
              </td>
              <td>2026-12-03</td>
            </tr>
            <tr>
              <td>2026 &amp; 2027 Social Security wage base ($184,500 / $192,300)</td>
              <td>
                <a
                  href="https://www.ssa.gov/oact/cola/cbb.html"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  SSA Contribution and Benefit Base
                </a>{" "}
                &amp;{" "}
                <a
                  href="https://www.irs.gov/taxtopics/tc751"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  IRS Topic No. 751
                </a>
              </td>
              <td>2026-12-03</td>
            </tr>
            <tr>
              <td>2026 retirement plan limits (401(k) &amp; IRA)</td>
              <td>
                <a
                  href="https://www.irs.gov/pub/irs-drop/n-25-67.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  IRS Notice 2025-67 / IR-2025-111
                </a>{" "}
                (see also{" "}
                <Link href="/2027-tax-brackets">2027 Notice 2026-66 limits</Link>)
              </td>
              <td>2026-12-03</td>
            </tr>
            <tr>
              <td>State income tax brackets &amp; deductions (51 jurisdictions)</td>
              <td>
                <a
                  href="https://taxfoundation.org/data/all/state/state-income-tax-rates-2026/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Tax Foundation 2026 State Tables
                </a>{" "}
                &amp; state revenue agencies (e.g.{" "}
                <a
                  href="https://www.ftb.ca.gov/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  CA FTB
                </a>
                ,{" "}
                <a
                  href="https://www.mass.gov/info-details/pfml-employer-and-employee-contribution-rates"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Mass.gov
                </a>
                )
              </td>
              <td>2026-12-03</td>
            </tr>
            <tr>
              <td>Employee state payroll taxes (SDI, PFML, WA Cares)</td>
              <td>
                Official state agencies: CA EDD, WA Paid Leave &amp; WA Cares, MA DFML, NY PFL, NJ
                MyLeaveBenefits, CT Paid Leave, Paid Leave OR, CO FAMLI, MN Paid Leave, ME PFML, DE
                Paid Leave, RI DLT
              </td>
              <td>2026-12-03</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Loan, mortgage, and investment calculators use closed-form financial math rather than external
        government schedules — their inputs come strictly from the rates and terms you enter.
      </p>

      <h2>Core formulas</h2>
      <ul>
        <li>
          <strong>Paycheck &amp; income tax:</strong> Applies marginal bracket slices progressively to
          taxable income (gross pay minus pre-tax deductions and standard deduction/exemption).
          FICA and state payroll taxes apply to gross wages up to each program&apos;s statutory wage
          cap.
        </li>
        <li>
          <strong>Amortized loans (mortgage, auto, student loan):</strong>{" "}
          <code>M = P · r / (1 − (1 + r)^−n)</code>, where <code>P</code> is principal,{" "}
          <code>r</code> is monthly interest rate, and <code>n</code> is total months.
        </li>
        <li>
          <strong>Compound interest &amp; retirement:</strong> Periodic compounding across monthly or
          annual contribution schedules capped at IRS deferral ceilings where applicable.
        </li>
      </ul>

      <h2>Assumptions and limitations</h2>
      <p>
        Our calculators model standard scenarios and do not replace a complete tax return or lender
        underwriting:
      </p>
      <ul>
        <li>
          Tax credits (Child Tax Credit, EITC), itemized deductions, AMT, and QBI deductions are
          excluded.
        </li>
        <li>
          Local city/county income taxes are excluded from automatic deduction unless noted on the
          state page.
        </li>
        <li>
          Head-of-household state brackets fall back to single schedules where the cited summary
          table did not publish separate HoH widths.
        </li>
        <li>
          Investment projections assume a constant average return rather than market volatility.
        </li>
      </ul>

      <h2>Changelog</h2>
      <ul>
        <li>
          <strong>2026-12-03:</strong> Fixed state payroll percentage scaling (Washington WA Cares
          0.58% + added WA PFML 0.807% up to $184,500; Massachusetts PFML 0.46% up to $184,500).
          Updated California 2026 FTB Schedule X/Y brackets, $5,900/$11,800 standard deduction, and
          1.3% CA SDI. Added verified 2026 employee PFML/SDI/TDI deductions for NY, NJ, CT, OR, CO,
          MN, ME, DE, and RI. Added 2027 IRS/SSA federal engine and{" "}
          <Link href="/2027-tax-brackets">2027 Tax Brackets Guide</Link>.
        </li>
        <li>
          <strong>2026-11-24:</strong> Launched{" "}
          <Link href="/mortgages">Mortgage &amp; Home Calculators hub</Link>, state-to-state
          take-home pay comparisons, and embeddable calculator widgets.
        </li>
        <li>
          <strong>2026-11-12:</strong> Initial launch with 19 US finance calculators and 51 state
          paycheck pages for tax year 2026.
        </li>
      </ul>

      <h2>Corrections</h2>
      <p>
        If a figure looks wrong, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> with the
        page URL and an official source. We verify against primary agencies and log every data
        change here.
      </p>
    </PageShell>
  );
}
