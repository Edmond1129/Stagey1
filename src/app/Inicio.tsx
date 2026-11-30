import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { authService } from '../Services/Autenticacion';

export default function LoginScreen() {
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [mensajeEstado, setMensajeEstado] = useState('');

  const handleLogin = async () => {
    setMensajeEstado('Presionaste Ingresar...');

    if (!correo.trim() || !password.trim()) {
      setMensajeEstado('Por favor ingresa tu correo y contraseña.');
      return;
    }

    setCargando(true);
    setMensajeEstado('Conectando con Supabase...');

    try {
      const resultado = await authService.login(correo.trim(), password);
      console.log('Resultado login:', resultado);

      if (resultado?.success) {
        setMensajeEstado('¡Sesión iniciada! Redirigiendo...');
        router.replace('/');
      } else {
        setMensajeEstado(`Error: ${resultado?.error || 'Credenciales inválidas'}`);
      }
    } catch (e: any) {
      console.log('Error al iniciar sesión:', e);
      setMensajeEstado(`Excepción: ${e?.message || 'Error desconocido'}`);
    } finally {
      setCargando(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#111111" />

        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.btnVolver}>
            <Text style={styles.btnVolverTexto}>⬅ Volver</Text>
          </TouchableOpacity>
          <Text style={styles.logoText}>Stagey</Text>
        </View>

        <ScrollView contentContainerStyle={styles.formContainer}>
          <View style={styles.card}>
            <Text style={styles.tituloFormulario}>Iniciar Sesión</Text>

            {mensajeEstado ? (
              <Text style={styles.estadoTexto}>{mensajeEstado}</Text>
            ) : null}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Correo electrónico:</Text>
              <TextInput
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
                value={correo}
                onChangeText={setCorreo}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Contraseña:</Text>
              <TextInput
                style={styles.input}
                secureTextEntry={true}
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <TouchableOpacity
              style={[styles.btnRojo, cargando && { opacity: 0.7 }]}
              onPress={handleLogin}
              disabled={cargando}
            >
              <Text style={styles.btnRojoTexto}>
                {cargando ? 'Verificando...' : 'Ingresar'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/Registro')}
              style={styles.enlaceRegistro}
            >
              <Text style={styles.enlaceRegistroTexto}>
                ¿No tienes cuenta?{' '}
                <Text style={{ fontWeight: 'bold', color: '#e30613' }}>
                  Regístrate aquí
                </Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
  },
  btnVolver: { marginRight: 20 },
  btnVolverTexto: { fontSize: 14, fontWeight: 'bold', color: '#e30613' },
  logoText: { fontSize: 20, fontWeight: '900', fontStyle: 'italic', color: '#111' },
  formContainer: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: {
    backgroundColor: '#fff',
    width: '100%',
    maxWidth: 400,
    padding: 25,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    gap: 15,
  },
  tituloFormulario: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111',
    textAlign: 'center',
    marginBottom: 10,
  },
  estadoTexto: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#111',
    backgroundColor: '#fff3cd',
    padding: 10,
    borderRadius: 4,
    textAlign: 'center',
  },
  inputGroup: { gap: 6 },
  label: { fontSize: 13, fontWeight: 'bold', color: '#333' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: '#fafafa',
  },
  btnRojo: {
    backgroundColor: '#e30613',
    paddingVertical: 12,
    borderRadius: 4,
    alignItems: 'center',
    marginTop: 10,
  },
  btnRojoTexto: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  enlaceRegistro: { alignItems: 'center', marginTop: 10 },
  enlaceRegistroTexto: { fontSize: 12, color: '#555' },
});