import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="Inicio" />
      <Stack.Screen name="Registro" />
      <Stack.Screen name="Modificacion" />
      <Stack.Screen name="Cortina" />
      <Stack.Screen name="Apartados" />
      <Stack.Screen name="Informacion" />
    </Stack>
  );
}