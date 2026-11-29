import { expect, Page } from '@playwright/test';
import { waitForDropdown } from '../utils/helpers';

export class TransferPage {
  constructor(private page: Page) {}

  async transfer(amount: number, fromAccId: string, toAccId: string) {
    await this.page.goto('/parabank/transfer.htm');

    const fromSelect = this.page.locator('#fromAccountId');
    const toSelect = this.page.locator('#toAccountId');

    await waitForDropdown(fromSelect, 2);
    await waitForDropdown(toSelect, 2);

    await this.page.locator('#amount').fill(amount.toFixed(2));
    await fromSelect.selectOption(fromAccId);
    await toSelect.selectOption(toAccId);

    await this.page.locator('input[value="Transfer"]').click();
    await expect(this.page.getByRole('heading', { name: 'Transfer Complete!' })).toBeVisible();
  }
}