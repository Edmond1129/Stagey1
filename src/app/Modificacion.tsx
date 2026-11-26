import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Image,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export interface TeatroNuevo {
  id: string;
  titulo: string;
  precio: number;
  imagen: string;
  video: string;
  asientosTotales: number;
}

export default function AgregarTeatroScreen() {
  const router = useRouter();
  
  const [titulo, setTitulo] = useState('');
  const [precio, setPrecio] = useState('');
  const [imagen, setImagen] = useState('');
  const [video, setVideo] = useState('');
  const [asientosTotales, setAsientosTotales] = useState('12');

  const [listaTeatros, setListaTeatros] = useState<TeatroNuevo[]>([]);

  useEffect(() => {
    cargarTeatros();
  }, []);

  const cargarTeatros = async () => {
    try {
      const guardados = await AsyncStorage.getItem('@stagey_teatros_personalizados');
      if (guardados) {
        setListaTeatros(JSON.parse(guardados));
      }
    } catch (e) {
      console.log("Error al cargar teatros", e);
    }
  };

  const guardarTeatro = async () => {
    if (!titulo || !precio || !imagen) {
      Alert.alert("Campos incompletos", "Por favor ingresa al menos el título, precio y URL de la imagen.");
      return;
    }

    const nuevoTeatro: TeatroNuevo = {
      id: Date.now().toString(),
      titulo,
      precio: parseFloat(precio) || 0,
      imagen,
      video: video || "https://www.youtube.com",
      asientosTotales: parseInt(asientosTotales, 10) || 12
    };

    try {
      const actualizados = [...listaTeatros, nuevoTeatro];
      await AsyncStorage.setItem('@stagey_teatros_personalizados', JSON.stringify(actualizados));
      setListaTeatros(actualizados);

      // Limpiar formulario
      setTitulo('');
      setPrecio('');
      setImagen('');
      setVideo('');
      setAsientosTotales('12');
      Alert.alert("¡Éxito!", "Nuevo teatro/obra agregado correctamente.");
    } catch (e) {
      Alert.alert("Error", "No se pudo guardar el teatro.");
    }
  };

  const eliminarTeatro = async (id: string) => {
    try {
      const filtrados = listaTeatros.filter(t => t.id !== id);
      await AsyncStorage.setItem('@stagey_teatros_personalizados', JSON.stringify(filtrados));
      setListaTeatros(filtrados);
    } catch (e) {
      Alert.alert("Error", "No se pudo eliminar.");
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
          <Text style={styles.logoText}>Stagey - Administrar Teatros</Text>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          
          {/* Formulario de Registro */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}> Agregar Nuevo Teatro / Obra</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nombre del Teatro u Obra:</Text>
              <TextInput style={styles.input} value={titulo} onChangeText={setTitulo} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Precio por Boleto (MXN):</Text>
              <TextInput style={styles.input} keyboardType="numeric" value={precio} onChangeText={setPrecio} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>URL de la Imagen:</Text>
              <TextInput style={styles.input} value={imagen} onChangeText={setImagen} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>URL del Video / Tráiler:</Text>
              <TextInput style={styles.input} value={video} onChangeText={setVideo} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Número total de Asientos:</Text>
              <TextInput style={styles.input} keyboardType="numeric" value={asientosTotales} onChangeText={setAsientosTotales} />
            </View>

            <TouchableOpacity style={styles.btnRojo} onPress={guardarTeatro}>
              <Text style={styles.btnRojoTexto}>Publicar Teatro</Text>
            </TouchableOpacity>
          </View>

          {/* Lista de Teatros Agregados con opción a eliminar */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📋 Teatros Publicados ({listaTeatros.length})</Text>

            {listaTeatros.length === 0 ? (
              <Text style={{color: '#666', fontSize: 12}}>No hay teatros personalizados agregados aún.</Text>
            ) : (
              listaTeatros.map(teatro => (
                <View key={teatro.id} style={styles.itemRow}>
                  <Image source={{ uri: teatro.imagen }} style={styles.thumbMini} />
                  <View style={{flex: 1, marginLeft: 10}}>
                    <Text style={styles.tituloItem}>{teatro.titulo}</Text>
                    <Text style={styles.precioItem}>${teatro.precio} MXN - Asientos: {teatro.asientosTotales}</Text>
                  </View>
                  <TouchableOpacity style={styles.btnEliminar} onPress={() => eliminarTeatro(teatro.id)}>
                    <Text style={{color: '#fff', fontSize: 11, fontWeight: 'bold'}}>Eliminar</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>

        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderColor: '#e0e0e0' },
  btnVolver: { marginRight: 15 },
  btnVolverTexto: { fontSize: 14, fontWeight: 'bold', color: '#e30613' },
  logoText: { fontSize: 18, fontWeight: '900', fontStyle: 'italic', color: '#111' },

  body: { padding: 15, gap: 15, maxWidth: 700, alignSelf: 'center', width: '100%' },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 8, borderWidth: 1, borderColor: '#e0e0e0', gap: 12 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#111', borderBottomWidth: 2, borderColor: '#e30613', paddingBottom: 6, marginBottom: 5 },

  inputGroup: { gap: 4 },
  label: { fontSize: 12, fontWeight: 'bold', color: '#333' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 4, padding: 8, fontSize: 13, backgroundColor: '#fafafa' },

  btnRojo: { backgroundColor: '#e30613', paddingVertical: 12, borderRadius: 4, alignItems: 'center', marginTop: 5 },
  btnRojoTexto: { color: '#fff', fontWeight: 'bold', fontSize: 13 },

  itemRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fafafa', padding: 8, borderRadius: 6, borderWidth: 1, borderColor: '#eee', marginBottom: 8 },
  thumbMini: { width: 50, height: 50, borderRadius: 4 },
  tituloItem: { fontSize: 13, fontWeight: 'bold', color: '#111' },
  precioItem: { fontSize: 11, color: '#e30613', fontWeight: 'bold' },
  btnEliminar: { backgroundColor: '#333', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 4 }
});