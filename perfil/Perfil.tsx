import { router, useLocalSearchParams } from 'expo-router';
import { Button, StyleSheet, Text, View } from 'react-native';

export default function Pantalla3() {
  const params = useLocalSearchParams();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Perfil (Con Parámetros)</Text>
      <Text style={styles.sub}>Datos recibidos:</Text>
      <Text style={styles.param}>Usuario: {params.usuario || 'N/A'}</Text>
      <Text style={styles.param}>ID: {params.id || 'N/A'}</Text>
      <Button title="Regresar" onPress={() => router.back()} />
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  sub: { fontSize: 14, color: '#666', marginBottom: 10 },
  param: { fontSize: 16, fontWeight: '600', marginBottom: 20, color: '#007AFF' }
});