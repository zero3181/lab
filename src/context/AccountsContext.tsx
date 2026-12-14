import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

import { Account, AccountInput } from '@/types/account';
import { getMaturityDateISO } from '@/utils/date';

const STORAGE_KEY = 'pungcha-dolligi/accounts';

interface AccountsContextValue {
  accounts: Account[];
  loading: boolean;
  addAccount: (input: AccountInput) => Promise<void>;
  updateAccount: (id: string, input: AccountInput) => Promise<void>;
  removeAccount: (id: string) => Promise<void>;
  getAccount: (id: string) => Account | undefined;
}

const AccountsContext = createContext<AccountsContextValue | undefined>(undefined);

export function AccountsProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          setAccounts(JSON.parse(raw));
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persist = async (next: Account[]) => {
    setAccounts(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const addAccount = async (input: AccountInput) => {
    const account: Account = {
      ...input,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
    };
    await persist([...accounts, account]);
  };

  const updateAccount = async (id: string, input: AccountInput) => {
    const next = accounts.map((a) => (a.id === id ? { ...a, ...input } : a));
    await persist(next);
  };

  const removeAccount = async (id: string) => {
    await persist(accounts.filter((a) => a.id !== id));
  };

  const getAccount = (id: string) => accounts.find((a) => a.id === id);

  const value: AccountsContextValue = {
    accounts,
    loading,
    addAccount,
    updateAccount,
    removeAccount,
    getAccount,
  };

  return <AccountsContext.Provider value={value}>{children}</AccountsContext.Provider>;
}

export function useAccounts() {
  const ctx = useContext(AccountsContext);
  if (!ctx) {
    throw new Error('useAccounts must be used within AccountsProvider');
  }
  return ctx;
}

export function accountMaturityISO(account: Account) {
  return getMaturityDateISO(account.startDate, account.termMonths);
}

export function sortByMaturity(accounts: Account[]) {
  return [...accounts].sort((a, b) => accountMaturityISO(a).localeCompare(accountMaturityISO(b)));
}
