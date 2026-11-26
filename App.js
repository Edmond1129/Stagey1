import { useState } from 'react';
import {
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

// Base de datos de obras de teatro (igual a tu estructura original)
const obrasTeatro = [
    {
        id: 1,
        titulo: "El Fantasma de la Ópera",
        categoria: "Musical",
        duracion: "2h 30m",
        costo: 480,
        imagen: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300",
        video: "https://www.youtube.com",
        descripcion: "Un enigmático genio musical enmascarado vive en los subterráneos del teatro de París, obsesionado con la joven soprano Christine Daaé."
    },
    {
        id: 2,
        titulo: "Los Miserables",
        categoria: "Drama",
        duracion: "3h 00m",
        costo: 550,
        imagen: "https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?w=300",
        video: "https://www.youtube.com",
        descripcion: "Una historia conmovedora sobre la redención humana, la justicia social y el amor en medio de la agitación de la Francia decimonónica."
    },
    {
        id: 3,
        titulo: "Comedia de Locos",
        categoria: "Comedia",
        duracion: "1h 45m",
        costo: 320,
        imagen: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=300",
        video: "https://www.youtube.com",
        descripcion: "Una disparatada comedia de enredos donde nada sale según lo planeado en la noche de estreno de la obra principal."
    },
    {
        id: 4,
        titulo: "Hamlet: Juicio Final",
        categoria: "Clasicos",
        duracion: "2h 15m",
        costo: 400,
        imagen: "https://images.unsplash.com/photo-1503095396549-807759245b35?w=300",
        video: "https://www.youtube.com",
        descripcion: "Una versión moderna de la obra cumbre de Shakespeare, explorando la psique humana, la traición y la venganza."
    }
];

export default function App() {
  const [obraSeleccionadaId, setObraSeleccionadaId] = useState(1);
  const [totalApartados, setTotalApartados] = useState(0);
  const [categoriaActiva, setCategoriaActiva] = useState('todas');
  const [textoBusqueda, setTextoBusqueda] = useState('');
  const [cantidadBoletos, setCantidadBoletos] = useState('1');
  
  // Estados del Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [datosModal, setDatosModal] = useState({ titulo: '', cant: 0, total: 0 });

  // Lógica de filtrado por categoría y buscador
  const obrasFiltradas = obrasTeatro.filter(obra => {
    const coincideCat = categoriaActiva === 'todas' || obra.categoria === categoriaActiva;
    const coincideTexto = obra.titulo.toLowerCase().includes(textoBusqueda.toLowerCase()) || 
                          obra.descripcion.toLowerCase().includes(textoBusqueda.toLowerCase());
    return coincideCat && coincideTexto;
  });

  const obraSeleccionada = obrasTeatro.find(o => o.id === obraSeleccionadaId) || obrasTeatro[0];

  // Acción de apartar boletos
  const manejarApartar = () => {
    const cant = parseInt(cantidadBoletos) || 1;
    const subtotal = cant * obraSeleccionada.costo;
    setTotalApartados(prev => prev + cant);

    setDatosModal({
      titulo: obraSeleccionada.titulo,
      cant,
      total: subtotal
    });
    setModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#111111" />

      {/* 1. Barra superior roja de alertas */}
      <View style={styles.topAlertBar}>
        <Text style={styles.topAlertText}>
          🎉 ¡FUNCIONES DISPONIBLES! Reserva con medidas de seguridad *Más info aquí
        </Text>
      </View>

      <View style={styles.subAlertBar}>
        <Text style={styles.subAlertText}>✅ <Text style={{fontWeight: 'bold'}}>ENVÍO GRATIS</Text> en abonos a partir de $500</Text>
        <Text style={styles.subAlertText}>✅ <Text style={{fontWeight: 'bold'}}>EXPRESS</Text> 48/72h</Text>
      </View>

      {/* 2. Cabecera principal estilo tienda */}
      <View style={styles.mainHeader}>
        <View style={styles.headerContainer}>
          
          {/* Logo */}
          <View style={styles.logoBox}>
            <Text style={styles.logoIcon}>🎭</Text>
            <Text style={styles.logoText}>Stagey</Text>
          </View>

          {/* Buscador */}
          <View style={styles.searchBox}>
            <TextInput 
              style={styles.searchInput}
              placeholder="Buscar obras, géneros..."
              placeholderTextColor="#888"
              value={textoBusqueda}
              onChangeText={setTextoBusqueda}
            />
            <TouchableOpacity style={styles.searchBtn}>
              <Text style={{color: '#fff'}}>🔍</Text>
            </TouchableOpacity>
          </View>

          {/* Acciones de usuario */}
          <View style={styles.userActions}>
            <TouchableOpacity style={styles.cartBtn}>
              <Text style={styles.cartBtnText}>🛒 Apartados ({totalApartados})</Text>
            </TouchableOpacity>
          </View>

        </View>

        {/* Menú de navegación secundario */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subNav}>
          <TouchableOpacity style={styles.navLeftDropdownBtn}>
            <Text style={{color: '#fff', fontWeight: 'bold'}}>☰ Todas las categorías</Text>
          </TouchableOpacity>
          {['Estrenos Navideños', 'Ofertas', 'Musicales', 'Comedias', 'Dramas', 'Teatro Infantil'].map((gen, idx) => (
            <TouchableOpacity key={idx} style={styles.navLinkItem}>
              <Text style={styles.navLinkText}>{gen}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* 3. Contenedor principal (Sidebar Izquierda + Cuadro Grande Derecha) */}
      <ScrollView contentContainerStyle={styles.contentWrapper}>
        
        {/* Sidebar de Categorías y Obras (Izquierda) */}
        <View style={styles.sidebarCategorias}>
          <Text style={styles.sidebarTitle}>Categorías de Obras</Text>
          {[
            { label: 'Todas las obras', val: 'todas' },
            { label: 'Musicales', val: 'Musical' },
            { label: 'Dramas y Tragedias', val: 'Drama' },
            { label: 'Comedias', val: 'Comedia' },
            { label: 'Clásicos Contemporáneos', val: 'Clasicos' },
          ].map((cat) => (
            <TouchableOpacity 
              key={cat.val}
              style={[styles.catItem, categoriaActiva === cat.val && styles.catItemActive]}
              onPress={() => setCategoriaActiva(cat.val)}
            >
              <Text style={[styles.catItemText, categoriaActiva === cat.val && styles.catItemTextActive]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}

          <Text style={[styles.sidebarTitle, { marginTop: 25 }]}>Seleccionar Obra Directa</Text>
          <View style={styles.menuObrasLateral}>
            {obrasFiltradas.map(obra => (
              <TouchableOpacity
                key={obra.id}
                style={[
                  styles.obraMiniCard,
                  obra.id === obraSeleccionadaId && styles.obraMiniCardSeleccionada
                ]}
                onPress={() => setObraSeleccionadaId(obra.id)}
              >
                <Image source={{ uri: obra.imagen }} style={styles.miniImg} />
                <View style={styles.miniInfo}>
                  <Text style={styles.miniTitulo} numberOfLines={1}>{obra.titulo}</Text>
                  <Text style={styles.miniCosto}>${obra.costo} MXN</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Cuadro Grande de la Derecha (Detalles y apartado) */}
        <View style={styles.cuadroGrandeDerecha}>
          {obraSeleccionada && (
            <>
              <View style={styles.detalleHeader}>
                <Text style={styles.detalleTitulo}>{obraSeleccionada.titulo}</Text>
                <View style={styles.precioTagBox}>
                  <Text style={styles.precioTagText}>${obraSeleccionada.costo} MXN <Text style={{fontSize: 11}}>/ boleto</Text></Text>
                </View>
              </View>

              <View style={styles.detalleBody}>
                {/* Simulación de Video Box */}
                <View style={styles.videoBox}>
                  <Image source={{ uri: obraSeleccionada.imagen }} style={styles.videoPlaceholderImg} />
                  <View style={styles.playOverlay}><Text style={{fontSize: 30}}>▶️</Text></View>
                </View>

                <View style={styles.infoBox}>
                  <Text style={styles.infoDesc}><Text style={{fontWeight: 'bold'}}>Descripción:</Text> {obraSeleccionada.descripcion}</Text>
                  
                  <View style={styles.infoSpecs}>
                    <Text>🎭 <Text style={{fontWeight: 'bold'}}>Categoría:</Text> {obraSeleccionada.categoria}</Text>
                    <Text>⏱️ <Text style={{fontWeight: 'bold'}}>Duración:</Text> {obraSeleccionada.duracion}</Text>
                    <Text>🪑 <Text style={{fontWeight: 'bold'}}>Ubicación:</Text> Zona General Preferente</Text>
                  </View>
                </View>
              </View>

              {/* Sección de apartado */}
              <View style={styles.accionApartado}>
                <View style={styles.inputBoletosBox}>
                  <Text style={{fontWeight: 'bold', fontSize: 13}}>Cantidad de boletos:</Text>
                  <TextInput 
                    style={styles.inputBoletos}
                    keyboardType="numeric"
                    value={cantidadBoletos}
                    onChangeText={setCantidadBoletos}
                  />
                </View>

                <TouchableOpacity style={styles.btnRojo} onPress={manejarApartar}>
                  <Text style={styles.btnRojoTexto}>Apartar Obra</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>

      </ScrollView>

      {/* Modal de confirmación */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={{fontSize: 35, color: '#27ae60', textAlign: 'center'}}>✔</Text>
            <Text style={styles.modalTitulo}>¡Apartado Registrado con Éxito!</Text>
            <Text style={styles.modalTexto}>
              Has apartado con éxito <Text style={{fontWeight: 'bold'}}>{datosModal.cant}</Text> boleto(s) para <Text style={{fontWeight: 'bold'}}>{datosModal.titulo}</Text>.
            </Text>
            <Text style={styles.modalTotal}>Total a pagar: ${datosModal.total} MXN</Text>
            
            <TouchableOpacity 
              style={styles.btnRojo} 
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.btnRojoTexto}>Aceptar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  topAlertBar: { backgroundColor: '#e30613', padding: 8, alignItems: 'center' },
  topAlertText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  subAlertBar: { backgroundColor: '#fafafa', flexDirection: 'row', justifyContent: 'space-around', padding: 6, borderBottomWidth: 1, borderColor: '#e0e0e0' },
  subAlertText: { fontSize: 10, color: '#444' },
  
  mainHeader: { backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#e0e0e0' },
  headerContainer: { padding: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  logoBox: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  logoIcon: { fontSize: 20, color: '#e30613' },
  logoText: { fontSize: 20, fontWeight: '900', fontStyle: 'italic', color: '#111' },
  
  searchBox: { flex: 1, flexDirection: 'row', borderWidth: 2, borderColor: '#111', borderRadius: 4, marginHorizontal: 15, overflow: 'hidden' },
  searchInput: { flex: 1, paddingHorizontal: 10, paddingVertical: 6, fontSize: 12 },
  searchBtn: { backgroundColor: '#e30613', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 15 },
  
  userActions: { flexDirection: 'row', alignItems: 'center' },
  cartBtn: { backgroundColor: '#111', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 4 },
  cartBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 11 },

  subNav: { backgroundColor: '#111', flexDirection: 'row', height: 40 },
  navLeftDropdownBtn: { backgroundColor: '#e30613', paddingHorizontal: 15, justifyContent: 'center', height: '100%' },
  navLinkItem: { paddingHorizontal: 12, justifyContent: 'center' },
  navLinkText: { color: '#fff', fontSize: 11, fontWeight: '600' },

  contentWrapper: { padding: 12, flexDirection: 'row', gap: 15 },
  
  sidebarCategorias: { width: '35%', backgroundColor: '#fff', borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 6, padding: 10 },
  sidebarTitle: { fontSize: 12, fontWeight: 'bold', borderBottomWidth: 2, borderColor: '#e30613', paddingBottom: 4, marginBottom: 8, color: '#111' },
  
  catItem: { padding: 6, borderRadius: 4, marginBottom: 2 },
  catItemActive: { backgroundColor: '#f0f0f0' },
  catItemText: { fontSize: 11, color: '#666' },
  catItemTextActive: { color: '#111', fontWeight: 'bold' },

  menuObrasLateral: { gap: 6 },
  obraMiniCard: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 6, borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 4, backgroundColor: '#fff' },
  obraMiniCardSeleccionada: { borderColor: '#e30613', backgroundColor: '#fff9f9' },
  miniImg: { width: 35, height: 35, borderRadius: 3 },
  miniInfo: { flex: 1 },
  miniTitulo: { fontSize: 11, fontWeight: 'bold', color: '#111' },
  miniCosto: { fontSize: 10, color: '#e30613', fontWeight: 'bold' },

  cuadroGrandeDerecha: { flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 6, padding: 15 },
  detalleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', borderBottomWidth: 1, borderColor: '#e0e0e0', paddingBottom: 10, marginBottom: 12 },
  detalleTitulo: { fontSize: 15, fontWeight: 'bold', color: '#111', flex: 1 },
  precioTagBox: { backgroundColor: '#e8f4fd', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 15 },
  precioTagText: { color: '#0066c0', fontWeight: 'bold', fontSize: 13 },

  detalleBody: { gap: 12 },
  videoBox: { width: '100%', height: 160, backgroundColor: '#000', borderRadius: 6, overflow: 'hidden', justifyContent: 'center', alignItems: 'center', position: 'relative' },
  videoPlaceholderImg: { width: '100%', height: '100%', opacity: 0.6 },
  playOverlay: { position: 'absolute' },

  infoBox: { gap: 8 },
  infoDesc: { fontSize: 11, color: '#444', lineHeight: 16 },
  infoSpecs: { gap: 4, fontSize: 11, color: '#666' },

  accionApartado: { marginTop: 15, paddingTop: 12, borderTopWidth: 1, borderColor: '#e0e0e0', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inputBoletosBox: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  inputBoletos: { width: 50, padding: 6, textAlign: 'center', borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 4, fontSize: 13 },

  btnRojo: { backgroundColor: '#e30613', paddingVertical: 10, paddingHorizontal: 15, borderRadius: 4, alignItems: 'center' },
  btnRojoTexto: { color: '#fff', fontWeight: 'bold', fontSize: 12 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 8, width: '85%', maxWidth: 350, alignItems: 'center', gap: 12 },
  modalTitulo: { fontSize: 15, fontWeight: 'bold', textAlign: 'center', color: '#111' },
  modalTexto: { fontSize: 12, textAlign: 'center', color: '#444' },
  modalTotal: { fontSize: 13, fontWeight: 'bold', color: '#e30613' }
});