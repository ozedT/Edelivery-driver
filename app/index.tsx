import { Redirect } from 'expo-router';

export default function Index() {
  // TODO: Vérifier si l'utilisateur est connecté
  const isAuthenticated = false;

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(auth)/welcome" />;
}
