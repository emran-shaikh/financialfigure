/**
 * 2027 federal income tax and payroll (FICA) parameters.
 *
 * Sources (retrieved 2026-12-03):
 *  - IRS News Release IR-2026-133 (Nov. 5, 2026) and Revenue Procedure 2026-35:
 *    tax rate schedules and standard deduction for tax year 2027.
 *    https://www.irs.gov/pub/irs-drop/rp-26-35.pdf
 *  - SSA 2027 Contribution and Benefit Base (announced Oct. 14, 2026): $192,300.
 *    https://www.ssa.gov/oact/cola/cbb.html
 *  - IRS Topic No. 751: Social Security and Medicare withholding rates.
 *    https://www.irs.gov/taxtopics/tc751
 *
 * Last reviewed: 2026-12-03
 */

import type { Bracket, Filing, FilingTable } from "./federal2026";
import { PAYROLL_2026 } from "./federal2026";

const bracket = (rate: number, upTo: number | null): Bracket => ({ rate, upTo });

/** 2027 federal ordinary income tax tables (IRS Rev. Proc. 2026-35 / IR-2026-133). */
export const FEDERAL_2027: Record<Filing, FilingTable> = {
  single: {
    standardDeduction: 16_600,
    brackets: [
      bracket(0.1, 12_800),
      bracket(0.12, 52_025),
      bracket(0.22, 109_125),
      bracket(0.24, 208_325),
      bracket(0.32, 264_550),
      bracket(0.35, 661_375),
      bracket(0.37, null),
    ],
  },
  married: {
    standardDeduction: 33_200,
    brackets: [
      bracket(0.1, 25_600),
      bracket(0.12, 104_050),
      bracket(0.22, 218_250),
      bracket(0.24, 416_650),
      bracket(0.32, 529_100),
      bracket(0.35, 793_650),
      bracket(0.37, null),
    ],
  },
  head: {
    standardDeduction: 24_925,
    brackets: [
      bracket(0.1, 18_250),
      bracket(0.12, 69_650),
      bracket(0.22, 109_100),
      bracket(0.24, 208_300),
      bracket(0.32, 264_550),
      bracket(0.35, 661_350),
      bracket(0.37, null),
    ],
  },
};

/** FICA — employee-side payroll tax parameters for 2027. */
export const PAYROLL_2027 = {
  ...PAYROLL_2026,
  /** OASDI taxable maximum (wage base). SSA 2027 COLA announcement. */
  socialSecurityWageBase: 192_300,
} as const;

export const TEST_VECTORS_2027_SINGLE: [gross: number, takeHome: number][] = [
  [40_000, 34_388],
  [60_000, 50_458],
  [75_000, 61_873],
  [80_000, 65_390.5],
  [100_000, 79_460.5],
  [150_000, 114_150],
  [200_000, 148_802.4],
];
