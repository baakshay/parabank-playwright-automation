import { expect, Page } from '@playwright/test';
import { getDateOffset, toCents, waitForDropdown } from '../utils/helpers';

export interface TxRow {
  date: string;
  description: string;
  debitCents: number;
  creditCents: number;
}

export class TransactionsPage {
  constructor(private page: Page) {}

  async searchByDateRange(accId: string): Promise<TxRow[]> {
    await this.page.goto('/parabank/findtrans.htm');

    const accSelect = this.page.locator('#accountId');
    await waitForDropdown(accSelect, 1);
    await accSelect.selectOption(accId);

    await this.page.locator('#fromDate').fill(getDateOffset(-1));
    await this.page.locator('#toDate').fill(getDateOffset(1));
    await this.page.locator('#findByDateRange').click();

    const rows = this.page.locator('#transactionTable tbody tr');
    await expect(rows.first()).toBeVisible();

    const count = await rows.count();
    const result: TxRow[] = [];

    for (let i = 0; i < count; i++) {
      const cells = rows.nth(i).locator('td');
      const debitRaw = (await cells.nth(2).innerText()).trim();
      const creditRaw = (await cells.nth(3).innerText()).trim();

      result.push({
        date: (await cells.nth(0).innerText()).trim(),
        description: (await cells.nth(1).innerText()).trim(),
        debitCents: debitRaw ? toCents(debitRaw) : 0,
        creditCents: creditRaw ? toCents(creditRaw) : 0,
      });
    }

    return result;
  }
}