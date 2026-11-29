import { expect, Locator } from '@playwright/test';
import * as crypto from 'crypto';
import { UserData } from '../types/parabank';

export function makeUser(prefix = 'qa'): UserData {
  const uid = `${Date.now().toString().slice(-6)}${crypto.randomBytes(2).toString('hex')}`;
  return {
    firstName: 'Akshay',
    lastName: 'Tester',
    street: '22 MG Road',
    city: 'Pune',
    state: 'MH',
    zipCode: '411001',
    phone: '9876543210',
    ssn: `999-${uid.slice(0, 2)}-${uid.slice(2, 6)}`,
    username: `${prefix}_${uid}`,
    password: `Pass@${uid}`,
  };
}

// Convert dollar string or number to integer cents to avoid JS float errors (e.g. 0.1 + 0.2)
export function toCents(value: string | number): number {
  const num = typeof value === 'number'
    ? value
    : Number(value.replace(/[$,\s]/g, '').trim());

  if (Number.isNaN(num)) {
    throw new Error(`Invalid currency value: "${value}"`);
  }
  return Math.round(num * 100);
}

export function sumCents(values: number[]): number {
  return values.reduce((total, current) => total + current, 0);
}

// Dynamic polling wait for ParaBank AJAX dropdowns instead of waitForTimeout
export async function waitForDropdown(select: Locator, minOptions = 1): Promise<string[]> {
  await expect(select).toBeVisible();
  await expect
    .poll(async () => await select.locator('option').count(), { timeout: 15000 })
    .toBeGreaterThanOrEqual(minOptions);

  return await select.locator('option').evaluateAll((opts) =>
    opts.map((o) => (o as HTMLOptionElement).value).filter(Boolean)
  );
}

export function getDateOffset(days = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${mm}-${dd}-${d.getFullYear()}`;
}