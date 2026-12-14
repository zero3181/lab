import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Account } from '@/types/account';
import { formatDateKorean, getDDay } from '@/utils/date';
import { formatManwon } from '@/utils/format';
import { accountMaturityISO } from '@/context/AccountsContext';

export function AccountCard({ account }: { account: Account }) {
  const router = useRouter();
  const maturityISO = accountMaturityISO(account);
  const dDay = getDDay(maturityISO);

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => router.push(`/account/${account.id}`)}
    >
      <View style={[styles.stripe, { backgroundColor: account.color }]} />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.bank}>{account.bankName}</Text>
          <View style={styles.kindBadge}>
            <Text style={styles.kindBadgeText}>{account.kind}</Text>
          </View>
        </View>
        <Text style={styles.product} numberOfLines={1}>
          {account.productName}
        </Text>
        <View style={styles.bottomRow}>
          <Text style={styles.amount}>
            {account.kind === '예금' ? formatManwon(account.amount) : `월 ${formatManwon(account.amount)}`}
          </Text>
          <Text style={styles.rate}>연 {account.interestRate}%</Text>
        </View>
        <View style={styles.bottomRow}>
          <Text style={styles.maturity}>만기 {formatDateKorean(maturityISO)}</Text>
          <DDayBadge dDay={dDay} />
        </View>
      </View>
    </Pressable>
  );
}

export function DDayBadge({ dDay }: { dDay: number }) {
  const label = dDay === 0 ? 'D-DAY' : dDay > 0 ? `D-${dDay}` : `만기 지남`;
  const color = dDay < 0 ? '#9AA0A6' : dDay <= 30 ? '#FF5D8F' : '#4C6FFF';
  return (
    <View style={[styles.dDayBadge, { backgroundColor: `${color}1A` }]}>
      <Text style={[styles.dDayText, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  pressed: {
    opacity: 0.7,
  },
  stripe: {
    width: 6,
  },
  body: {
    flex: 1,
    padding: 14,
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bank: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  kindBadge: {
    backgroundColor: '#F1F3F9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  kindBadgeText: {
    fontSize: 11,
    color: '#4B5563',
    fontWeight: '600',
  },
  product: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  amount: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
  },
  rate: {
    fontSize: 13,
    color: '#4C6FFF',
    fontWeight: '600',
  },
  maturity: {
    fontSize: 12,
    color: '#9AA0A6',
  },
  dDayBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  dDayText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
