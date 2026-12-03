import Link from "next/link";
import type { Metadata } from "next";
import FaqSection, { faqJsonLd } from "@/components/FaqSection";
import JsonLd from "@/components/JsonLd";
import PageShell from "@/components/PageShell";
import { calculateAffordability } from "@/lib/affordability";
import { pageMetadata } from "@/lib/metadata";
import { monthlyPayment } from "@/lib/mortgage";

export const metadata: Metadata = pageMetadata({
  title: "How Much House Can I Afford by Salary? ($60k to $250k Guide)",
  description:
    "See how much house you can afford on $60k, $80k, $100k, $150k, and $200k using the 28/36 debt-to-income rule, 6.5% rates, property taxes, and down payment examples.",
  path: "/home-affordability-by-salary",
});

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const SALARIES = [60000, 75000, 80000, 100000, 125000, 150000, 200000, 250000];

const faqs = [
  {
    q: "How much house can I afford on a $100,000 salary?",
    a: "Under the standard 28/36 DTI rule at a 6.5% 30-year mortgage rate, 1.1% property tax, and $1,800/yr homeowners insurance, a $100,000 household income supports a maximum monthly housing budget of $2,333. With a $60,000 down payment and zero other monthly debts, that corresponds to a home around $370,000.",
  },
  {
    q: "How do monthly car or student loan payments reduce my home budget?",
    a: "Under the 36% back-end debt-to-income cap, every dollar of recurring monthly debt reduces your back-end cap. On a $100,000 salary ($8,333/mo), 36% is $3,000/mo — if you pay $700/mo in car and student loans, your housing cap shrinks to $2,300/mo (cutting buying power by tens of thousands).",
  },
  {
    q: "What is the 28/36 rule for mortgages?",
    a: "The 28/36 rule is a conventional lending benchmark: your monthly housing costs (principal, interest, taxes, insurance, HOA) should stay at or below 28% of gross monthly income, and total monthly debt payments (housing plus auto, student, and credit card minimums) should stay at or below 36%.",
  },
  {
    q: "How does a 15-year mortgage compare to a 30-year mortgage?",
    a: "On a $400,000 loan at 6.5%, a 30-year term costs $2,528/mo ($510,178 total interest) while a 15-year term at 6.0% costs $3,375/mo ($207,577 total interest). The 15-year loan cuts total interest by more than half, though it requires roughly $847/mo more in cash flow.",
  },
];

export default function HomeAffordabilityBySalaryPage() {
  const rows = SALARIES.map((income) => {
    const down20Target = income * 0.6;
    const noDebt = calculateAffordability({
      annualIncome: income,
      monthlyDebts: 0,
      downPayment: down20Target,
      annualRatePct: 6.5,
      termYears: 30,
      propertyTaxRatePct: 1.1,
      annualInsurance: 1800,
      monthlyHoa: 0,
    });
    const withDebt = calculateAffordability({
      annualIncome: income,
      monthlyDebts: 500,
      downPayment: down20Target,
      annualRatePct: 6.5,
      termYears: 30,
      propertyTaxRatePct: 1.1,
      annualInsurance: 1800,
      monthlyHoa: 0,
    });
    return { income, down20Target, noDebt, withDebt };
  });

  const p30 = monthlyPayment(400000, 6.5, 360);
  const p15 = monthlyPayment(400000, 6.0, 180);
  const int30 = p30 * 360 - 400000;
  const int15 = p15 * 180 - 400000;

  return (
    <PageShell
      title="How Much House Can I Afford by Salary? (2026)"
      updated="2026-12-03"
      crumbs={[
        { href: "/mortgages", label: "Mortgage" },
        { href: "/home-affordability-by-salary", label: "Affordability by salary" },
      ]}
      adSlotId="guide-affordability-salary"
      intro={
        <p>
          Find out how much house different incomes support under the conventional{" "}
          <strong>28/36 debt-to-income (DTI) rule</strong>. The tables below model 30-year fixed
          mortgages at 6.5% APR, 1.1% property tax, and $1,800/yr insurance — both with $0 monthly
          debt and with $500/mo in existing debt.
        </p>
      }
    >
      <h2>Maximum home price by annual household income</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm tabular-nums">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-2">Annual income</th>
              <th className="p-2">Max PITI budget (28%)</th>
              <th className="p-2">Assumed down payment</th>
              <th className="p-2">Max price ($0 debt)</th>
              <th className="p-2">Max price ($500/mo debt)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ income, down20Target, noDebt, withDebt }) => (
              <tr key={income} className="border-t border-slate-100">
                <td className="p-2 font-medium">{usd(income)}</td>
                <td className="p-2">{usd(noDebt.maxHousingBudget)}/mo</td>
                <td className="p-2">{usd(down20Target)}</td>
                <td className="p-2 font-semibold">{usd(noDebt.maxHomePrice)}</td>
                <td className="p-2">{usd(withDebt.maxHomePrice)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Plug your exact down payment, interest rate, HOA dues, and monthly debts into our interactive{" "}
        <Link href="/mortgage-affordability-calculator">home affordability calculator</Link>.
      </p>

      <h2>15-year vs 30-year mortgage on a $400,000 loan</h2>
      <p>
        Choosing a 15-year term raises your required monthly payment (reducing maximum purchase
        price under DTI limits), but cuts lifetime interest dramatically:
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm tabular-nums">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-2">Term &amp; rate</th>
              <th className="p-2">Monthly P&amp;I</th>
              <th className="p-2">Total interest paid</th>
              <th className="p-2">Interest saved</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-slate-100">
              <td className="p-2">30-year fixed (6.5%)</td>
              <td className="p-2">{usd(p30)}/mo</td>
              <td className="p-2">{usd(int30)}</td>
              <td className="p-2">Baseline</td>
            </tr>
            <tr className="border-t border-slate-100">
              <td className="p-2">15-year fixed (6.0%)</td>
              <td className="p-2">{usd(p15)}/mo</td>
              <td className="p-2">{usd(int15)}</td>
              <td className="p-2 font-semibold text-emerald-700">{usd(int30 - int15)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Next steps before you shop</h2>
      <ul>
        <li>
          Check your exact monthly PITI, PMI, and HOA costs in the{" "}
          <Link href="/mortgage-calculator">mortgage calculator</Link>.
        </li>
        <li>
          See how extra principal payments cut years off a 30-year loan with the{" "}
          <Link href="/amortization-schedule">amortization schedule calculator</Link>.
        </li>
        <li>
          Compare owning vs renting over your planned stay in the{" "}
          <Link href="/rent-vs-buy-calculator">rent vs buy calculator</Link>.
        </li>
        <li>
          Verify your post-tax monthly cash flow using the{" "}
          <Link href="/salary-after-tax">paycheck calculator by state</Link>.
        </li>
      </ul>

      <FaqSection faqs={faqs} />
      <JsonLd data={faqJsonLd(faqs)} />
    </PageShell>
  );
}
