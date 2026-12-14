import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export function EmptyState({ message = '아직 등록된 계좌가 없어요' }: { message?: string }) {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Ionicons name="wallet-outline" size={48} color="#C7CBD1" />
      <Text style={styles.message}>{message}</Text>
      <Pressable style={styles.button} onPress={() => router.push('/account/new')}>
        <Text style={styles.buttonText}>+ 계좌 추가하기</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  message: {
    fontSize: 14,
    color: '#9AA0A6',
  },
  button: {
    marginTop: 8,
    backgroundColor: '#4C6FFF',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
