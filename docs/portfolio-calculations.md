# Portfolio calculations

The framework-independent calculators in `resources/js/lib/portfolio.ts` and
`app/Domain/Portfolio/PortfolioCalculator.php` mirror each other. Both consume
plain data and share the examples in `tests/fixtures/portfolio-cases.json`.

Percentages are checked in basis points (hundredths of a percent), and monetary
amounts are rounded to cents. Capital inputs must be between zero and
€100,000,000; confirming additionally requires positive capital, at least one
allocation, and an exact 100% total.

Weighted historical returns are illustrative and must be labeled simulated.
Project profit is also simulated and is the sum of target value minus invested
amount; projects without a target value are omitted from that sum. The project
profit definition remains subject to REM approval.
