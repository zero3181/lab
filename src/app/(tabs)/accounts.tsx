import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { AccountCard } from '@/components/AccountCard';
import { EmptyState } from '@/components/EmptyState';
import { sortByMaturity, useAccounts } from '@/context/AccountsContext';
import { AccountKind } from '@/types/account';

type FilterKind = AccountKind | '전체';
const FILTERS: FilterKind[] = ['전체', '적금', '예금'];

export default function AccountsScreen() {
  const { accounts } = useAccounts();
  const router = useRouter();
  const [filter, setFilter] = useState<FilterKind>('전체');

  const filtered = useMemo(() => {
    const list = filter === '전체' ? accounts : accounts.filter((a) => a.kind === filter);
    return sortByMaturity(list);
  }, [accounts, filter]);

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <Pressable
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => <AccountCard account={item} />}
        ListEmptyComponent={<EmptyState message="조건에 맞는 계좌가 없어요" />}
      />

      <Pressable style={styles.fab} onPress={() => router.push('/account/new')}>
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
  },
  filterChipActive: {
    backgroundColor: '#4C6FFF',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
    flexGrow: 1,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4C6FFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
});
