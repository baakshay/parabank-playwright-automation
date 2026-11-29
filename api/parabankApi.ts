import { APIRequestContext, expect } from '@playwright/test';
import { Account, Customer, UserData } from '../types/parabank';

export class ParaBankApi {
  private readonly headers = { Accept: 'application/json' };

  constructor(private request: APIRequestContext) {}

  async cleanDb() {
    // Allow CI pipelines to skip global wipe when running in parallel
    if (process.env.SKIP_DB_RESET === 'true') return;

    const res = await this.request.post('/parabank/services/bank/cleanDB');
    expect(res.status()).toBe(204);
  }

  // ParaBank has no REST endpoint to create users, so we submit register.htm headlessly
  async registerUserHeadless(user: UserData) {
    const getRes = await this.request.get('/parabank/register.htm');
    expect(getRes.ok()).toBeTruthy();

    const postRes = await this.request.post('/parabank/register.htm', {
      form: {
        'customer.firstName': user.firstName,
        'customer.lastName': user.lastName,
        'customer.address.street': user.street,
        'customer.address.city': user.city,
        'customer.address.state': user.state,
        'customer.address.zipCode': user.zipCode,
        'customer.phoneNumber': user.phone,
        'customer.ssn': user.ssn,
        'customer.username': user.username,
        'customer.password': user.password,
        repeatedPassword: user.password,
      },
    });

    expect(postRes.status()).toBe(200);
    const body = await postRes.text();
    expect(body).toContain('Your account was created successfully');
  }

  async login(username: string, password: string): Promise<Customer> {
    const res = await this.request.get(
      `/parabank/services/bank/login/${encodeURIComponent(username)}/${encodeURIComponent(password)}`,
      { headers: this.headers }
    );
    expect(res.status()).toBe(200);
    return (await res.json()) as Customer;
  }

  async getAccounts(customerId: number): Promise<Account[]> {
    const res = await this.request.get(
      `/parabank/services/bank/customers/${customerId}/accounts`,
      { headers: this.headers }
    );
    expect(res.status()).toBe(200);
    return (await res.json()) as Account[];
  }

  async deposit(accountId: number, amount: number): Promise<string> {
    const res = await this.request.post(
      `/parabank/services/bank/deposit?accountId=${accountId}&amount=${amount.toFixed(2)}`,
      { headers: this.headers }
    );
    expect(res.status()).toBe(200);
    return await res.text();
  }

  async getTransactions(accountId: number): Promise<unknown> {
    const res = await this.request.get(
      `/parabank/services/bank/accounts/${accountId}/transactions`,
      { headers: this.headers }
    );
    expect(res.status()).toBe(200);
    return await res.json();
  }
}