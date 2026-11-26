import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View
} from 'react-native';

export interface ObraTeatroResumen {
  id: number;
  titulo: string;
  categoria: string;
  imagen: string;
}

const obrasResumen: ObraTeatroResumen[] = [
  {
    id: 1,
    titulo: "El Fantasma de la Ópera",
    categoria: "Musical",
    imagen: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400"
  },
  {
    id: 2,
    titulo: "Los Miserables",
    categoria: "Drama",
    imagen: "https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?w=400"
  },
  {
    id: 3,
    titulo: "Comedia de Locos",
    categoria: "Comedia",
    imagen: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=400"
  },
  {
    id: 4,
    titulo: "Hamlet: Juicio Final",
    categoria: "Clasicos",
    imagen: "https://images.unsplash.com/photo-1503095396549-807759245b35?w=400"
  },
  {
    id: 5,
    titulo: "La Gran Noche en Cortina",
    categoria: "Musical Exclusivo",
    imagen: "https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?w=400"
  }
];

export default function StageyScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const esPantallaGrande = width > 768;

  const [totalApartados, setTotalApartados] = useState<number>(0);
  const [categoriaActiva, setCategoriaActiva] = useState<string>('todas');
  const [textoBusqueda, setTextoBusqueda] = useState<string>('');

  useEffect(() => {
    cargarApartadosGuardados();
  }, []);

  const cargarApartadosGuardados = async () => {
    try {
      const guardados = await AsyncStorage.getItem('@stagey_apartados');
      if (guardados) {
        const lista = JSON.parse(guardados);
        const sumaTotal = lista.reduce((acc: number, item: any) => acc + item.cantidad, 0);
        setTotalApartados(sumaTotal);
      }
    } catch (error) {
      console.log("Error al cargar apartados", error);
    }
  };

  const obrasFiltradas = obrasResumen.filter(obra => {
    const coincideCat = categoriaActiva === 'todas' || obra.categoria === categoriaActiva;
    const coincideTexto = obra.titulo.toLowerCase().includes(textoBusqueda.toLowerCase());
    return coincideCat && coincideTexto;
  });

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#111111" />

        <View style={styles.topAlertBar}>
          <Text style={styles.topAlertText}>🎉 ¡FUNCIONES DISPONIBLES! Reserva con todas las medidas de seguridad</Text>
        </View>

        <View style={styles.mainHeader}>
          <View style={styles.headerContainer}>
            <View style={styles.logoBox}>
              <Text style={styles.logoIcon}> </Text>
              <Text style={styles.logoText}>Stagey</Text>
            </View>

            <View style={styles.searchBox}>
              <TextInput 
                style={styles.searchInput}
                placeholder="Buscar obras..."
                placeholderTextColor="#888"
                value={textoBusqueda}
                onChangeText={setTextoBusqueda}
              />
              <TouchableOpacity style={styles.searchBtn}>
                <Text style={{color: '#fff'}}>🔍</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.userActions}>
              <TouchableOpacity style={styles.cartBtn} onPress={() => router.push('/Apartados')}>
                <Text style={styles.cartBtnText}>🛒 Apartados ({totalApartados})</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subNav}>
            <View style={styles.navLeftDropdownBtn}>
              <Text style={styles.navDropdownText}>☰ Categorías</Text>
            </View>
            <TouchableOpacity style={styles.navLinkItem} onPress={() => router.push('/Modificacion')}><Text style={styles.navLinkText}>Agregar</Text></TouchableOpacity>
            <TouchableOpacity style={styles.navLinkItem}><Text style={styles.navLinkText}>Estrenos</Text></TouchableOpacity>
            <TouchableOpacity style={styles.navLinkItem}><Text style={styles.navLinkText}>Musicales</Text></TouchableOpacity>
            <TouchableOpacity style={styles.navLinkItem}><Text style={styles.navLinkText}>Comedias</Text></TouchableOpacity>
            
            <TouchableOpacity style={styles.navLinkItemEspecial} onPress={() => router.push('/Registro')}>
              <Text style={styles.navLinkTextEspecial}>Registrarse</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navLinkItemEspecial} onPress={() => router.push('/Inicio')}>
              <Text style={styles.navLinkTextEspecial}>Iniciar Sesión</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navLinkItemEspecial} onPress={() => router.push('/Informacion')}>
              <Text style={styles.navLinkTextEspecial}>Más Información</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        <ScrollView contentContainerStyle={[styles.contentWrapper, esPantallaGrande && styles.contentWrapperWeb]}>
          
          {/* Panel Central con la lista de obras (solo nombre e imagen) */}
          <View style={styles.cuadroCatalogo}>
            <Text style={styles.tituloSeccion}>Catálogo de Obras de Teatro</Text>
            <Text style={styles.subtituloSeccion}>Selecciona una obra para ver su información y apartar tus asientos en Cortina.</Text>

            <View style={styles.gridObras}>
              {obrasFiltradas.map(obra => (
                <TouchableOpacity 
                  key={obra.id} 
                  style={styles.cardObra}
                  onPress={() => router.push('/Cortina')}
                >
                  <Image source={{ uri: obra.imagen }} style={styles.imagenObra} />
                  <View style={styles.overlayTitulo}>
                    <Text style={styles.nombreObraText}>{obra.titulo}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  topAlertBar: { backgroundColor: '#e30613', padding: 8, alignItems: 'center' },
  topAlertText: { color: '#fff', fontSize: 11, fontWeight: 'bold', textAlign: 'center' },
  
  mainHeader: { backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#e0e0e0' },
  headerContainer: { padding: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  logoBox: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  logoIcon: { fontSize: 20, color: '#e30613' },
  logoText: { fontSize: 20, fontWeight: '900', fontStyle: 'italic', color: '#111' },
  
  searchBox: { flex: 1, flexDirection: 'row', borderWidth: 2, borderColor: '#111', borderRadius: 4, overflow: 'hidden', maxWidth: 400 },
  searchInput: { flex: 1, paddingHorizontal: 10, paddingVertical: 6, fontSize: 12 },
  searchBtn: { backgroundColor: '#e30613', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 15 },

  userActions: { flexDirection: 'row', alignItems: 'center' },
  cartBtn: { backgroundColor: '#111', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 4 },
  cartBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },

  subNav: { backgroundColor: '#111', flexDirection: 'row', height: 42 },
  navLeftDropdownBtn: { backgroundColor: '#e30613', paddingHorizontal: 15, justifyContent: 'center', height: '100%' },
  navDropdownText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  navLinkItem: { paddingHorizontal: 12, justifyContent: 'center' },
  navLinkText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  navLinkItemEspecial: { paddingHorizontal: 12, justifyContent: 'center', backgroundColor: '#222', borderLeftWidth: 1, borderColor: '#333' },
  navLinkTextEspecial: { color: '#ff9900', fontSize: 12, fontWeight: 'bold' },

  contentWrapper: { padding: 15 },
  contentWrapperWeb: { maxWidth: 1100, alignSelf: 'center', width: '100%' },

  cuadroCatalogo: { backgroundColor: '#fff', padding: 20, borderRadius: 8, borderWidth: 1, borderColor: '#e0e0e0' },
  tituloSeccion: { fontSize: 18, fontWeight: 'bold', color: '#111', marginBottom: 4 },
  subtituloSeccion: { fontSize: 12, color: '#666', marginBottom: 20 },

  gridObras: { flexDirection: 'row', flexWrap: 'wrap', gap: 20, justifyContent: 'space-between' },
  cardObra: { width: '48%', backgroundColor: '#000', borderRadius: 8, overflow: 'hidden', marginBottom: 15, height: 220, position: 'relative' },
  imagenObra: { width: '100%', height: '100%', opacity: 0.75 },
  overlayTitulo: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.75)', padding: 12, alignItems: 'center' },
  nombreObraText: { color: '#fff', fontSize: 14, fontWeight: 'bold', textAlign: 'center' }
});