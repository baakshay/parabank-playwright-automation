import { test, expect, BrowserContext, Page } from '@playwright/test';
import { ParaBankApi } from '../api/parabankApi';
import { AdminPage } from '../pages/AdminPage';
import { RegisterPage } from '../pages/RegisterPage';
import { AccountsPage } from '../pages/AccountsPage';
import { LoanPage } from '../pages/LoanPage';
import { TransferPage } from '../pages/TransferPage';
import { TransactionsPage } from '../pages/TransactionsPage';
import { makeUser, sumCents, toCents } from '../utils/helpers';
import { UserData } from '../types/parabank';

test.describe.serial('ParaBank Hybrid UI & API Flows', () => {
  let context: BrowserContext;
  let page: Page;
  let user: UserData;
  let primaryAccId: string;
  let checkingAccId: string;

  test.beforeAll(async ({ browser, request }) => {
    const api = new ParaBankApi(request);
    await api.cleanDb();

    context = await browser.newContext();
    page = await context.newPage();

    const adminPage = new AdminPage(page);
    await adminPage.setLoanProviderWebService();

    user = makeUser('hybrid');
  });

  test.afterAll(async () => {
    await context.close();
  });

  test('Scenario A: Register user, open checking account, and verify approved loan deposit', async () => {
    const registerPage = new RegisterPage(page);
    const accountsPage = new AccountsPage(page);
    const loanPage = new LoanPage(page);

    await registerPage.register(user);

    const accIds = await accountsPage.getAccountIds();
    primaryAccId = accIds[0];

    checkingAccId = await accountsPage.openCheckingAccount(primaryAccId);
    expect(checkingAccId).not.toBe(primaryAccId);

    const loanAmount = 100;
    const downPayment = 20;
    const { status, loanAccId } = await loanPage.applyLoan(loanAmount, downPayment, primaryAccId);

    expect(status).toBe('Approved');
    expect(loanAccId).toMatch(/^\d+$/);

    const loanBalanceCents = await accountsPage.getBalanceCents(loanAccId);
    expect(loanBalanceCents).toBe(toCents(loanAmount));
  });

  test('Scenario B: Transfer multiple amounts and reconcile parsed transaction table', async () => {
    const accountsPage = new AccountsPage(page);
    const transferPage = new TransferPage(page);
    const txPage = new TransactionsPage(page);

    const amounts = [150, 25.5, 8.99];
    const expectedTotalCents = sumCents(amounts.map(toCents));

    const balanceBefore = await accountsPage.getBalanceCents(primaryAccId);
    const existingRows = await txPage.searchByDateRange(primaryAccId);
    const prevSentCount = existingRows.filter(
      (r) => r.description.includes('Funds Transfer Sent') && r.debitCents > 0
    ).length;

    for (const amt of amounts) {
      await transferPage.transfer(amt, primaryAccId, checkingAccId);
    }

    const balanceAfter = await accountsPage.getBalanceCents(primaryAccId);
    const updatedRows = await txPage.searchByDateRange(primaryAccId);

    const newTransfers = updatedRows
      .filter((r) => r.description.includes('Funds Transfer Sent') && r.debitCents > 0)
      .slice(prevSentCount);

    expect(newTransfers).toHaveLength(amounts.length);

    const parsedSumCents = sumCents(newTransfers.map((r) => r.debitCents));
    const actualDeductionCents = balanceBefore - balanceAfter;

    expect(parsedSumCents).toBe(expectedTotalCents);
    expect(actualDeductionCents).toBe(parsedSumCents);
  });
});