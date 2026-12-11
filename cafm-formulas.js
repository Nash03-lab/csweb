(function () {
  "use strict";

  const T = (value) => ({ type: "text", value });
  const F = (num, den) => ({
    type: "frac",
    num: Array.isArray(num) ? num : [T(num)],
    den: Array.isArray(den) ? den : [T(den)]
  });
  const OR = (label) => ({ type: "or", label: label || "OR" });
  const LINE = (parts) => ({ type: "line", parts: Array.isArray(parts) ? parts : [T(parts)] });
  const TAG = (label, parts) => ({ type: "tagged", label, parts: Array.isArray(parts) ? parts : [T(parts)] });

  window.NASH_CAFM_FORMULAS = {
    subjectCode: "524",
    subjectName: "Corporate Accounting & Financial Management (CAFM)",
    shortName: "CAFM",
    description: "Chapter-wise Financial Management formula sheets and Corporate Accounting journal entry revision sheets.",
    chapters: [
      {
        id: "cafm-ch-1",
        chapterNumber: 1,
        sectionRef: "Section 1",
        title: "Ratio and Analysis",
        subtitle: "Liquidity, Capital Structure, Coverage, Activity/Turnover, Profitability, Expenses & Valuation Ratios",
        groups: [
          {
            title: "Liquidity Ratios",
            items: [
              {
                num: 1,
                name: "Current Ratio",
                expr: [LINE([F("Current Assets", "Current Liabilities")])],
                searchText: "Current Ratio Current Assets / Current Liabilities"
              },
              {
                num: 2,
                name: "Quick Ratio",
                expr: [LINE([F("Quick Assets", "Current Liabilities")])],
                searchText: "Quick Ratio Quick Assets / Current Liabilities"
              },
              {
                num: 3,
                name: "Cash Ratio",
                expr: [LINE([F("Cash and Bank balances + Marketable Securities", "Current Liabilities")])],
                searchText: "Cash Ratio Cash and Bank balances Marketable Securities Current Liabilities"
              },
              {
                num: 4,
                name: "Basic Defense Interval Ratio",
                expr: [
                  LINE([
                    F(
                      [T("Cash and Bank balances + Net Receivables + Marketable Securities")],
                      [F("Operating Expenses", "No. of Days")]
                    )
                  ])
                ],
                searchText: "Basic Defense Interval Ratio Cash and Bank balances Net Receivables Marketable Securities Operating Expenses No. of Days"
              },
              {
                num: 5,
                name: "Net Working Capital",
                expr: [LINE([T("Current Assets − Current Liabilities")])],
                searchText: "Net Working Capital Current Assets - Current Liabilities"
              }
            ]
          },
          {
            title: "Capital Structure Ratios",
            items: [
              {
                num: 6,
                name: "Equity Ratio",
                expr: [LINE([F("Shareholder's Equity (fund)", "Net Assets (Total Assets)")])],
                searchText: "Equity Ratio Shareholder's Equity fund Net Assets Total Assets"
              },
              {
                num: 7,
                name: "Debt Equity",
                expr: [LINE([F("Total Debt", "Net Assets")])],
                searchText: "Debt Equity Total Debt Net Assets"
              },
              {
                num: 8,
                name: "Debt to Equity Ratio",
                expr: [LINE([F("Total Debt", "Shareholder's Equity")])],
                searchText: "Debt to Equity Ratio Total Debt Shareholder's Equity"
              },
              {
                num: 9,
                name: "Debt to Total Assets Ratio",
                expr: [LINE([F("Total Debt", "Total Assets")])],
                searchText: "Debt to Total Assets Ratio Total Debt Total Assets"
              },
              {
                num: 10,
                name: "Capital Gearing Ratio",
                expr: [LINE([F("Preference Share Capital + Borrowed Fund", "Equity Share Capital + Profit (Loss)")])],
                searchText: "Capital Gearing Ratio Preference Share Capital Borrowed Fund Equity Share Capital Profit Loss"
              },
              {
                num: 11,
                name: "Proprietary Ratio",
                expr: [LINE([F("Proprietary Fund", "Assets")])],
                searchText: "Proprietary Ratio Proprietary Fund Assets"
              }
            ]
          },
          {
            title: "Coverage Ratios",
            items: [
              {
                num: 12,
                name: "Debt Service Coverage Ratio (DSCR)",
                expr: [LINE([F("Earnings available for debt services", "Interest + Instalment")])],
                searchText: "Debt Service Coverage Ratio DSCR Earnings available for debt services Interest Instalment"
              },
              {
                num: 13,
                name: "Interest Coverage Ratio",
                expr: [LINE([F("EBIT", "Interest")])],
                searchText: "Interest Coverage Ratio EBIT Interest"
              },
              {
                num: 14,
                name: "Preference Dividend Coverage Ratio",
                expr: [LINE([F("Earning after Tax", "Preference dividend liability")])],
                searchText: "Preference Dividend Coverage Ratio Earning after Tax Preference dividend liability"
              },
              {
                num: 15,
                name: "Fixed Charges Coverage Ratio",
                expr: [
                  LINE([F("EBIT + Depreciation (Dep is usually Excluded)", "Interest + Repayment of loan")]),
                  OR("Or"),
                  LINE([F("EBIT", "Interest + Fixed Charges")])
                ],
                searchText: "Fixed Charges Coverage Ratio EBIT Depreciation Interest Repayment of loan Fixed Charges"
              }
            ]
          },
          {
            title: "Activity / Efficiency / Performance / Turnover Ratios",
            items: [
              {
                num: 16,
                name: "Total Asset Turnover Ratio",
                expr: [LINE([F("Sales or COGS", "Average Total Assets")])],
                searchText: "Total Asset Turnover Ratio Sales COGS Average Total Assets"
              },
              {
                num: 17,
                name: "Fixed Assets Turnover Ratio",
                expr: [LINE([F("Sales or COGS", "Fixed Assets")])],
                searchText: "Fixed Assets Turnover Ratio Sales COGS Fixed Assets"
              },
              {
                num: 18,
                name: "Capital Turnover Ratio",
                expr: [LINE([F("Sales or COGS", "Net Assets")])],
                searchText: "Capital Turnover Ratio Sales COGS Net Assets"
              },
              {
                num: 19,
                name: "Working Capital Turnover Ratio",
                expr: [LINE([F("Sales or COGS", "Working Capital")])],
                searchText: "Working Capital Turnover Ratio Sales COGS Working Capital"
              },
              {
                num: 20,
                name: "Inventory Turnover Ratio",
                expr: [LINE([F("Sales or COGS", "Average Inventory")])],
                searchText: "Inventory Turnover Ratio Sales COGS Average Inventory"
              },
              {
                num: 21,
                name: "Debtors Turnover Ratio",
                expr: [LINE([F("Credit Sales", "Average Accounts Receivables")])],
                searchText: "Debtors Turnover Ratio Credit Sales Average Accounts Receivables"
              },
              {
                num: 22,
                name: "Receivables (Debtors') Velocity",
                expr: [LINE([F("Average Accounts Receivables", "Average Daily Credit Sales")])],
                searchText: "Receivables Debtors Velocity Average Accounts Receivables Average Daily Credit Sales"
              },
              {
                num: 23,
                name: "Payables Turnover Ratio",
                expr: [LINE([F("Annual Net Credit Purchases", "Average Accounts Payables")])],
                searchText: "Payables Turnover Ratio Annual Net Credit Purchases Average Accounts Payables"
              },
              {
                num: 24,
                name: "Payables Velocity",
                expr: [LINE([F("Average Accounts Payable", "Average Daily Credit Purchases")])],
                searchText: "Payables Velocity Average Accounts Payable Average Daily Credit Purchases"
              }
            ]
          },
          {
            title: "Profitability Ratios Based on Sales",
            items: [
              {
                num: 25,
                name: "Gross Profit Ratio",
                expr: [LINE([F("Gross Profit", "Sales"), T(" × 100")])],
                searchText: "Gross Profit Ratio Gross Profit Sales 100"
              },
              {
                num: 26,
                name: "Net Profit Ratio",
                expr: [LINE([F("Net Profit", "Sales"), T(" × 100")])],
                searchText: "Net Profit Ratio Net Profit Sales 100"
              },
              {
                num: 27,
                name: "Operating Profit Ratio",
                expr: [LINE([F("Operating Profit", "Sales"), T(" × 100")])],
                searchText: "Operating Profit Ratio Operating Profit Sales 100"
              }
            ]
          },
          {
            title: "Expenses Ratio",
            items: [
              {
                num: 28,
                name: "Cost of Goods Sold Ratio",
                expr: [LINE([F("COGS", "Sales"), T(" × 100")])],
                searchText: "Cost of Goods Sold Ratio COGS Sales 100"
              },
              {
                num: 29,
                name: "Operating Expenses Ratio",
                expr: [LINE([F("Administrative Expenses + Selling & Distribution Overhead", "Sales")])],
                searchText: "Operating Expenses Ratio Administrative Expenses Selling Distribution Overhead Sales"
              },
              {
                num: 30,
                name: "Operating Ratio",
                expr: [LINE([F("Cost of Goods Sold + Operating Expenses", "Sales"), T(" × 100")])],
                searchText: "Operating Ratio Cost of Goods Sold Operating Expenses Sales 100"
              },
              {
                num: 31,
                name: "Financial Expenses Ratio",
                expr: [LINE([F("Financial Expenses", "Sales"), T(" × 100")])],
                searchText: "Financial Expenses Ratio Financial Expenses Sales 100"
              }
            ]
          },
          {
            title: "Profitability Ratios Related to Overall Return on Assets / Investments",
            items: [
              {
                num: 32,
                name: "Return on Investment (ROI)",
                expr: [LINE([F("Return (EBIT)", "Investment (Capital Employed)"), T(" × 100")])],
                searchText: "Return on Investment ROI Return EBIT Investment Capital Employed 100"
              },
              {
                num: 33,
                name: "Return on Assets (ROA)",
                expr: [LINE([F("Net Profit after taxes", "Average Total Assets")])],
                searchText: "Return on Assets ROA Net Profit after taxes Average Total Assets"
              },
              {
                num: 34,
                name: "Return on Capital Employed ROCE (Pre-tax)",
                expr: [LINE([F("EBIT", "Capital Employed"), T(" × 100")])],
                searchText: "Return on Capital Employed ROCE Pre-tax EBIT Capital Employed 100"
              },
              {
                num: 35,
                name: "Return on Capital Employed ROCE (Post-tax)",
                expr: [LINE([F("EBIT (1 − t)", "Capital Employed"), T(" × 100")])],
                searchText: "Return on Capital Employed ROCE Post-tax EBIT 1 - t Capital Employed 100"
              },
              {
                num: 36,
                name: "Return on Equity (ROE)",
                expr: [
                  LINE([F("Net Profit After tax − Preference Dividend (if any)", "Net worth / Equity Shareholders' Fund"), T(" × 100")])
                ],
                notes: ["Denominator = Net worth (also called Equity Shareholders' Fund)"],
                searchText: "Return on Equity ROE Net Profit After tax Preference Dividend Net worth Equity Shareholders Fund 100"
              }
            ]
          },
          {
            title: "Profitability Ratios Required for Analysis from Owner's Point of View",
            items: [
              {
                num: 37,
                name: "Earnings per Share (EPS)",
                expr: [LINE([F("Net Profit available to equity shareholders", "Number of equity share outstanding")])],
                searchText: "Earnings per Share EPS Net Profit available to equity shareholders Number of equity share outstanding"
              },
              {
                num: 38,
                name: "Dividend per Share (DPS)",
                expr: [LINE([F("Dividend paid to equity shareholders", "Number of equity shares outstanding")])],
                searchText: "Dividend per Share DPS Dividend paid to equity shareholders Number of equity shares outstanding"
              },
              {
                num: 39,
                name: "Dividend Payout Ratio (DP)",
                expr: [LINE([F("Dividend per equity share", "Earning per Share (EPS)")])],
                searchText: "Dividend Payout Ratio DP Dividend per equity share Earning per Share EPS"
              }
            ]
          },
          {
            title: "Profitability Ratios Related to Market / Valuation / Investors",
            items: [
              {
                num: 40,
                name: "Price-Earnings per Share (P/E Ratio)",
                expr: [LINE([F("Market Price per Share (MPS)", "Earning per Share (EPS)")])],
                searchText: "Price-Earnings per Share P/E Ratio Market Price per Share MPS Earning per Share EPS"
              },
              {
                num: 41,
                name: "Dividend Yield",
                expr: [
                  TAG("Method 1:", [F("Dividend ± Change in Share Price", "Initial Share Price"), T(" × 100")]),
                  OR("OR"),
                  TAG("Method 2:", [F("Dividend per Share (DPS)", "Market Price per Share (MPS)"), T(" × 100")])
                ],
                searchText: "Dividend Yield Method 1 Method 2 Dividend Change in Share Price Initial Share Price DPS MPS 100"
              },
              {
                num: 42,
                name: "Earning Yield",
                expr: [LINE([F("Earnings per Share (EPS)", "Market Price per Share (MPS)"), T(" × 100")])],
                searchText: "Earning Yield Earnings per Share EPS Market Price per Share MPS 100"
              },
              {
                num: 43,
                name: "Market Value / Book Value per Share",
                expr: [LINE([F("Market Value per Share", "Book Value per Share")])],
                searchText: "Market Value Book Value per Share Market Value per Share Book Value per Share"
              },
              {
                num: 44,
                name: "Q Ratio",
                expr: [LINE([F("Market Value of equity and liabilities", "Estimated replacement cost of assets")])],
                searchText: "Q Ratio Market Value of equity and liabilities Estimated replacement cost of assets"
              }
            ]
          }
        ]
      },
      {
        id: "cafm-ch-2",
        chapterNumber: 2,
        sectionRef: "Section 2",
        title: "Cost of Capital",
        subtitle: "Cost of Debentures, Preference Shares, Equity (Dividend/Earning/Gordon/CAPM), and Net Income Approach",
        groups: [
          {
            title: "Cost of Debt, Preference Shares & Equity",
            items: [
              {
                num: 1,
                name: "Cost of Irredeemable Debentures",
                expr: [LINE([F("Interest", "Net Proceed"), T(" × (1 − tax)")])],
                searchText: "Cost of Irredeemable Debentures Interest Net Proceed 1 - tax"
              },
              {
                num: 2,
                name: "Cost of Redeemable Debenture (Kd)",
                expr: [
                  LINE([
                    F([T("I + "), F("RV − NP", "n")], [F("RV + NP", "2")]),
                    T(" × (1 − t)")
                  ])
                ],
                notes: [
                  "I = Interest Payment",
                  "NP = Net proceeds or Current market price",
                  "RV = Redemption value of debentures",
                  "t = Tax rate applicable to the company",
                  "n = Remaining life of debentures"
                ],
                searchText: "Cost of Redeemable Debenture Kd I RV NP n t Interest Payment Net proceeds Redemption value Tax rate Remaining life"
              },
              {
                num: 3,
                name: "Cost of Irredeemable Preference Shares (kp)",
                expr: [LINE([F("Annual preference dividend", "Net proceeds from issue of preference shares")])],
                searchText: "Cost of Irredeemable Preference Shares kp Annual preference dividend Net proceeds from issue of preference shares"
              },
              {
                num: 4,
                name: "Cost of Redeemable Preference Shares (kp)",
                expr: [
                  LINE([
                    F([T("PD + "), F("RV − NP", "n")], [F("RV + NP", "2")])
                  ])
                ],
                notes: [
                  "PD = Annual preference dividend",
                  "RV = Redemption value of Preference shares",
                  "NP = Net proceeds from issue of preference shares",
                  "n = Remaining life of preference shares"
                ],
                searchText: "Cost of Redeemable Preference Shares kp PD RV NP n Annual preference dividend Redemption value Net proceeds Remaining life"
              },
              {
                num: 5,
                name: "Cost of Equity (Ke) [Dividend Price approach]",
                expr: [LINE([F("Expected dividend", "Market price of Equity")])],
                searchText: "Cost of Equity Ke Dividend Price approach Expected dividend Market price of Equity"
              },
              {
                num: 6,
                name: "Cost of Equity (Ke) [Earning Price approach]",
                expr: [LINE([F("Current earning per share", "Market price per share")])],
                searchText: "Cost of Equity Ke Earning Price approach Current earning per share Market price per share"
              },
              {
                num: 7,
                name: "Cost of Equity (Ke) [Growth approach / Gordon's Model]",
                expr: [LINE([F("D₁", "P₀"), T(" + g")])],
                notes: [
                  "D₁ = D₀(1 + g) i.e. next expected dividend",
                  "P₀ = Current Market price per share",
                  "g = Constant growth rate of Dividend"
                ],
                searchText: "Cost of Equity Ke Growth approach Gordon's Model D1 P0 g next expected dividend Current Market price Constant growth rate"
              },
              {
                num: 8,
                name: "Cost of Equity (Ke) [Gordon's Model — with Floatation Cost]",
                expr: [LINE([F("D₁", "P₀ − F"), T(" + g")])],
                notes: ["F = Floatation cost per share"],
                searchText: "Cost of Equity Ke Gordon's Model Floatation Cost D1 P0 F g"
              },
              {
                num: 9,
                name: "Cost of Equity [General]",
                expr: [LINE([F("Earning", "Market Price per share")])],
                searchText: "Cost of Equity General Earning Market Price per share"
              },
              {
                num: 10,
                name: "CAPM Approach",
                expr: [LINE([T("Cost of Equity = Rf + β (Rm − Rf)")])],
                notes: [
                  "Rf = Risk free return",
                  "β = Beta Coefficient",
                  "Rm = Rate of Return on market portfolio"
                ],
                searchText: "CAPM Approach Cost of Equity Rf Beta Rm Risk free return Beta Coefficient Rate of Return on market portfolio"
              },
              {
                num: 11,
                name: "Net Income (NI) Approach",
                expr: [LINE([T("V = S + D")])],
                searchText: "Net Income NI Approach V = S + D"
              }
            ]
          }
        ]
      },
      {
        id: "cafm-ch-3",
        chapterNumber: 3,
        sectionRef: "Section 3",
        title: "Security Analysis",
        subtitle: "Operating, Financial & Combined Leverages, Margin of Safety, and Capital Structure Valuation",
        groups: [
          {
            title: "Leverages & Margin of Safety",
            items: [
              {
                num: 1,
                name: "Degree of Operating Leverage",
                expr: [LINE([F("% Change in EBIT", "% change in Sales")])],
                searchText: "Degree of Operating Leverage % Change in EBIT % change in Sales"
              },
              {
                num: 2,
                name: "Operating Leverage",
                expr: [LINE([F("Contribution", "EBIT")])],
                searchText: "Operating Leverage Contribution EBIT"
              },
              {
                num: 3,
                name: "Margin of Safety",
                expr: [LINE([F("Sales − Break even Sales", "Sales"), T(" × 100")])],
                searchText: "Margin of Safety Sales Break even Sales Sales 100"
              },
              {
                num: 4,
                name: "Margin of Safety (Alternative)",
                expr: [LINE([F("EBIT", "Contribution")])],
                searchText: "Margin of Safety Alternative EBIT Contribution"
              },
              {
                num: 5,
                name: "Financial Leverage",
                expr: [LINE([F("EBIT", "EBT")])],
                searchText: "Financial Leverage EBIT EBT"
              },
              {
                num: 6,
                name: "Degree of Financial Leverage",
                expr: [LINE([F("% change in EPS", "% change in EBIT")])],
                searchText: "Degree of Financial Leverage % change in EPS % change in EBIT"
              },
              {
                num: 7,
                name: "Combined Leverage",
                expr: [LINE([T("Operating Leverage × Financial Leverage")])],
                searchText: "Combined Leverage Operating Leverage Financial Leverage"
              },
              {
                num: 8,
                name: "Combined Leverage (Alternative)",
                expr: [LINE([F("Contribution", "EBT")])],
                searchText: "Combined Leverage Alternative Contribution EBT"
              },
              {
                num: 9,
                name: "Degree of Combined Leverage",
                expr: [LINE([F("% Change in EPS", "% Change in Sales")])],
                searchText: "Degree of Combined Leverage % Change in EPS % Change in Sales"
              }
            ]
          },
          {
            title: "Capital Structure",
            items: [
              {
                num: 10,
                name: "Value of Firm",
                expr: [LINE([F("EBIT", "Overall Cost of Capital")])],
                searchText: "Value of Firm EBIT Overall Cost of Capital"
              },
              {
                num: 11,
                name: "Market Value of Equity",
                expr: [LINE([F("Net Income", "Equity Capitalisation Rate")])],
                searchText: "Market Value of Equity Net Income Equity Capitalisation Rate"
              },
              {
                num: 12,
                name: "Overall Cost of Capital",
                expr: [LINE([F("EBIT", "Value of Firm")])],
                searchText: "Overall Cost of Capital EBIT Value of Firm"
              },
              {
                num: 13,
                name: "Indifference Point",
                expr: [
                  LINE([
                    F("EBIT − I₁(1 − Tax)", "No. of Eq. shares in Option 1"),
                    T(" = "),
                    F("EBIT − I₂(1 − Tax)", "No. of Eq. shares in Option 2")
                  ])
                ],
                searchText: "Indifference Point EBIT I1 I2 Tax No. of Eq. shares Option 1 Option 2"
              }
            ]
          }
        ]
      },
      {
        id: "cafm-ch-4",
        chapterNumber: 4,
        sectionRef: "Section 4",
        title: "Capital Budgeting",
        subtitle: "Payback Period, Profitability Index, IRR, ARR, Desirability Factor & Net Present Value (NPV)",
        groups: [
          {
            title: "Investment Appraisal Techniques",
            items: [
              {
                num: 1,
                name: "Payback Period",
                expr: [LINE([F("Initial Investment", "Net Cash Flow")])],
                searchText: "Payback Period Initial Investment Net Cash Flow"
              },
              {
                num: 2,
                name: "Profitability Index",
                expr: [LINE([F("Sum of discounted Inflow", "Sum of Discounted Outflow")])],
                searchText: "Profitability Index Sum of discounted Inflow Sum of Discounted Outflow"
              },
              {
                num: 3,
                name: "Internal Rate of Return (IRR)",
                expr: [
                  LINE([
                    T("Lower rate + "),
                    F("NPV at Lower rate", "NPV at Lower rate − NPV at upper rate"),
                    T(" × (Higher rate − Lower rate)")
                  ])
                ],
                searchText: "Internal Rate of Return IRR Lower rate NPV at Lower rate NPV at upper rate Higher rate"
              },
              {
                num: 4,
                name: "Accounting (Book) Rate of Return",
                expr: [LINE([F("Average annual net income", "Investment")])],
                searchText: "Accounting Book Rate of Return Average annual net income Investment"
              },
              {
                num: 5,
                name: "Desirability Factor / Profitability Index",
                expr: [LINE([F("Sum of discounted cash in flows", "Initial cash outlay OR Total discounted cash outflow")])],
                searchText: "Desirability Factor Profitability Index Sum of discounted cash in flows Initial cash outlay Total discounted cash outflow"
              },
              {
                num: 6,
                name: "Net Present Value (NPV) Technique",
                expr: [LINE([T("PV of net cash flow − Total net initial investment")])],
                searchText: "Net Present Value NPV Technique PV of net cash flow Total net initial investment"
              }
            ]
          }
        ]
      },
      {
        id: "cafm-ch-5",
        chapterNumber: 5,
        sectionRef: "Section 5",
        title: "Dividend Decision",
        subtitle: "Walter Model and Gordon Model Valuation Formulas",
        groups: [
          {
            title: "Dividend Valuation Models",
            items: [
              {
                num: 1,
                name: "Walter Model — Market Price of share",
                expr: [
                  LINE([
                    T("Market Price of share = "),
                    F([T("D + "), F("r", "kₑ"), T(" (E − D)")], [T("kₑ")])
                  ])
                ],
                notes: [
                  "D = Dividend per share",
                  "r = Internal rate of return of the firm",
                  "kₑ = Cost of equity / Equity capitalisation rate",
                  "E = Earning"
                ],
                searchText: "Walter Model Market Price of share D r ke E Dividend per share Internal rate of return Cost of equity Equity capitalisation rate Earning"
              },
              {
                num: 2,
                name: "Gordon Model — Price per share",
                expr: [LINE([F("Earning per share × (1 − retention ratio)", "kₑ − Growth Rate")])],
                notes: [
                  "retention ratio = proportion of earnings retained (b)",
                  "Growth Rate = b × r (where r = internal rate of return)",
                  "kₑ = Cost of equity capital"
                ],
                searchText: "Gordon Model Price per share Earning per share retention ratio ke Growth Rate b r internal rate of return Cost of equity capital"
              }
            ]
          }
        ]
      },
      {
        id: "cafm-ch-6",
        chapterNumber: 6,
        sectionRef: "Corporate Accounting",
        kind: "journal",
        title: "Accounting for Share Capital",
        subtitle: "Complete Journal Entries Revision Sheet (20 Topics & 10 Quick Revision Points)",
        groups: [
          {
            title: "1. Issue of Shares for Cash",
            items: [
              {
                num: 1,
                name: "A. Application Money Received",
                journalLines: [
                  { side: "Dr", text: "Bank A/c Dr." },
                  { side: "Cr", text: "To Share Application A/c" }
                ]
              },
              {
                num: 2,
                name: "B. Transfer of Application Money — (i) For amount due",
                journalLines: [
                  { side: "Dr", text: "Share Application A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" }
                ]
              },
              {
                num: 3,
                name: "B. Transfer of Application Money — (ii) Excess application adjusted",
                journalLines: [
                  { side: "Dr", text: "Share Application A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" },
                  { side: "Cr", text: "To Share Allotment A/c" }
                ]
              },
              {
                num: 4,
                name: "B. Transfer of Application Money — (iii) Excess application refunded",
                journalLines: [
                  { side: "Dr", text: "Share Application A/c Dr." },
                  { side: "Cr", text: "To Bank A/c" }
                ]
              }
            ]
          },
          {
            title: "2. Allotment of Shares",
            items: [
              {
                num: 5,
                name: "A. Allotment becoming due",
                journalLines: [
                  { side: "Dr", text: "Share Allotment A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" }
                ]
              },
              {
                num: 6,
                name: "A. If premium is collected on allotment",
                journalLines: [
                  { side: "Dr", text: "Share Allotment A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" },
                  { side: "Cr", text: "To Securities Premium A/c" }
                ]
              },
              {
                num: 7,
                name: "B. Receipt of allotment",
                journalLines: [
                  { side: "Dr", text: "Bank A/c Dr." },
                  { side: "Cr", text: "To Share Allotment A/c" }
                ]
              }
            ]
          },
          {
            title: "3. Calls on Shares",
            items: [
              {
                num: 8,
                name: "A. First call due",
                journalLines: [
                  { side: "Dr", text: "Share First Call A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" }
                ]
              },
              {
                num: 9,
                name: "B. First call received",
                journalLines: [
                  { side: "Dr", text: "Bank A/c Dr." },
                  { side: "Cr", text: "To Share First Call A/c" }
                ]
              },
              {
                num: 10,
                name: "C. Final call due",
                journalLines: [
                  { side: "Dr", text: "Share Final Call A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" }
                ]
              },
              {
                num: 11,
                name: "D. Final call received",
                journalLines: [
                  { side: "Dr", text: "Bank A/c Dr." },
                  { side: "Cr", text: "To Share Final Call A/c" }
                ]
              }
            ]
          },
          {
            title: "4. Issue of Shares at Premium",
            items: [
              {
                num: 12,
                name: "A. Premium received with application",
                journalLines: [
                  { side: "Dr", text: "Bank A/c Dr." },
                  { side: "Cr", text: "To Share Application A/c" },
                  { side: "Cr", text: "To Securities Premium A/c" }
                ]
              },
              {
                num: 13,
                name: "B. Premium due on allotment",
                journalLines: [
                  { side: "Dr", text: "Share Allotment A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" },
                  { side: "Cr", text: "To Securities Premium A/c" }
                ]
              }
            ]
          },
          {
            title: "5. Issue of Shares at Discount",
            items: [
              {
                num: 14,
                name: "Allotment due with discount on issue",
                journalLines: [
                  { side: "Dr", text: "Share Allotment A/c Dr." },
                  { side: "Dr", text: "Discount on Issue of Shares A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" }
                ]
              }
            ]
          },
          {
            title: "6. Oversubscription",
            items: [
              {
                num: 15,
                name: "A. Excess application refunded",
                journalLines: [
                  { side: "Dr", text: "Share Application A/c Dr." },
                  { side: "Cr", text: "To Bank A/c" }
                ]
              },
              {
                num: 16,
                name: "B. Excess adjusted",
                journalLines: [
                  { side: "Dr", text: "Share Application A/c Dr." },
                  { side: "Cr", text: "To Share Allotment A/c" }
                ]
              }
            ]
          },
          {
            title: "7. Calls in Advance",
            items: [
              {
                num: 17,
                name: "A. Receipt",
                journalLines: [
                  { side: "Dr", text: "Bank A/c Dr." },
                  { side: "Cr", text: "To Calls in Advance A/c" }
                ]
              },
              {
                num: 18,
                name: "B. Adjustment",
                journalLines: [
                  { side: "Dr", text: "Calls in Advance A/c Dr." },
                  { side: "Cr", text: "To Relevant Call A/c" }
                ]
              },
              {
                num: 19,
                name: "C. Interest on calls in advance",
                journalLines: [
                  { side: "Dr", text: "Interest on Calls in Advance A/c Dr." },
                  { side: "Cr", text: "To Shareholder's A/c" }
                ]
              }
            ]
          },
          {
            title: "8. Calls in Arrears",
            items: [
              {
                num: 20,
                name: "A. Transfer",
                journalLines: [
                  { side: "Dr", text: "Calls in Arrears A/c Dr." },
                  { side: "Cr", text: "To Relevant Call A/c" }
                ]
              },
              {
                num: 21,
                name: "B. Receipt",
                journalLines: [
                  { side: "Dr", text: "Bank A/c Dr." },
                  { side: "Cr", text: "To Calls in Arrears A/c" }
                ]
              }
            ]
          },
          {
            title: "9. Forfeiture of Shares",
            items: [
              {
                num: 22,
                name: "A. Shares issued at par",
                journalLines: [
                  { side: "Dr", text: "Share Capital A/c Dr." },
                  { side: "Cr", text: "To Share Allotment A/c" },
                  { side: "Cr", text: "To Share Call A/c" },
                  { side: "Cr", text: "To Forfeited Shares A/c" }
                ]
              },
              {
                num: 23,
                name: "B. Shares issued at premium",
                journalLines: [
                  { side: "Dr", text: "Share Capital A/c Dr." },
                  { side: "Dr", text: "Securities Premium A/c Dr." },
                  { side: "Cr", text: "To Share Allotment A/c" },
                  { side: "Cr", text: "To Share Call A/c" },
                  { side: "Cr", text: "To Forfeited Shares A/c" }
                ]
              }
            ]
          },
          {
            title: "10. Reissue of Forfeited Shares",
            items: [
              {
                num: 24,
                name: "A. Reissue at par",
                journalLines: [
                  { side: "Dr", text: "Bank A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" }
                ]
              },
              {
                num: 25,
                name: "B. Reissue at premium",
                journalLines: [
                  { side: "Dr", text: "Bank A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" },
                  { side: "Cr", text: "To Securities Premium A/c" }
                ]
              },
              {
                num: 26,
                name: "C. Reissue at discount",
                journalLines: [
                  { side: "Dr", text: "Bank A/c Dr." },
                  { side: "Dr", text: "Forfeited Shares A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" }
                ]
              }
            ]
          },
          {
            title: "11. Transfer of Profit on Reissue",
            items: [
              {
                num: 27,
                name: "Transfer of profit on reissue to Capital Reserve",
                journalLines: [
                  { side: "Dr", text: "Forfeited Shares A/c Dr." },
                  { side: "Cr", text: "To Capital Reserve A/c" }
                ]
              }
            ]
          },
          {
            title: "12. Issue of Shares for Consideration Other Than Cash",
            items: [
              {
                num: 28,
                name: "A. Purchase of assets",
                journalLines: [
                  { side: "Dr", text: "Asset A/c Dr." },
                  { side: "Cr", text: "To Vendor A/c" }
                ]
              },
              {
                num: 29,
                name: "B. Issue of shares to vendor",
                journalLines: [
                  { side: "Dr", text: "Vendor A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" }
                ]
              }
            ]
          },
          {
            title: "13. Bonus Issue",
            items: [
              {
                num: 30,
                name: "A. Transfer from reserve",
                journalLines: [
                  { side: "Dr", text: "General Reserve A/c Dr." },
                  { side: "Dr", text: "Profit & Loss A/c Dr." },
                  { side: "Cr", text: "To Bonus to Shareholders A/c" }
                ]
              },
              {
                num: 31,
                name: "B. Issue of bonus shares",
                journalLines: [
                  { side: "Dr", text: "Bonus to Shareholders A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" }
                ]
              }
            ]
          },
          {
            title: "14. Buy-Back of Shares",
            items: [
              {
                num: 32,
                name: "A. Amount due",
                journalLines: [
                  { side: "Dr", text: "Equity Share Capital A/c Dr." },
                  { side: "Dr", text: "Premium on Buy-back A/c Dr." },
                  { side: "Cr", text: "To Equity Shareholders A/c" }
                ]
              },
              {
                num: 33,
                name: "B. Payment",
                journalLines: [
                  { side: "Dr", text: "Equity Shareholders A/c Dr." },
                  { side: "Cr", text: "To Bank A/c" }
                ]
              }
            ]
          },
          {
            title: "15. Redemption of Preference Shares",
            items: [
              {
                num: 34,
                name: "A. Redemption due",
                journalLines: [
                  { side: "Dr", text: "Preference Share Capital A/c Dr." },
                  { side: "Dr", text: "Premium on Redemption A/c Dr." },
                  { side: "Cr", text: "To Preference Shareholders A/c" }
                ]
              },
              {
                num: 35,
                name: "B. Payment",
                journalLines: [
                  { side: "Dr", text: "Preference Shareholders A/c Dr." },
                  { side: "Cr", text: "To Bank A/c" }
                ]
              }
            ]
          },
          {
            title: "16. Right Issue",
            items: [
              {
                num: 36,
                name: "Issue of right shares",
                journalLines: [
                  { side: "Dr", text: "Bank A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" }
                ]
              }
            ]
          },
          {
            title: "17. ESOP (Employee Stock Option Plan)",
            items: [
              {
                num: 37,
                name: "A. Grant of options",
                journalLines: [
                  { side: "Dr", text: "Employee Compensation Expense A/c Dr." },
                  { side: "Cr", text: "To Employee Stock Options Outstanding A/c" }
                ]
              },
              {
                num: 38,
                name: "B. Exercise of options",
                journalLines: [
                  { side: "Dr", text: "Bank A/c Dr." },
                  { side: "Dr", text: "Employee Stock Options Outstanding A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" },
                  { side: "Cr", text: "To Securities Premium A/c" }
                ]
              }
            ]
          },
          {
            title: "18. Sweat Equity Shares",
            items: [
              {
                num: 39,
                name: "Issue of sweat equity shares",
                journalLines: [
                  { side: "Dr", text: "Asset/Expense A/c Dr." },
                  { side: "Cr", text: "To Share Capital A/c" },
                  { side: "Cr", text: "To Securities Premium A/c" }
                ]
              }
            ]
          },
          {
            title: "19. Underwriting Commission",
            items: [
              {
                num: 40,
                name: "A. Commission due",
                journalLines: [
                  { side: "Dr", text: "Underwriting Commission A/c Dr." },
                  { side: "Cr", text: "To Underwriters A/c" }
                ]
              },
              {
                num: 41,
                name: "B. Payment",
                journalLines: [
                  { side: "Dr", text: "Underwriters A/c Dr." },
                  { side: "Cr", text: "To Bank A/c" }
                ]
              }
            ]
          },
          {
            title: "20. Issue Expenses Written Off",
            items: [
              {
                num: 42,
                name: "Writing off preliminary / issue expenses",
                journalLines: [
                  { side: "Dr", text: "Statement of Profit & Loss A/c Dr." },
                  { side: "Cr", text: "To Preliminary Expenses A/c" }
                ]
              }
            ]
          }
        ],
        quickRevisionPoints: [
          "Share Capital A/c is credited whenever capital increases.",
          "Securities Premium is a capital profit.",
          "Calls in Advance is a liability.",
          "Calls in Arrears is a debit balance.",
          "Discount on issue of shares is a capital loss.",
          "Profit on reissue is transferred to Capital Reserve.",
          "Maximum discount on reissue = amount forfeited.",
          "Bonus shares can be issued from free reserves.",
          "Buy-back reduces share capital.",
          "Premium on redemption must be properly provided."
        ]
      }
    ]
  };
})();
