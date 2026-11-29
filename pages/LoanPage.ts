import { expect, Page } from '@playwright/test';
import { waitForDropdown } from '../utils/helpers';

export class LoanPage {
  constructor(private page: Page) {}

  async applyLoan(amount: number, downPayment: number, fromAccId: string) {
    await this.page.goto('/parabank/requestloan.htm');

    const fromSelect = this.page.locator('#fromAccountId');
    await waitForDropdown(fromSelect, 1);

    await this.page.locator('#amount').fill(String(amount));
    await this.page.locator('#downPayment').fill(String(downPayment));
    await fromSelect.selectOption(fromAccId);

    await this.page.locator('input[value="Apply Now"]').click();

    await expect(this.page.locator('#loanStatus')).toBeVisible();
    const status = (await this.page.locator('#loanStatus').innerText()).trim();

    await expect(this.page.locator('#newAccountId')).toBeVisible();
    const loanAccId = (await this.page.locator('#newAccountId').innerText()).trim();

    return { status, loanAccId };
  }
}