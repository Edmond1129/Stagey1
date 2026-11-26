import { router } from 'expo-router';
import { Button, StyleSheet, Text, View } from 'react-native';

export default function Pantalla1() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Esta es la Pantalla 1</Text>
      <Text style={styles.sub}>Navegación realizada usando router.push()</Text>
      <Button title="Regresar" onPress={() => router.back()} />
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  sub: { fontSize: 14, color: '#666', marginBottom: 20 }
});