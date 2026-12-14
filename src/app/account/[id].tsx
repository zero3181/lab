import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AccountForm } from '@/components/AccountForm';
import { DDayBadge } from '@/components/AccountCard';
import { accountMaturityISO, useAccounts } from '@/context/AccountsContext';
import { AccountInput } from '@/types/account';
import { formatDateKorean, getDDay } from '@/utils/date';
import { formatWon } from '@/utils/format';
import { calculateInterest } from '@/utils/interest';

export default function AccountDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { accounts, getAccount, updateAccount, removeAccount } = useAccounts();
  const router = useRouter();
  const [editing, setEditing] = useState(false);

  const account = getAccount(id);

  if (!account) {
    return (
      <View style={styles.notFound}>
        <Text>계좌를 찾을 수 없어요.</Text>
      </View>
    );
  }

  if (editing) {
    return (
      <AccountForm
        initialValue={account}
        existingCount={accounts.length}
        submitLabel="수정 완료"
        onSubmit={async (input: AccountInput) => {
          await updateAccount(account.id, input);
          setEditing(false);
        }}
      />
    );
  }

  const maturityISO = accountMaturityISO(account);
  const dDay = getDDay(maturityISO);
  const result = calculateInterest(account);

  const handleDelete = () => {
    Alert.alert('계좌 삭제', '이 계좌를 삭제할까요?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          await removeAccount(account.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: account.productName }} />

      <View style={[styles.headerCard, { backgroundColor: account.color }]}>
        <Text style={styles.headerBank}>{account.bankName}</Text>
        <Text style={styles.headerProduct}>{account.productName}</Text>
        <View style={styles.headerBottomRow}>
          <Text style={styles.headerMaturity}>만기 {formatDateKorean(maturityISO)}</Text>
          <DDayBadge dDay={dDay} />
        </View>
      </View>

      <Section title="기본 정보">
        <InfoRow label="계좌 유형" value={account.kind} />
        <InfoRow label={account.kind === '예금' ? '예치 원금' : '매월 납입액'} value={formatWon(account.amount)} />
        <InfoRow label="연 이자율" value={`${account.interestRate}%`} />
        <InfoRow label="이자 방식" value={account.interestMethod} />
        <InfoRow label="비과세" value={account.taxFree ? '예' : '아니요'} />
        <InfoRow label="가입일" value={formatDateKorean(account.startDate)} />
        <InfoRow label="가입 기간" value={`${account.termMonths}개월`} />
      </Section>

      <Section title="예상 수익">
        <InfoRow label="원금 총액" value={formatWon(result.principal)} />
        <InfoRow label="세전 이자" value={formatWon(result.interest)} />
        <InfoRow label="이자소득세" value={formatWon(result.taxAmount)} />
        <InfoRow label="세후 이자" value={formatWon(result.afterTaxInterest)} highlight />
        <InfoRow label="만기 수령액" value={formatWon(result.maturityAmount)} highlight />
      </Section>

      {account.memo ? (
        <Section title="메모">
          <Text style={styles.memoText}>{account.memo}</Text>
        </Section>
      ) : null}

      <View style={styles.actionRow}>
        <Pressable style={[styles.actionButton, styles.editButton]} onPress={() => setEditing(true)}>
          <Ionicons name="create-outline" size={18} color="#4C6FFF" />
          <Text style={styles.editButtonText}>수정</Text>
        </Pressable>
        <Pressable style={[styles.actionButton, styles.deleteButton]} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={18} color="#FF5D8F" />
          <Text style={styles.deleteButtonText}>삭제</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function InfoRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, highlight && styles.infoValueHighlight]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  content: {
    padding: 16,
    paddingBottom: 60,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCard: {
    borderRadius: 18,
    padding: 20,
    marginBottom: 16,
  },
  headerBank: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    fontWeight: '600',
  },
  headerProduct: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
  },
  headerBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  headerMaturity: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  infoLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  infoValueHighlight: {
    color: '#4C6FFF',
    fontWeight: '700',
  },
  memoText: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 14,
  },
  editButton: {
    backgroundColor: '#EEF1FF',
  },
  editButtonText: {
    color: '#4C6FFF',
    fontWeight: '700',
  },
  deleteButton: {
    backgroundColor: '#FFEFF3',
  },
  deleteButtonText: {
    color: '#FF5D8F',
    fontWeight: '700',
  },
});
