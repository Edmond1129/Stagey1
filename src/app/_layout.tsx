import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Formulario Principal' }} />
      <Stack.Screen name="Verificado" options={{ title: 'Pantalla de Éxito' }} />
      <Stack.Screen name="Pantalla" options={{ title: 'Pantalla 1 (Push)' }} />
      <Stack.Screen name="Pantallas" options={{ title: 'Pantalla 2 (Replace)' }} />
      <Stack.Screen name="Perfil" options={{ title: 'Pantalla 3 (Con Parámetros)' }} />
    </Stack>
  );
}