import { useRouter } from 'expo-router';
import React from 'react';

import { AccountForm } from '@/components/AccountForm';
import { useAccounts } from '@/context/AccountsContext';
import { AccountInput } from '@/types/account';

export default function NewAccountScreen() {
  const { accounts, addAccount } = useAccounts();
  const router = useRouter();

  const handleSubmit = async (input: AccountInput) => {
    await addAccount(input);
    router.back();
  };

  return <AccountForm submitLabel="계좌 추가하기" existingCount={accounts.length} onSubmit={handleSubmit} />;
}
