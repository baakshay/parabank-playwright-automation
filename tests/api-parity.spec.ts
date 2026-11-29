import { test, expect } from '@playwright/test';
import { ParaBankApi } from '../api/parabankApi';
import { assertTransactionSchema, Transaction } from '../types/parabank';
import { makeUser } from '../utils/helpers';

test.describe('ParaBank Headless API Parity', () => {
  test('Scenario C: Create user, deposit funds, and validate transaction schema strictly', async ({
    request,
  }) => {
    const api = new ParaBankApi(request);
    const user = makeUser('api');
    const depositAmount = 250.75;

    await api.registerUserHeadless(user);

    const customer = await api.login(user.username, user.password);
    expect(customer.firstName).toBe(user.firstName);

    const accounts = await api.getAccounts(customer.id);
    expect(accounts.length).toBeGreaterThanOrEqual(1);
    const accId = accounts[0].id;

    const depositMsg = await api.deposit(accId, depositAmount);
    expect(depositMsg).toContain(`Successfully deposited $${depositAmount.toFixed(2)}`);

    const rawTxList = await api.getTransactions(accId);
    expect(Array.isArray(rawTxList)).toBe(true);

    const transactions = rawTxList as unknown[];
    expect(transactions.length).toBeGreaterThanOrEqual(1);

    for (const tx of transactions) {
      assertTransactionSchema(tx);
    }

    const typedList = transactions as Transaction[];
    const match = typedList.find((t) => t.type === 'Credit' && t.amount === depositAmount);
    expect(match).toBeDefined();
    expect(match?.accountId).toBe(accId);
  });
});