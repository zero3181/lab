import { isValid, parseISO } from 'date-fns';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { Account, AccountInput, AccountKind, InterestMethod } from '@/types/account';
import { todayISO } from '@/utils/date';
import { nextColor } from '@/utils/palette';

const TERM_PRESETS = [6, 12, 24, 36];

interface Props {
  initialValue?: Account;
  existingCount: number;
  submitLabel: string;
  onSubmit: (input: AccountInput) => void;
}

function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.segmentRow}>
      {options.map((opt) => (
        <Pressable
          key={opt}
          style={[styles.segmentButton, value === opt && styles.segmentButtonActive]}
          onPress={() => onChange(opt)}
        >
          <Text style={[styles.segmentText, value === opt && styles.segmentTextActive]}>{opt}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function AccountForm({ initialValue, existingCount, submitLabel, onSubmit }: Props) {
  const [bankName, setBankName] = useState(initialValue?.bankName ?? '');
  const [productName, setProductName] = useState(initialValue?.productName ?? '');
  const [kind, setKind] = useState<AccountKind>(initialValue?.kind ?? '적금');
  const [amount, setAmount] = useState(initialValue ? String(initialValue.amount) : '');
  const [interestRate, setInterestRate] = useState(initialValue ? String(initialValue.interestRate) : '');
  const [interestMethod, setInterestMethod] = useState<InterestMethod>(initialValue?.interestMethod ?? '단리');
  const [taxFree, setTaxFree] = useState(initialValue?.taxFree ?? false);
  const [startDate, setStartDate] = useState(initialValue?.startDate ?? todayISO());
  const [termMonths, setTermMonths] = useState(initialValue ? String(initialValue.termMonths) : '12');
  const [memo, setMemo] = useState(initialValue?.memo ?? '');

  const handleSubmit = () => {
    const amountNum = Number(amount);
    const rateNum = Number(interestRate);
    const termNum = Number(termMonths);

    if (!bankName.trim() || !productName.trim()) {
      Alert.alert('입력 확인', '은행명과 상품명을 입력해주세요.');
      return;
    }
    if (!amountNum || amountNum <= 0) {
      Alert.alert('입력 확인', '금액을 올바르게 입력해주세요.');
      return;
    }
    if (Number.isNaN(rateNum) || rateNum < 0) {
      Alert.alert('입력 확인', '이자율을 올바르게 입력해주세요.');
      return;
    }
    if (!termNum || termNum <= 0) {
      Alert.alert('입력 확인', '가입 기간(개월)을 올바르게 입력해주세요.');
      return;
    }
    if (!isValid(parseISO(startDate))) {
      Alert.alert('입력 확인', '가입일을 YYYY-MM-DD 형식으로 입력해주세요.');
      return;
    }

    onSubmit({
      bankName: bankName.trim(),
      productName: productName.trim(),
      kind,
      amount: amountNum,
      interestRate: rateNum,
      interestMethod,
      taxFree,
      startDate,
      termMonths: termNum,
      memo: memo.trim() || undefined,
      color: initialValue?.color ?? nextColor(existingCount),
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Field label="계좌 유형">
        <SegmentedControl options={['적금', '예금']} value={kind} onChange={setKind} />
      </Field>

      <Field label="은행명">
        <TextInput style={styles.input} placeholder="예: 신한은행" value={bankName} onChangeText={setBankName} />
      </Field>

      <Field label="상품명">
        <TextInput style={styles.input} placeholder="예: 청년희망적금" value={productName} onChangeText={setProductName} />
      </Field>

      <Field label={kind === '예금' ? '예치 원금 (원)' : '매월 납입액 (원)'}>
        <TextInput
          style={styles.input}
          placeholder="1000000"
          keyboardType="number-pad"
          value={amount}
          onChangeText={setAmount}
        />
      </Field>

      <Field label="연 이자율 (%)">
        <TextInput
          style={styles.input}
          placeholder="3.5"
          keyboardType="decimal-pad"
          value={interestRate}
          onChangeText={setInterestRate}
        />
      </Field>

      <Field label="이자 방식">
        <SegmentedControl options={['단리', '복리']} value={interestMethod} onChange={setInterestMethod} />
      </Field>

      <Field label="가입일 (YYYY-MM-DD)">
        <View style={styles.dateRow}>
          <TextInput
            style={[styles.input, styles.dateInput]}
            placeholder="2026-01-01"
            value={startDate}
            onChangeText={setStartDate}
          />
          <Pressable style={styles.todayButton} onPress={() => setStartDate(todayISO())}>
            <Text style={styles.todayButtonText}>오늘</Text>
          </Pressable>
        </View>
      </Field>

      <Field label="가입 기간 (개월)">
        <View style={styles.presetRow}>
          {TERM_PRESETS.map((preset) => (
            <Pressable
              key={preset}
              style={[styles.presetChip, termMonths === String(preset) && styles.presetChipActive]}
              onPress={() => setTermMonths(String(preset))}
            >
              <Text style={[styles.presetText, termMonths === String(preset) && styles.presetTextActive]}>
                {preset}개월
              </Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          style={styles.input}
          placeholder="12"
          keyboardType="number-pad"
          value={termMonths}
          onChangeText={setTermMonths}
        />
      </Field>

      <Field label="비과세 상품">
        <Switch value={taxFree} onValueChange={setTaxFree} />
      </Field>

      <Field label="메모 (선택)">
        <TextInput
          style={[styles.input, styles.memoInput]}
          placeholder="메모를 입력하세요"
          value={memo}
          onChangeText={setMemo}
          multiline
        />
      </Field>

      <Pressable style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitButtonText}>{submitLabel}</Text>
      </Pressable>
    </ScrollView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 20,
    paddingBottom: 60,
  },
  field: {
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
  },
  memoInput: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#F1F3F9',
    alignItems: 'center',
  },
  segmentButtonActive: {
    backgroundColor: '#4C6FFF',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  dateRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dateInput: {
    flex: 1,
  },
  todayButton: {
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#F1F3F9',
  },
  todayButtonText: {
    color: '#4C6FFF',
    fontWeight: '700',
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F1F3F9',
  },
  presetChipActive: {
    backgroundColor: '#4C6FFF',
  },
  presetText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  presetTextActive: {
    color: '#FFFFFF',
  },
  submitButton: {
    marginTop: 12,
    backgroundColor: '#4C6FFF',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
