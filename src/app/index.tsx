import { Redirect } from 'expo-router';

import { useAuth } from '@/contexts/AuthContext';

export default function Index() {
  const { status } = useAuth();

  if (status === 'carregando') return <Redirect href="/splash" />;
  if (status === 'logado') return <Redirect href="/inicio" />;
  return <Redirect href="/welcome" />;
}
