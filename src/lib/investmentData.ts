import { Market } from "./types";

/**
 * Educational reference only — describes what account types exist and
 * their general rules, sourced from official/primary sources where
 * possible. This is NOT personalized financial advice, and figures
 * (contribution limits, thresholds) change with each country's annual
 * budget — verify current numbers with an official source or licensed
 * advisor before acting. Last checked: July 2026.
 */
export interface InvestmentVehicle {
  name: string;
  summary: string;
  details: string[];
}

export interface CountryGuide {
  market: Market;
  countryName: string;
  regulator: string;
  currency: string;
  overview: string;
  vehicles: InvestmentVehicle[];
}

export const COUNTRY_GUIDES: CountryGuide[] = [
  {
    market: "US",
    countryName: "United States",
    regulator: "SEC / IRS",
    currency: "USD",
    overview:
      "US retirement accounts are built around employer 401(k) plans and individual IRAs, both with annual IRS contribution limits that adjust yearly for inflation.",
    vehicles: [
      {
        name: "401(k) (employer-sponsored)",
        summary: "Pre-tax or Roth payroll deductions, often with an employer match.",
        details: [
          "2026 employee deferral limit: $24,500/year (up from $23,500 in 2025).",
          "Age 50+ catch-up: additional $8,000/year ($32,500 total).",
          "Ages 60–63 'super catch-up': additional $11,250/year ($35,750 total) if the plan allows it.",
          "Combined employee + employer contribution cap: $72,000/year.",
          "A common starting guideline: contribute at least enough to get the full employer match before prioritizing elsewhere — that match is an immediate, guaranteed return.",
        ],
      },
      {
        name: "Traditional & Roth IRA",
        summary: "Individual retirement account, opened independently of an employer.",
        details: [
          "2026 contribution limit: $7,500/year combined across Traditional + Roth ($8,600 if age 50+).",
          "Traditional IRA contributions may be tax-deductible depending on income and workplace-plan coverage.",
          "Roth IRA contributions are after-tax; qualified withdrawals in retirement are tax-free. 2026 income phase-out for Roth eligibility: $153,000–$168,000 (single), $242,000–$252,000 (married filing jointly).",
        ],
      },
      {
        name: "Taxable brokerage account",
        summary: "No contribution limit, no tax-advantaged status — full flexibility.",
        details: [
          "Capital gains and dividends are taxable in the year realized/received.",
          "Useful for savings goals shorter than retirement, or once tax-advantaged accounts are maxed out.",
        ],
      },
    ],
  },
  {
    market: "ZA",
    countryName: "South Africa",
    regulator: "FSCA / SARS",
    currency: "ZAR",
    overview:
      "South Africa's two main tax-advantaged vehicles work differently: a Tax-Free Savings Account gives no upfront deduction but all growth and withdrawals are permanently tax-free, while a Retirement Annuity gives an upfront deduction but taxes income in retirement.",
    vehicles: [
      {
        name: "Tax-Free Savings Account (TFSA)",
        summary: "No tax on interest, dividends, or capital gains — ever, including on withdrawal.",
        details: [
          "Annual contribution limit: R46,000 per tax year (increased from R36,000, effective 1 March 2026).",
          "Lifetime contribution limit: R500,000 per person.",
          "Exceeding either limit triggers a 40% SARS penalty tax on the excess.",
          "Unused annual allowance does not roll over to the next tax year.",
          "Full flexibility to withdraw at any time, but withdrawn amounts permanently reduce your lifetime limit — they can't be recontributed.",
        ],
      },
      {
        name: "Retirement Annuity (RA)",
        summary: "Upfront tax deduction on contributions; income is taxed only in retirement.",
        details: [
          "Contributions are deductible up to the lower of R430,000 or 27.5% of taxable income (limit increased from R350,000, effective 1 March 2026).",
          "Funds are locked in until at least age 55.",
          "At retirement, up to two-thirds must generally be used to buy an annuity providing an income; the rest can usually be taken as a lump sum (subject to tax-free thresholds).",
        ],
      },
      {
        name: "Unit trusts (outside a TFSA/RA)",
        summary: "Pooled investment funds, JSE-listed ETFs and actively managed funds, held in an ordinary account.",
        details: [
          "No contribution limits or lock-in, but normal capital gains tax and dividends tax apply.",
          "Often used once TFSA/RA allowances are maxed out, or for shorter-term goals.",
        ],
      },
    ],
  },
  {
    market: "NA",
    countryName: "Namibia",
    regulator: "NAMFISA",
    currency: "NAD",
    overview:
      "Namibia doesn't have a TFSA-equivalent tax-free account. The main individual vehicles are bank/asset-manager unit trusts and employer or individually-arranged retirement annuities and preservation funds, regulated by NAMFISA. The Namibian Stock Exchange (NSX) dual-lists many JSE shares alongside local counters, and the Namibia dollar (NAD) is pegged 1:1 to the South African rand (ZAR).",
    vehicles: [
      {
        name: "Unit trusts",
        summary: "Pooled funds offered by local banks and asset managers (e.g. FNB, Old Mutual, Nedbank, Capricorn, Allan Gray Namibia).",
        details: [
          "Typical minimums vary by provider — commonly a small monthly debit order (e.g. N$500/month) or a lump sum (e.g. N$75,000) depending on the fund.",
          "No special tax-free status; growth is subject to normal Namibian tax rules.",
          "Range from money-market/liquidity funds to equity and balanced funds.",
        ],
      },
      {
        name: "Retirement annuities & preservation funds",
        summary: "Retirement-focused vehicles, similar in spirit to South Africa's RA but under Namibian rules.",
        details: [
          "Preservation funds let you keep retirement savings growing tax-efficiently when changing employers, typically with a minimum lump sum (e.g. N$50,000).",
          "Regulated by NAMFISA; underlying investment components are often chosen by the investor within the fund's options.",
        ],
      },
      {
        name: "NSX-listed shares & dual-listed ETFs",
        summary: "The Namibian Stock Exchange lists local companies and dual-lists many JSE-traded shares/ETFs.",
        details: [
          "Access is generally through a licensed local stockbroker or asset manager.",
          "Because NAD is pegged to ZAR, currency risk between the two is minimal — the practical difference is more about where the account and tax residency sit.",
        ],
      },
    ],
  },
];

export const FINANCIAL_DISCLAIMER =
  "This information is educational and general — it describes account types and rules, not what you personally should do. It isn't financial, tax, or legal advice, figures change with each country's annual budget, and this app isn't a substitute for a licensed financial advisor who knows your full situation.";
