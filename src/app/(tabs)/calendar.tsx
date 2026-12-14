import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';

import { AccountCard } from '@/components/AccountCard';
import { EmptyState } from '@/components/EmptyState';
import { accountMaturityISO, sortByMaturity, useAccounts } from '@/context/AccountsContext';
import { formatYearMonth, todayISO } from '@/utils/date';
import { Account } from '@/types/account';

export default function CalendarScreen() {
  const { accounts } = useAccounts();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const markedDates = useMemo(() => {
    const marks: Record<string, { dots: { key: string; color: string }[]; selected?: boolean; selectedColor?: string }> = {};
    accounts.forEach((account) => {
      const date = accountMaturityISO(account);
      if (!marks[date]) {
        marks[date] = { dots: [] };
      }
      marks[date].dots.push({ key: account.id, color: account.color });
    });
    if (selectedDate) {
      marks[selectedDate] = {
        ...(marks[selectedDate] ?? { dots: [] }),
        selected: true,
        selectedColor: '#4C6FFF33',
      };
    }
    return marks;
  }, [accounts, selectedDate]);

  const groupedUpcoming = useMemo(() => {
    const sorted = sortByMaturity(accounts);
    const groups: { month: string; items: Account[] }[] = [];
    sorted.forEach((account) => {
      const date = accountMaturityISO(account);
      const month = formatYearMonth(date);
      const lastGroup = groups[groups.length - 1];
      if (lastGroup && lastGroup.month === month) {
        lastGroup.items.push(account);
      } else {
        groups.push({ month, items: [account] });
      }
    });
    return groups;
  }, [accounts]);

  const selectedAccounts = useMemo(() => {
    if (!selectedDate) return [];
    return accounts.filter((a) => accountMaturityISO(a) === selectedDate);
  }, [accounts, selectedDate]);

  return (
    <View style={styles.container}>
      <Calendar
        current={todayISO()}
        markingType="multi-dot"
        markedDates={markedDates}
        onDayPress={(day: DateData) => setSelectedDate((prev) => (prev === day.dateString ? null : day.dateString))}
        theme={{
          todayTextColor: '#4C6FFF',
          arrowColor: '#4C6FFF',
          selectedDayBackgroundColor: '#4C6FFF',
        }}
      />

      {selectedDate ? (
        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>{selectedDate} 만기 계좌</Text>
          <FlatList
            data={selectedAccounts}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => <AccountCard account={item} />}
            ListEmptyComponent={<Text style={styles.emptyText}>해당 날짜에 만기인 계좌가 없어요</Text>}
          />
        </View>
      ) : (
        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>전체 만기 일정</Text>
          {accounts.length === 0 ? (
            <EmptyState />
          ) : (
            <FlatList
              data={groupedUpcoming}
              keyExtractor={(item) => item.month}
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => (
                <View style={styles.group}>
                  <Text style={styles.groupTitle}>{item.month}</Text>
                  {item.items.map((account) => (
                    <AccountCard key={account.id} account={account} />
                  ))}
                </View>
              )}
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  listSection: {
    flex: 1,
    paddingTop: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    flexGrow: 1,
  },
  group: {
    marginBottom: 8,
  },
  groupTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7280',
    marginBottom: 8,
  },
  emptyText: {
    color: '#9AA0A6',
    fontSize: 13,
    paddingHorizontal: 16,
  },
});
