# Architectural Decisions (DECISIONS.md)

## 1. State Contention on a Shared Sandbox
ParaBank is a shared demo environment where `cleanDB` resets data for everyone. If two CI workers run at the same time, they can hit username collisions or wipe each other's active test records.

How this framework handles it:
- **Unique user generation:** `makeUser()` builds usernames using the current timestamp plus random hex bytes (`hybrid_482910a3f1`), so parallel runs never clash on login or registration.
- **Optional DB reset guard:** `cleanDb()` checks `SKIP_DB_RESET=true`. In a shared CI pipeline, parallel workers can run with this flag enabled so they do not wipe sibling runs.
- **CI pipeline recommendation:** For real CI/CD, I would either serialize reset-heavy suites using a CI concurrency lock (e.g., GitHub Actions `concurrency` group) or run an isolated ParaBank Docker container per worker so every job has its own database.

## 2. Currency Handling & Floating-Point Precision
JavaScript uses IEEE-754 floating-point math, where adding decimals like `150 + 25.50 + 8.99` or `0.1 + 0.2` can introduce precision drift (`0.30000000000000004`).

How Scenario B avoids this:
- `toCents()` strips `$`, commas, and whitespace from scraped HTML table values and immediately converts them to integer cents via `Math.round(num * 100)`.
- All sums (`sumCents`) and balance deduction assertions (`balanceBefore - balanceAfter === parsedSumCents`) happen strictly on integers, keeping financial checks 100% exact without external math libraries.

## 3. API vs UI Boundary
- **API layer (setup and contract testing):** Database cleanup (`cleanDB`) runs over `APIRequestContext` so test setup stays fast. Scenario C runs completely headlessly over REST endpoints to validate backend parity and response schema without browser overhead.
- **UI layer (user workflows):** Registration, opening a Checking account, loan approval, fund transfers, and HTML table parsing run through the browser using strict Page Object Models. All async dropdown loads use `expect.poll` inside `waitForDropdown()` instead of static sleeps.