import { router } from 'expo-router';
import { Button, StyleSheet, Text, View } from 'react-native';

export default function ExitoScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>¡Validación Exitosa! Bienvenido a /exito</Text>
      <Button title="Volver al inicio" onPress={() => router.replace('/')} />
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  text: { fontSize: 18, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: 'green' }
});