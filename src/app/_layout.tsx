import { Stack, Slot, router } from 'expo-router';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';

router.setTransitionMode('always');

export default function RootLayout() {
  const { carregarSessao } = useAuthStore();
  useEffect(() => {
    carregarSessao();
  }, [carregarSessao]);

  return (
    <Stack>
      <Slot />
    </Stack>
  );
}
