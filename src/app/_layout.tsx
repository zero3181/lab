import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AccountsProvider } from '@/context/AccountsContext';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AccountsProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShadowVisible: false }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="account/new" options={{ title: '계좌 추가', presentation: 'modal' }} />
            <Stack.Screen name="account/[id]" options={{ title: '계좌 상세' }} />
          </Stack>
        </AccountsProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
