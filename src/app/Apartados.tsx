import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export interface ApartadoGuardado {
  id: string;
  titulo: string;
  cantidad: number;
  asientos?: string[];
  total: number;
  fecha: string;
}

export default function ApartadosScreen() {
  const router = useRouter();
  const [listaApartados, setListaApartados] = useState<ApartadoGuardado[]>([]);

  useEffect(() => {
    obtenerApartados();
  }, []);

  const obtenerApartados = async () => {
    try {
      const guardados = await AsyncStorage.getItem('@stagey_apartados');
      if (guardados) {
        setListaApartados(JSON.parse(guardados));
      }
    } catch (error) {
      console.log("Error al leer apartados", error);
    }
  };

  // Función para borrar un apartado individual
  const borrarApartado = async (id: string) => {
    try {
      const filtrados = listaApartados.filter(item => item.id !== id);
      await AsyncStorage.setItem('@stagey_apartados', JSON.stringify(filtrados));
      setListaApartados(filtrados);
    } catch (error) {
      Alert.alert("Error", "No se pudo eliminar el apartado.");
    }
  };

  // Función para modificar: redirige a cortina pasando el ID del apartado a editar
  const modificarApartado = (id: string) => {
    router.push({
      pathname: '/Cortina',
      params: { idApartadoEditar: id }
    });
  };

  const limpiarTodosApartados = async () => {
    try {
      await AsyncStorage.removeItem('@stagey_apartados');
      setListaApartados([]);
    } catch (error) {
      console.log("Error al limpiar apartados", error);
    }
  };

  const totalGeneral = listaApartados.reduce((acc, item) => acc + item.total, 0);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#111111" />
        
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.btnVolver}>
            <Text style={styles.btnVolverTexto}>⬅ Volver</Text>
          </TouchableOpacity>
          <Text style={styles.logoText}>Stagey - Mis Apartados</Text>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          {listaApartados.length === 0 ? (
            <View style={styles.vacioBox}>
              <Text style={styles.vacioTexto}>No tienes obras apartadas todavía.</Text>
              <TouchableOpacity style={styles.btnRojo} onPress={() => router.back()}>
                <Text style={styles.btnRojoTexto}>Explorar Obras</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {listaApartados.map((item) => (
                <View key={item.id} style={styles.cardApartado}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.obraTitulo}>{item.titulo}</Text>
                    <Text style={styles.infoTexto}>Boletos: <Text style={styles.bold}>{item.cantidad}</Text></Text>
                    {item.asientos && (
                      <Text style={styles.infoTexto}>Asientos: <Text style={styles.bold}>{item.asientos.join(', ')}</Text></Text>
                    )}
                    <Text style={styles.infoTexto}>Fecha: {item.fecha}</Text>
                    <Text style={styles.precioTotal}>Total: ${item.total} MXN</Text>
                  </View>

                  {/* Botones de Modificar y Borrar */}
                  <View style={styles.botonesAccion}>
                    <TouchableOpacity 
                      style={styles.btnModificar} 
                      onPress={() => modificarApartado(item.id)}
                    >
                      <Text style={styles.btnTxtAccion}>Modificar Asientos</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={styles.btnBorrar} 
                      onPress={() => borrarApartado(item.id)}
                    >
                      <Text style={styles.btnTxtAccion}>Borrar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}

              <View style={styles.resumenBox}>
                <Text style={styles.resumenTotalText}>Total General: ${totalGeneral} MXN</Text>
                <TouchableOpacity style={styles.btnLimpiar} onPress={limpiarTodosApartados}>
                  <Text style={styles.btnLimpiarTexto}>Vaciar Todos los Apartados</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  bold: { fontWeight: 'bold' },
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
  logoText: { fontSize: 18, fontWeight: '900', fontStyle: 'italic', color: '#111' },
  
  body: { padding: 15, gap: 12, maxWidth: 700, alignSelf: 'center', width: '100%' },
  vacioBox: { alignItems: 'center', justifyContent: 'center', marginTop: 50, gap: 20 },
  vacioTexto: { fontSize: 15, color: '#666' },
  
  cardApartado: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10
  },
  obraTitulo: { fontSize: 15, fontWeight: 'bold', color: '#111', marginBottom: 4 },
  infoTexto: { fontSize: 12, color: '#555' },
  precioTotal: { fontSize: 13, fontWeight: 'bold', color: '#0066c0', marginTop: 4 },

  botonesAccion: { gap: 8, alignItems: 'flex-end' },
  btnModificar: { backgroundColor: '#ff9900', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 4 },
  btnBorrar: { backgroundColor: '#e30613', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 4 },
  btnTxtAccion: { color: '#fff', fontSize: 11, fontWeight: 'bold' },

  resumenBox: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
    gap: 15,
    marginTop: 10
  },
  resumenTotalText: { fontSize: 18, fontWeight: 'bold', color: '#e30613' },
  
  btnRojo: { backgroundColor: '#e30613', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 4 },
  btnRojoTexto: { color: '#fff', fontWeight: 'bold' },
  btnLimpiar: { backgroundColor: '#333', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 4 },
  btnLimpiarTexto: { color: '#fff', fontSize: 12, fontWeight: 'bold' }
});