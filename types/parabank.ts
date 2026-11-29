export interface UserData {
  firstName: string;
  lastName: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  ssn: string;
  username: string;
  password: string;
}

export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  phoneNumber: string;
  ssn: string;
}

export interface Account {
  id: number;
  customerId: number;
  type: string;
  balance: number;
}

export interface Transaction {
  id: number;
  accountId: number;
  type: 'Credit' | 'Debit';
  date: number;
  amount: number;
  description: string;
}

const TX_KEYS = ['id', 'accountId', 'type', 'date', 'amount', 'description'].sort();

export function assertTransactionSchema(item: unknown): asserts item is Transaction {
  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    throw new Error(`Expected transaction object, got: ${typeof item}`);
  }

  const obj = item as Record<string, unknown>;
  const actualKeys = Object.keys(obj).sort();

  if (JSON.stringify(actualKeys) !== JSON.stringify(TX_KEYS)) {
    throw new Error(`Schema keys mismatch. Expected [${TX_KEYS}], got [${actualKeys}]`);
  }

  if (typeof obj.id !== 'number') throw new Error('id must be a number');
  if (typeof obj.accountId !== 'number') throw new Error('accountId must be a number');
  if (obj.type !== 'Credit' && obj.type !== 'Debit') {
    throw new Error(`type must be Credit or Debit, got ${obj.type}`);
  }
  if (typeof obj.date !== 'number') throw new Error('date must be a timestamp number');
  if (typeof obj.amount !== 'number') throw new Error('amount must be a number');
  if (typeof obj.description !== 'string') throw new Error('description must be a string');
}