import { expect, Page } from '@playwright/test';
import { toCents, waitForDropdown } from '../utils/helpers';

export class AccountsPage {
  constructor(private page: Page) {}

  async openOverview() {
    await this.page.goto('/parabank/overview.htm');
    await expect(this.page.locator('#accountTable tbody tr td a').first()).toBeVisible();
  }

  async getAccountIds(): Promise<string[]> {
    await this.openOverview();
    const links = this.page.locator('#accountTable tbody tr td:first-child a');
    const count = await links.count();
    const ids: string[] = [];

    for (let i = 0; i < count; i++) {
      ids.push((await links.nth(i).innerText()).trim());
    }
    return ids;
  }

  async getBalanceCents(accId: string): Promise<number> {
    await this.openOverview();
    const row = this.page.locator('#accountTable tbody tr', {
      has: this.page.locator('a', { hasText: new RegExp(`^${accId}$`) }),
    });
    await expect(row).toBeVisible();
    const balanceText = await row.locator('td').nth(1).innerText();
    return toCents(balanceText);
  }

  async openCheckingAccount(fromAccId: string): Promise<string> {
    await this.page.goto('/parabank/openaccount.htm');

    const typeSelect = this.page.locator('#type');
    await expect(typeSelect).toBeVisible();
    await typeSelect.selectOption({ label: 'CHECKING' });

    const fromSelect = this.page.locator('#fromAccountId');
    await waitForDropdown(fromSelect, 1);
    await fromSelect.selectOption(fromAccId);
    await expect(fromSelect).toHaveValue(fromAccId);

    await this.page.locator('input[value="Open New Account"]').click();
    const newIdLink = this.page.locator('#newAccountId');
    await expect(newIdLink).toBeVisible();

    return (await newIdLink.innerText()).trim();
  }
}