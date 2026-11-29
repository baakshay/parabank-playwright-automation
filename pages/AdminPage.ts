import { expect, Page } from '@playwright/test';

export class AdminPage {
  constructor(private page: Page) {}

  async setLoanProviderWebService() {
    await this.page.goto('/parabank/admin.htm');
    await expect(this.page.locator('#loanProvider')).toBeVisible();
    await this.page.locator('#loanProvider').selectOption({ label: 'Web Service' });
    await this.page.locator('input[value="Submit"]').click();
    await expect(this.page.getByText('Settings saved successfully.')).toBeVisible();
  }
}