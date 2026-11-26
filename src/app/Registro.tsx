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
    View
} from 'react-native';

export default function RegistroScreen() {
  const router = useRouter();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [registrado, setRegistrado] = useState(false);

  const handleRegistro = () => {
    if(!nombre || !correo || !password) {
      alert("Por favor completa todos los campos");
      return;
    }
    setRegistrado(true);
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
                <Text style={styles.textoExito}>¡Registro exitoso! Bienvenido a Stagey, {nombre}.</Text>
                <TouchableOpacity style={styles.btnRojo} onPress={() => router.back()}>
                  <Text style={styles.btnRojoTexto}>Ir al inicio</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Nombre completo:</Text>
                  <TextInput 
                    style={styles.input}
                    value={nombre}
                    onChangeText={setNombre}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Correo electrónico:</Text>
                  <TextInput 
                    style={styles.input}
                    keyboardType="email-address"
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

                <TouchableOpacity style={styles.btnRojo} onPress={handleRegistro}>
                  <Text style={styles.btnRojoTexto}>Registrarse</Text>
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
    borderColor: '#e0e0e0' 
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
    gap: 15 
  },
  tituloFormulario: { fontSize: 20, fontWeight: 'bold', color: '#111', textAlign: 'center', marginBottom: 10 },
  
  inputGroup: { gap: 6 },
  label: { fontSize: 13, fontWeight: 'bold', color: '#333' },
  input: { 
    borderWidth: 1, 
    borderColor: '#ccc', 
    borderRadius: 4, 
    paddingHorizontal: 10, 
    paddingVertical: 8, 
    fontSize: 14,
    backgroundColor: '#fafafa'
  },
  
  btnRojo: { 
    backgroundColor: '#e30613', 
    paddingVertical: 12, 
    borderRadius: 4, 
    alignItems: 'center',
    marginTop: 10 
  },
  btnRojoTexto: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  
  exitoBox: { alignItems: 'center', gap: 15 },
  textoExito: { fontSize: 15, textAlign: 'center', color: '#27ae60', fontWeight: 'bold' }
});