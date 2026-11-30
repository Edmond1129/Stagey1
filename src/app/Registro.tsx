import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { registrarUsuario } from '../Services/Autenticacion';

export default function RegistroScreen() {
  const router = useRouter();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [registrado, setRegistrado] = useState(false);

  const handleRegistro = async () => {
    setErrorMsg('');

    if (!nombre.trim() || !correo.trim() || !password.trim()) {
      setErrorMsg('Por favor completa todos los campos.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    try {
      setCargando(true);
      await registrarUsuario(correo.trim(), password, nombre.trim(), 'user');
      setRegistrado(true);
    } catch (error: any) {
      setErrorMsg(error?.message || 'No se pudo completar el registro.');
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
            <Text style={styles.tituloFormulario}>Registro de Cuenta</Text>

            {registrado ? (
              <View style={styles.exitoBox}>
                <Text style={styles.textoExito}>
                  ¡Registro exitoso! Bienvenido a Stagey, {nombre}.
                </Text>
                <TouchableOpacity style={styles.btnRojo} onPress={() => router.back()}>
                  <Text style={styles.btnRojoTexto}>Ir al inicio</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                {errorMsg ? <Text style={styles.textoError}>{errorMsg}</Text> : null}

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Nombre completo:</Text>
                  <TextInput
                    style={styles.input}
                    value={nombre}
                    onChangeText={setNombre}
                    placeholder=" "
                    editable={!cargando}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Correo electrónico:</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={correo}
                    onChangeText={setCorreo}
                    placeholder="correo@ejemplo.com"
                    editable={!cargando}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Contraseña:</Text>
                  <TextInput
                    style={styles.input}
                    secureTextEntry={true}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Mínimo 6 caracteres"
                    editable={!cargando}
                  />
                </View>

                <TouchableOpacity
                  style={[styles.btnRojo, cargando && styles.btnDeshabilitado]}
                  onPress={handleRegistro}
                  disabled={cargando}
                >
                  {cargando ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.btnRojoTexto}>Registrarse</Text>
                  )}
                </TouchableOpacity>
              </>
            )}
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
  btnDeshabilitado: { opacity: 0.7 },
  btnRojoTexto: { color: '#fff', fontWeight: 'bold', fontSize: 14 },

  textoError: {
    color: '#c0392b',
    backgroundColor: '#fdecea',
    padding: 10,
    borderRadius: 4,
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '600',
  },

  exitoBox: { alignItems: 'center', gap: 15 },
  textoExito: { fontSize: 15, textAlign: 'center', color: '#27ae60', fontWeight: 'bold' },
});