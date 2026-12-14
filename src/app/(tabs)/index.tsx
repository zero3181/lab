import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AccountCard } from '@/components/AccountCard';
import { EmptyState } from '@/components/EmptyState';
import { accountMaturityISO, sortByMaturity, useAccounts } from '@/context/AccountsContext';
import { getDDay } from '@/utils/date';
import { formatManwon } from '@/utils/format';
import { calculateInterest } from '@/utils/interest';

export default function DashboardScreen() {
  const { accounts, loading } = useAccounts();
  const router = useRouter();

  const summary = useMemo(() => {
    return accounts.reduce(
      (acc, account) => {
        const result = calculateInterest(account);
        acc.principal += result.principal;
        acc.afterTaxInterest += result.afterTaxInterest;
        acc.maturityAmount += result.maturityAmount;
        return acc;
      },
      { principal: 0, afterTaxInterest: 0, maturityAmount: 0 }
    );
  }, [accounts]);

  const upcoming = useMemo(() => {
    return sortByMaturity(accounts).filter((a) => getDDay(accountMaturityISO(a)) >= 0).slice(0, 3);
  }, [accounts]);

  if (loading) {
    return <View style={styles.container} />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>총 계좌 {accounts.length}개</Text>
        <Text style={styles.summaryMain}>{formatManwon(summary.principal)}</Text>
        <Text style={styles.summarySub}>납입 원금 기준</Text>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <View>
            <Text style={styles.summarySmallLabel}>세후 예상 이자</Text>
            <Text style={styles.summarySmallValue}>{formatManwon(summary.afterTaxInterest)}</Text>
          </View>
          <View>
            <Text style={styles.summarySmallLabel}>만기 시 총 수령액</Text>
            <Text style={styles.summarySmallValue}>{formatManwon(summary.maturityAmount)}</Text>
          </View>
        </View>
      </View>

      <Pressable style={styles.addButton} onPress={() => router.push('/account/new')}>
        <Ionicons name="add-circle" size={20} color="#FFFFFF" />
        <Text style={styles.addButtonText}>새 풍차 계좌 추가</Text>
      </Pressable>

      <Text style={styles.sectionTitle}>다가오는 만기</Text>
      {accounts.length === 0 ? (
        <EmptyState />
      ) : upcoming.length === 0 ? (
        <Text style={styles.emptyText}>만기 예정인 계좌가 없어요</Text>
      ) : (
        upcoming.map((account) => <AccountCard key={account.id} account={account} />)
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  summaryCard: {
    backgroundColor: '#1B2559',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  summaryLabel: {
    color: '#AAB3D6',
    fontSize: 13,
    fontWeight: '600',
  },
  summaryMain: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    marginTop: 6,
  },
  summarySub: {
    color: '#AAB3D6',
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    marginVertical: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summarySmallLabel: {
    color: '#AAB3D6',
    fontSize: 12,
  },
  summarySmallValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#4C6FFF',
    borderRadius: 14,
    paddingVertical: 14,
    marginBottom: 24,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  emptyText: {
    color: '#9AA0A6',
    fontSize: 13,
  },
});
