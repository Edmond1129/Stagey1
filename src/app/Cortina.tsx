import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useRouter } from 'expo-router';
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

export interface Comentario {
  id: string;
  usuario: string;
  estrellas: number;
  texto: string;
  fecha: string;
}

export default function CortinaScreen() {
  const router = useRouter();

  // Obra de ejemplo para la vista de Cortina
  const [obraCortina, setObraCortina] = useState({
    id: 101,
    titulo: "La Gran Noche en Cortina",
    categoria: "Musical Exclusivo",
    duracion: "2h 10m",
    costo: 520,
    imagenPrincipal: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400",
    galeria: [
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400",
      "https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?w=400",
      "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=400"
    ],
    descripcion: "Una obra exclusiva presentada detrás de la gran cortina roja, explorando los dramas y emociones ocultas de los artistas antes de salir al escenario principal.",
    asientosOcupados: ['A1', 'B3', 'C2'],
    comentarios: [
      { id: '1', usuario: 'Sofía L.', estrellas: 5, texto: 'Una puesta en escena íntima y maravillosa. ¡Imperdible!', fecha: '02/11/2026' }
    ]
  });

  const [imagenActiva, setImagenActiva] = useState(obraCortina.imagenPrincipal);
  const [asientosSeleccionados, setAsientosSeleccionados] = useState<string[]>([]);
  
  // Estados para comentarios
  const [nombreUsuario, setNombreUsuario] = useState('');
  const [textoComentario, setTextoComentario] = useState('');
  const [estrellas, setEstrellas] = useState(5);

  // Estados del Modal de Apartado
  const [modalVisible, setModalVisible] = useState(false);
  const [datosApartado, setDatosApartado] = useState({ cant: 0, total: 0, asientos: '' });

  // Manejo de asientos
  const toggleAsiento = (codigo: string) => {
    if (obraCortina.asientosOcupados.includes(codigo)) return;
    if (asientosSeleccionados.includes(codigo)) {
      setAsientosSeleccionados(asientosSeleccionados.filter(a => a !== codigo));
    } else {
      setAsientosSeleccionados([...asientosSeleccionados, codigo]);
    }
  };

  const apartarAsientosCortina = async () => {
    if (asientosSeleccionados.length === 0) {
      alert("Selecciona al menos un asiento en el mapa.");
      return;
    }

    const cant = asientosSeleccionados.length;
    const total = cant * obraCortina.costo;

    const nuevoApartado = {
      id: Date.now().toString(),
      titulo: obraCortina.titulo,
      cantidad: cant,
      asientos: asientosSeleccionados,
      total,
      fecha: new Date().toLocaleDateString()
    };

    try {
      const guardados = await AsyncStorage.getItem('@stagey_apartados');
      const lista = guardados ? JSON.parse(guardados) : [];
      lista.push(nuevoApartado);
      await AsyncStorage.setItem('@stagey_apartados', JSON.stringify(lista));

      // Actualizar ocupados
      setObraCortina({
        ...obraCortina,
        asientosOcupados: [...obraCortina.asientosOcupados, ...asientosSeleccionados]
      });

      setDatosApartado({ cant, total, asientos: asientosSeleccionados.join(', ') });
      setAsientosSeleccionados([]);
      setModalVisible(true);
    } catch (e) {
      alert("Error al guardar el apartado.");
    }
  };

  const enviarComentario = () => {
    if (!nombreUsuario || !textoComentario) {
      alert("Por favor completa tu nombre y comentario.");
      return;
    }

    const nuevoObj = {
      id: Date.now().toString(),
      usuario: nombreUsuario,
      estrellas,
      texto: textoComentario,
      fecha: new Date().toLocaleDateString()
    };

    setObraCortina({
      ...obraCortina,
      comentarios: [nuevoObj, ...obraCortina.comentarios]
    });

    setNombreUsuario('');
    setTextoComentario('');
    alert("¡Comentario publicado con éxito!");
  };

  const filas = ['A', 'B', 'C'];
  const columnas = [1, 2, 3, 4, 5, 6];

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#111111" />
        
        {/* Cabecera */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.btnVolver}>
            <Text style={styles.btnVolverTexto}>⬅ Volver</Text>
          </TouchableOpacity>
          <Text style={styles.logoText}>Stagey - Vista Cortina</Text>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          
          {/* Título y Precio */}
          <View style={styles.cardInfo}>
            <View style={styles.tituloRow}>
              <Text style={styles.tituloObra}>{obraCortina.titulo}</Text>
              <Text style={styles.precioTag}>${obraCortina.costo} MXN</Text>
            </View>

            {/* Imagen Principal y Tráiler */}
            <View style={styles.videoBox}>
              <Image source={{ uri: imagenActiva }} style={styles.imgPrincipal} />
              <View style={styles.playBadge}><Text style={{color: '#fff', fontWeight: 'bold'}}>▶ Ver Tráiler</Text></View>
            </View>

            {/* Galería */}
            <Text style={styles.sublabel}>Galería de imágenes:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.galeria}>
              {obraCortina.galeria.map((img, idx) => (
                <TouchableOpacity key={idx} onPress={() => setImagenActiva(img)}>
                  <Image source={{ uri: img }} style={[styles.thumb, imagenActiva === img && styles.thumbActive]} />
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.descripcion}>{obraCortina.descripcion}</Text>
            <Text style={styles.specs}>⏱️ Duración: {obraCortina.duracion} |  Categoría: {obraCortina.categoria}</Text>
          </View>

          {/* Sección de Selección de Asientos */}
          <View style={styles.cardInfo}>
            <Text style={styles.subtituloSeccion}>🪑 Apartado de Asientos (Cortina)</Text>
            
            <View style={styles.escenario}>
              <Text style={styles.escenarioText}>ESCENARIO</Text>
            </View>

            <View style={styles.leyenda}>
              <View style={styles.leyItem}><View style={[styles.cuadAsiento, {backgroundColor: '#e0e0e0'}]} /><Text style={styles.txtLey}>Libre</Text></View>
              <View style={styles.leyItem}><View style={[styles.cuadAsiento, {backgroundColor: '#e30613'}]} /><Text style={styles.txtLey}>Elegido</Text></View>
              <View style={styles.leyItem}><View style={[styles.cuadAsiento, {backgroundColor: '#555'}]} /><Text style={styles.txtLey}>Ocupado</Text></View>
            </View>

            <View style={styles.mapaAsientos}>
              {filas.map(fila => (
                <View key={fila} style={styles.fila}>
                  <Text style={styles.letraFila}>{fila}</Text>
                  {columnas.map(col => {
                    const codigo = `${fila}${col}`;
                    const ocupado = obraCortina.asientosOcupados.includes(codigo);
                    const seleccionado = asientosSeleccionados.includes(codigo);

                    return (
                      <TouchableOpacity
                        key={codigo}
                        disabled={ocupado}
                        style={[
                          styles.asientoBtn,
                          ocupado && styles.ocupado,
                          seleccionado && styles.seleccionado
                        ]}
                        onPress={() => toggleAsiento(codigo)}
                      >
                        <Text style={[styles.asientoTxt, (ocupado || seleccionado) && {color: '#fff'}]}>{col}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </View>

            <View style={styles.accionRow}>
              <View>
                <Text style={{fontSize: 12}}>Seleccionados:</Text>
                <Text style={{fontWeight: 'bold', color: '#e30613'}}>{asientosSeleccionados.join(', ') || 'Ninguno'}</Text>
              </View>
              <TouchableOpacity style={styles.btnApartar} onPress={apartarAsientosCortina}>
                <Text style={styles.btnTxt}>Confirmar Apartado</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Sección de Comentarios */}
          <View style={styles.cardInfo}>
            <Text style={styles.subtituloSeccion}>💬 Opiniones del público</Text>

            {obraCortina.comentarios.map(c => (
              <View key={c.id} style={styles.comentarioCard}>
                <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                  <Text style={{fontWeight: 'bold'}}>{c.usuario}</Text>
                  <Text style={{color: '#ff9900'}}>{'★'.repeat(c.estrellas)}</Text>
                </View>
                <Text style={{color: '#444', marginTop: 4}}>{c.texto}</Text>
                <Text style={{fontSize: 10, color: '#888', marginTop: 2}}>{c.fecha}</Text>
              </View>
            ))}

            {/* Formulario Comentario */}
            <View style={styles.formComentario}>
              <Text style={{fontWeight: 'bold', fontSize: 12}}>Escribe tu reseña:</Text>
              
              <Text style={styles.lbl}>Tu nombre:</Text>
              <TextInput style={styles.input} value={nombreUsuario} onChangeText={setNombreUsuario} />

              <Text style={styles.lbl}>Calificación:</Text>
              <View style={{flexDirection: 'row', gap: 5}}>
                {[1,2,3,4,5].map(n => (
                  <TouchableOpacity key={n} onPress={() => setEstrellas(n)}>
                    <Text style={{fontSize: 22, color: n <= estrellas ? '#ff9900' : '#ccc'}}>★</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.lbl}>Comentario:</Text>
              <TextInput style={[styles.input, {height: 50}]} multiline value={textoComentario} onChangeText={setTextoComentario} />

              <TouchableOpacity style={styles.btnComentar} onPress={enviarComentario}>
                <Text style={styles.btnTxt}>Publicar Comentario</Text>
              </TouchableOpacity>
            </View>
          </View>

        </ScrollView>

        {/* Modal de Exito */}
        <Modal visible={modalVisible} transparent={true} animationType="fade">
          <View style={styles.overlay}>
            <View style={styles.modalContent}>
              <Text style={{fontSize: 16, fontWeight: 'bold'}}>¡Lugares Apartados con Éxito!</Text>
              <Text style={{textAlign: 'center', marginVertical: 8}}>Asientos: {datosApartado.asientos}</Text>
              <Text style={{fontWeight: 'bold', color: '#e30613', marginBottom: 15}}>Total: ${datosApartado.total} MXN</Text>
              <TouchableOpacity style={styles.btnModal} onPress={() => setModalVisible(false)}>
                <Text style={styles.btnTxt}>Aceptar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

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
  cardInfo: { backgroundColor: '#fff', padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#e0e0e0', gap: 10 },
  tituloRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tituloObra: { fontSize: 18, fontWeight: 'bold', color: '#111' },
  precioTag: { fontSize: 14, fontWeight: 'bold', color: '#0066c0', backgroundColor: '#e8f4fd', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  
  videoBox: { width: '100%', height: 180, backgroundColor: '#000', borderRadius: 6, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  imgPrincipal: { width: '100%', height: '100%', opacity: 0.7 },
  playBadge: { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15 },

  sublabel: { fontSize: 12, fontWeight: 'bold', color: '#444' },
  galeria: { flexDirection: 'row' },
  thumb: { width: 50, height: 50, borderRadius: 4, marginRight: 8, borderWidth: 1, borderColor: '#ccc' },
  thumbActive: { borderColor: '#e30613', borderWidth: 2 },
  descripcion: { fontSize: 12, color: '#444', lineHeight: 18 },
  specs: { fontSize: 11, color: '#666', fontWeight: 'bold' },

  subtituloSeccion: { fontSize: 14, fontWeight: 'bold', color: '#111', borderBottomWidth: 1, borderColor: '#eee', paddingBottom: 4, marginBottom: 5 },
  escenario: { backgroundColor: '#333', padding: 4, alignItems: 'center', borderRadius: 4, marginBottom: 10 },
  escenarioText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  leyenda: { flexDirection: 'row', justifyContent: 'center', gap: 15, marginBottom: 10 },
  leyItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cuadAsiento: { width: 12, height: 12, borderRadius: 2 },
  txtLey: { fontSize: 10, color: '#666' },

  mapaAsientos: { gap: 6, alignItems: 'center', marginBottom: 15 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  letraFila: { fontWeight: 'bold', width: 15, fontSize: 12 },
  asientoBtn: { width: 30, height: 30, backgroundColor: '#e0e0e0', borderRadius: 4, justifyContent: 'center', alignItems: 'center' },
  seleccionado: { backgroundColor: '#e30613' },
  ocupado: { backgroundColor: '#555' },
  asientoTxt: { fontSize: 11, fontWeight: 'bold', color: '#333' },

  accionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderColor: '#eee', paddingTop: 10 },
  btnApartar: { backgroundColor: '#e30613', paddingVertical: 10, paddingHorizontal: 15, borderRadius: 4 },
  btnTxt: { color: '#fff', fontWeight: 'bold', fontSize: 12, textAlign: 'center' },

  comentarioCard: { backgroundColor: '#fafafa', padding: 10, borderRadius: 6, borderWidth: 1, borderColor: '#eee', marginBottom: 6 },
  formComentario: { backgroundColor: '#f9f9f9', padding: 10, borderRadius: 6, borderWidth: 1, borderColor: '#ddd', gap: 6, marginTop: 10 },
  lbl: { fontSize: 11, fontWeight: 'bold', color: '#444' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 4, padding: 6, fontSize: 12, backgroundColor: '#fff' },
  btnComentar: { backgroundColor: '#111', paddingVertical: 8, borderRadius: 4, marginTop: 5 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 8, width: '80%', maxWidth: 320, alignItems: 'center', gap: 10 },
  btnModal: { backgroundColor: '#e30613', paddingVertical: 8, paddingHorizontal: 20, borderRadius: 4 }
});