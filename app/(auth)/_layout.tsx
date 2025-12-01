import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="welcome" />
      <Stack.Screen name="verify" />
      <Stack.Screen name="register" />
      <Stack.Screen name="register-license" />
      <Stack.Screen name="register-experience" />
      <Stack.Screen name="register-documents" />
    </Stack>
  );
}
