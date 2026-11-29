import { expect, Page } from '@playwright/test';
import { UserData } from '../types/parabank';

export class RegisterPage {
  constructor(private page: Page) {}

  async register(user: UserData) {
    await this.page.goto('/parabank/register.htm');
    await this.page.locator('[name="customer.firstName"]').fill(user.firstName);
    await this.page.locator('[name="customer.lastName"]').fill(user.lastName);
    await this.page.locator('[name="customer.address.street"]').fill(user.street);
    await this.page.locator('[name="customer.address.city"]').fill(user.city);
    await this.page.locator('[name="customer.address.state"]').fill(user.state);
    await this.page.locator('[name="customer.address.zipCode"]').fill(user.zipCode);
    await this.page.locator('[name="customer.phoneNumber"]').fill(user.phone);
    await this.page.locator('[name="customer.ssn"]').fill(user.ssn);
    await this.page.locator('[name="customer.username"]').fill(user.username);
    await this.page.locator('[name="customer.password"]').fill(user.password);
    await this.page.locator('[name="repeatedPassword"]').fill(user.password);

    await this.page.locator('input[value="Register"]').click();
    await expect(this.page.getByText('Your account was created successfully')).toBeVisible();
  }
}