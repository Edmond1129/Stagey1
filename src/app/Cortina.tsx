import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { supabase } from '../Services/Supabase';

export interface Comentario {
  id: string;
  usuario: string;
  estrellas: number;
  texto: string;
  fecha: string;
  autorId?: string | null;
  autorEmail?: string | null;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const COMENTARIOS_INICIALES: Comentario[] = [
  {
    id: '1',
    usuario: 'Sofía L.',
    estrellas: 5,
    texto: 'Una puesta en escena íntima y maravillosa. ¡Imperdible!',
    fecha: '02/11/2026',
    autorId: null,
    autorEmail: null,
  },
];

const esRolAdministrador = (rolValor?: string | null): boolean => {
  const limpio = String(rolValor || '').trim().toLowerCase();
  return limpio === 'admin' || limpio === 'administrador';
};

const generarCodigosAsientos = (cantidadTotal: number): string[] => {
  const total = Math.max(1, Math.min(200, Number(cantidadTotal) || 18));
  const columnasPorFila = 6;
  const codigos: string[] = [];

  for (let i = 0; i < total; i++) {
    const indiceFila = Math.floor(i / columnasPorFila);
    const numColumna = (i % columnasPorFila) + 1;
    const letraFila =
      indiceFila < 26
        ? String.fromCharCode(65 + indiceFila)
        : `F${indiceFila + 1}`;
    codigos.push(`${letraFila}${numColumna}`);
  }

  return codigos;
};

export default function CortinaScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; titulo?: string }>();

  const claveEvento = String(params.id || params.titulo || '101');
  const storageKeyComentarios = `@stagey_comentarios_${claveEvento}`;
  const storageKeyOcupados = `@stagey_ocupados_${claveEvento}`;

  const [cargandoEvento, setCargandoEvento] = useState(true);
  const [usuarioActualId, setUsuarioActualId] = useState<string | null>(null);
  const [usuarioActualEmail, setUsuarioActualEmail] = useState<string | null>(null);
  const [esAdmin, setEsAdmin] = useState<boolean>(false);

  const [obraCortina, setObraCortina] = useState({
    id: params.id || '101',
    titulo: params.titulo || 'La Gran Noche en Cortina',
    categoria: 'concierto',
    lugar: 'Foro Principal Stagey',
    duracion: '2h 10m',
    costo: 520,
    totalLugares: 18,
    lugaresDisponibles: 18,
    imagenPrincipal:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400',
    galeria: [
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400',
      'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?w=400',
      'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=400',
    ],
    descripcion:
      'Una experiencia en vivo presentada en Stagey para disfrutar de música, escena y emociones en directo.',
    asientosOcupados: [] as string[],
    comentarios: COMENTARIOS_INICIALES,
  });

  const [imagenActiva, setImagenActiva] = useState(obraCortina.imagenPrincipal);
  const [asientosSeleccionados, setAsientosSeleccionados] = useState<string[]>([]);

  // Estados para comentarios
  const [nombreUsuario, setNombreUsuario] = useState('');
  const [textoComentario, setTextoComentario] = useState('');
  const [estrellas, setEstrellas] = useState(5);

  // Estados del Modal de Apartado
  const [modalVisible, setModalVisible] = useState(false);
  const [datosApartado, setDatosApartado] = useState({
    cant: 0,
    total: 0,
    asientos: '',
  });

  useEffect(() => {
    cargarUsuarioYRol();
  }, []);

  useEffect(() => {
    cargarDetalleEvento();
  }, [params.id, params.titulo]);

  const cargarUsuarioYRol = async () => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData?.session?.user || null;

      if (!user) {
        setUsuarioActualId(null);
        setUsuarioActualEmail(null);
        setEsAdmin(false);
        return;
      }

      setUsuarioActualId(user.id);
      setUsuarioActualEmail(user.email || null);

      const { data: perfil } = await supabase
        .from('profiles')
        .select('id, email, rol')
        .eq('id', user.id)
        .maybeSingle();

      setEsAdmin(Boolean(perfil && esRolAdministrador(perfil.rol)));
    } catch (e) {
      console.log('Error al cargar usuario/rol en Cortina:', e);
      setEsAdmin(false);
    }
  };

  const puedeEliminarComentario = (comentario: Comentario): boolean => {
    if (esAdmin) return true;
    if (!usuarioActualId && !usuarioActualEmail) return false;

    const coincideId =
      Boolean(comentario.autorId) &&
      Boolean(usuarioActualId) &&
      comentario.autorId === usuarioActualId;

    const coincideEmail =
      Boolean(comentario.autorEmail) &&
      Boolean(usuarioActualEmail) &&
      String(comentario.autorEmail).trim().toLowerCase() ===
        String(usuarioActualEmail).trim().toLowerCase();

    return coincideId || coincideEmail;
  };

  const cargarComentariosGuardados = async (): Promise<Comentario[]> => {
    try {
      const guardado = await AsyncStorage.getItem(storageKeyComentarios);
      if (guardado !== null) {
        const parsed = JSON.parse(guardado);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
      await AsyncStorage.setItem(
        storageKeyComentarios,
        JSON.stringify(COMENTARIOS_INICIALES)
      );
      return COMENTARIOS_INICIALES;
    } catch (e) {
      console.log('Error al cargar comentarios guardados:', e);
      return COMENTARIOS_INICIALES;
    }
  };

  const guardarComentariosEnStorage = async (lista: Comentario[]) => {
    try {
      await AsyncStorage.setItem(storageKeyComentarios, JSON.stringify(lista));
    } catch (e) {
      console.log('Error al guardar comentarios:', e);
    }
  };

  const cargarOcupadosGuardados = async (): Promise<string[]> => {
    try {
      const guardado = await AsyncStorage.getItem(storageKeyOcupados);
      if (guardado) {
        const parsed = JSON.parse(guardado);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
      return [];
    } catch (e) {
      console.log('Error al cargar asientos ocupados:', e);
      return [];
    }
  };

  const cargarDetalleEvento = async () => {
    try {
      setCargandoEvento(true);
      setAsientosSeleccionados([]);

      const [comentariosGuardados, ocupadosGuardados] = await Promise.all([
        cargarComentariosGuardados(),
        cargarOcupadosGuardados(),
      ]);

      if (params.id && UUID_REGEX.test(String(params.id))) {
        const { data, error } = await supabase
          .from('events')
          .select('*')
          .eq('id', String(params.id))
          .single();

        if (!error && data) {
          const img =
            data.imagen_url ||
            'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400';

          const galeriaActualizada = [
            img,
            'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?w=400',
            'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=400',
          ];

          const totalAsignado =
            Number(data.total_lugares) > 0 ? Number(data.total_lugares) : 18;
          const disponiblesBD =
            typeof data.lugares_disponibles === 'number'
              ? Math.max(0, Number(data.lugares_disponibles))
              : Math.max(0, totalAsignado - ocupadosGuardados.length);

          setObraCortina((prev) => ({
            ...prev,
            id: data.id,
            titulo: data.titulo,
            categoria: data.categoria || 'concierto',
            lugar: data.lugar || 'Foro Principal Stagey',
            costo: Number(data.precio_base) > 0 ? Number(data.precio_base) : 520,
            totalLugares: totalAsignado,
            lugaresDisponibles: disponiblesBD,
            imagenPrincipal: img,
            galeria: galeriaActualizada,
            descripcion:
              data.descripcion ||
              `Disfruta de ${data.titulo} en ${data.lugar || 'el recinto'}. Selecciona tus lugares y aparta tus entradas.`,
            asientosOcupados: ocupadosGuardados,
            comentarios: comentariosGuardados,
          }));
          setImagenActiva(img);
          return;
        }
      }

      setObraCortina((prev) => ({
        ...prev,
        id: params.id || prev.id,
        titulo: params.titulo ? String(params.titulo) : prev.titulo,
        asientosOcupados: ocupadosGuardados,
        lugaresDisponibles: Math.max(0, prev.totalLugares - ocupadosGuardados.length),
        comentarios: comentariosGuardados,
      }));
    } catch (e) {
      console.log('Error al cargar detalle del evento:', e);
    } finally {
      setCargandoEvento(false);
    }
  };

  const codigosAsientos = useMemo(
    () => generarCodigosAsientos(obraCortina.totalLugares),
    [obraCortina.totalLugares]
  );

  const toggleAsiento = (codigo: string) => {
    if (obraCortina.asientosOcupados.includes(codigo)) return;
    if (asientosSeleccionados.includes(codigo)) {
      setAsientosSeleccionados(asientosSeleccionados.filter((a) => a !== codigo));
    } else {
      setAsientosSeleccionados([...asientosSeleccionados, codigo]);
    }
  };

  const apartarAsientosCortina = async () => {
    if (asientosSeleccionados.length === 0) {
      Alert.alert('Sin asientos', 'Selecciona al menos un asiento en el mapa.');
      return;
    }

    const cant = asientosSeleccionados.length;
    const total = cant * obraCortina.costo;

    const nuevoApartado = {
      id: Date.now().toString(),
      eventId: obraCortina.id,
      titulo: obraCortina.titulo,
      cantidad: cant,
      asientos: asientosSeleccionados,
      total,
      fecha: new Date().toLocaleDateString(),
    };

    try {
      const guardados = await AsyncStorage.getItem('@stagey_apartados');
      const lista = guardados ? JSON.parse(guardados) : [];
      lista.push(nuevoApartado);
      await AsyncStorage.setItem('@stagey_apartados', JSON.stringify(lista));

      const nuevosOcupados = Array.from(
        new Set([...obraCortina.asientosOcupados, ...asientosSeleccionados])
      );
      await AsyncStorage.setItem(storageKeyOcupados, JSON.stringify(nuevosOcupados));

      const nuevosDisponibles = Math.max(
        0,
        obraCortina.totalLugares - nuevosOcupados.length
      );

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user && UUID_REGEX.test(String(obraCortina.id))) {
        await supabase.from('bookings').insert([
          {
            event_id: String(obraCortina.id),
            user_id: user.id,
            monto_total: total,
            estado_pago: 'pendiente',
            referencia_pago: `ASIENTOS: ${asientosSeleccionados.join(', ')}`,
          },
        ]);

        await supabase
          .from('events')
          .update({ lugares_disponibles: nuevosDisponibles })
          .eq('id', String(obraCortina.id));
      }

      setObraCortina({
        ...obraCortina,
        asientosOcupados: nuevosOcupados,
        lugaresDisponibles: nuevosDisponibles,
      });

      setDatosApartado({ cant, total, asientos: asientosSeleccionados.join(', ') });
      setAsientosSeleccionados([]);
      setModalVisible(true);
    } catch (e) {
      Alert.alert('Error', 'Error al guardar el apartado.');
    }
  };

  const enviarComentario = async () => {
    if (!nombreUsuario.trim() || !textoComentario.trim()) {
      Alert.alert('Campos incompletos', 'Por favor completa tu nombre y comentario.');
      return;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData?.session?.user || null;

    const nuevoObj: Comentario = {
      id: Date.now().toString(),
      usuario: nombreUsuario.trim(),
      estrellas,
      texto: textoComentario.trim(),
      fecha: new Date().toLocaleDateString(),
      autorId: user?.id ?? usuarioActualId ?? null,
      autorEmail: user?.email ?? usuarioActualEmail ?? null,
    };

    const actualizados = [nuevoObj, ...obraCortina.comentarios];
    setObraCortina({
      ...obraCortina,
      comentarios: actualizados,
    });
    await guardarComentariosEnStorage(actualizados);

    setNombreUsuario('');
    setTextoComentario('');
    Alert.alert('¡Listo!', '¡Comentario publicado y guardado!');
  };

  const eliminarComentario = async (comentario: Comentario) => {
    if (!puedeEliminarComentario(comentario)) {
      Alert.alert(
        'Sin permiso',
        'Solo el administrador o quien escribió este comentario puede eliminarlo.'
      );
      return;
    }

    const filtrados = obraCortina.comentarios.filter((c) => c.id !== comentario.id);
    setObraCortina({
      ...obraCortina,
      comentarios: filtrados,
    });
    await guardarComentariosEnStorage(filtrados);
  };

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

        {cargandoEvento ? (
          <ActivityIndicator size="large" color="#e30613" style={{ marginTop: 40 }} />
        ) : (
          <ScrollView contentContainerStyle={styles.body}>
            {/* Título y Precio */}
            <View style={styles.cardInfo}>
              <View style={styles.tituloRow}>
                <Text style={styles.tituloObra}>{obraCortina.titulo}</Text>
                <Text style={styles.precioTag}>${obraCortina.costo} MXN</Text>
              </View>

              {/* Imagen Principal */}
              <View style={styles.videoBox}>
                <Image source={{ uri: imagenActiva }} style={styles.imgPrincipal} />
                <View style={styles.playBadge}>
                  <Text style={{ color: '#fff', fontWeight: 'bold' }}>
                    {obraCortina.categoria.toUpperCase()}
                  </Text>
                </View>
              </View>

              {/* Galería */}
              <Text style={styles.sublabel}>Galería de imágenes:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.galeria}>
                {obraCortina.galeria.map((img, idx) => (
                  <TouchableOpacity key={idx} onPress={() => setImagenActiva(img)}>
                    <Image
                      source={{ uri: img }}
                      style={[styles.thumb, imagenActiva === img && styles.thumbActive]}
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.descripcion}>{obraCortina.descripcion}</Text>
              <Text style={styles.specs}>
                📍 Lugar: {obraCortina.lugar} | ⏱️ Duración: {obraCortina.duracion}
              </Text>
              <Text style={styles.specs}>
                🪑 Asientos asignados: {obraCortina.totalLugares} | Disponibles:{' '}
                {obraCortina.lugaresDisponibles}
              </Text>
            </View>

            {/* Sección de Selección de Asientos */}
            <View style={styles.cardInfo}>
              <Text style={styles.subtituloSeccion}>
                🪑 Apartado de Asientos ({obraCortina.totalLugares} asignados)
              </Text>

              <View style={styles.escenario}>
                <Text style={styles.escenarioText}>ESCENARIO</Text>
              </View>

              <View style={styles.leyenda}>
                <View style={styles.leyItem}>
                  <View style={[styles.cuadAsiento, { backgroundColor: '#e0e0e0' }]} />
                  <Text style={styles.txtLey}>Libre</Text>
                </View>
                <View style={styles.leyItem}>
                  <View style={[styles.cuadAsiento, { backgroundColor: '#e30613' }]} />
                  <Text style={styles.txtLey}>Elegido</Text>
                </View>
                <View style={styles.leyItem}>
                  <View style={[styles.cuadAsiento, { backgroundColor: '#555' }]} />
                  <Text style={styles.txtLey}>Ocupado</Text>
                </View>
              </View>

              <View style={styles.mapaAsientos}>
                {codigosAsientos.map((codigo) => {
                  const ocupado = obraCortina.asientosOcupados.includes(codigo);
                  const seleccionado = asientosSeleccionados.includes(codigo);

                  return (
                    <TouchableOpacity
                      key={codigo}
                      disabled={ocupado}
                      style={[
                        styles.asientoBtn,
                        ocupado && styles.ocupado,
                        seleccionado && styles.seleccionado,
                      ]}
                      onPress={() => toggleAsiento(codigo)}
                    >
                      <Text
                        style={[
                          styles.asientoTxt,
                          (ocupado || seleccionado) && { color: '#fff' },
                        ]}
                      >
                        {codigo}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.accionRow}>
                <View>
                  <Text style={{ fontSize: 12 }}>Seleccionados:</Text>
                  <Text style={{ fontWeight: 'bold', color: '#e30613' }}>
                    {asientosSeleccionados.join(', ') || 'Ninguno'}
                  </Text>
                </View>
                <TouchableOpacity style={styles.btnApartar} onPress={apartarAsientosCortina}>
                  <Text style={styles.btnTxt}>Confirmar Apartado</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Sección de Comentarios */}
            <View style={styles.cardInfo}>
              <Text style={styles.subtituloSeccion}>
                💬 Opiniones del público ({obraCortina.comentarios.length})
              </Text>

              {obraCortina.comentarios.length === 0 ? (
                <Text style={{ color: '#666', fontSize: 12, marginBottom: 6 }}>
                  Aún no hay comentarios. ¡Sé el primero en opinar!
                </Text>
              ) : (
                obraCortina.comentarios.map((c) => {
                  const permitidoEliminar = puedeEliminarComentario(c);

                  return (
                    <View key={c.id} style={styles.comentarioCard}>
                      <View style={styles.comentarioHeader}>
                        <View>
                          <Text style={{ fontWeight: 'bold' }}>{c.usuario}</Text>
                          <Text style={{ color: '#ff9900' }}>{'★'.repeat(c.estrellas)}</Text>
                        </View>
                        {permitidoEliminar && (
                          <TouchableOpacity
                            style={styles.btnEliminarComentario}
                            onPress={() => eliminarComentario(c)}
                          >
                            <Text style={styles.btnEliminarComentarioTxt}>Eliminar</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                      <Text style={{ color: '#444', marginTop: 4 }}>{c.texto}</Text>
                      <Text style={{ fontSize: 10, color: '#888', marginTop: 2 }}>
                        {c.fecha}
                      </Text>
                    </View>
                  );
                })
              )}

              {/* Formulario Comentario */}
              <View style={styles.formComentario}>
                <Text style={{ fontWeight: 'bold', fontSize: 12 }}>Escribe tu reseña:</Text>

                <Text style={styles.lbl}>Tu nombre:</Text>
                <TextInput
                  style={styles.input}
                  value={nombreUsuario}
                  onChangeText={setNombreUsuario}
                />

                <Text style={styles.lbl}>Calificación:</Text>
                <View style={{ flexDirection: 'row', gap: 5 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <TouchableOpacity key={n} onPress={() => setEstrellas(n)}>
                      <Text
                        style={{
                          fontSize: 22,
                          color: n <= estrellas ? '#ff9900' : '#ccc',
                        }}
                      >
                        ★
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.lbl}>Comentario:</Text>
                <TextInput
                  style={[styles.input, { height: 50 }]}
                  multiline
                  value={textoComentario}
                  onChangeText={setTextoComentario}
                />

                <TouchableOpacity style={styles.btnComentar} onPress={enviarComentario}>
                  <Text style={styles.btnTxt}>Publicar Comentario</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        )}

        {/* Modal de Éxito */}
        <Modal visible={modalVisible} transparent={true} animationType="fade">
          <View style={styles.overlay}>
            <View style={styles.modalContent}>
              <Text style={{ fontSize: 16, fontWeight: 'bold' }}>
                ¡Lugares Apartados con Éxito!
              </Text>
              <Text style={{ textAlign: 'center', marginVertical: 8 }}>
                {obraCortina.titulo} — Asientos: {datosApartado.asientos}
              </Text>
              <Text style={{ fontWeight: 'bold', color: '#e30613', marginBottom: 15 }}>
                Total: ${datosApartado.total} MXN
              </Text>
              <TouchableOpacity
                style={styles.btnModal}
                onPress={() => setModalVisible(false)}
              >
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
  header: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
  },
  btnVolver: { marginRight: 15 },
  btnVolverTexto: { fontSize: 14, fontWeight: 'bold', color: '#e30613' },
  logoText: { fontSize: 18, fontWeight: '900', fontStyle: 'italic', color: '#111' },

  body: {
    padding: 15,
    gap: 15,
    maxWidth: 700,
    alignSelf: 'center',
    width: '100%',
  },
  cardInfo: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    gap: 10,
  },
  tituloRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  tituloObra: { fontSize: 18, fontWeight: 'bold', color: '#111', flex: 1 },
  precioTag: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0066c0',
    backgroundColor: '#e8f4fd',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },

  videoBox: {
    width: '100%',
    height: 180,
    backgroundColor: '#000',
    borderRadius: 6,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imgPrincipal: { width: '100%', height: '100%', opacity: 0.7 },
  playBadge: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },

  sublabel: { fontSize: 12, fontWeight: 'bold', color: '#444' },
  galeria: { flexDirection: 'row' },
  thumb: {
    width: 50,
    height: 50,
    borderRadius: 4,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  thumbActive: { borderColor: '#e30613', borderWidth: 2 },
  descripcion: { fontSize: 12, color: '#444', lineHeight: 18 },
  specs: { fontSize: 11, color: '#666', fontWeight: 'bold' },

  subtituloSeccion: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111',
    borderBottomWidth: 1,
    borderColor: '#eee',
    paddingBottom: 4,
    marginBottom: 5,
  },
  escenario: {
    backgroundColor: '#333',
    padding: 4,
    alignItems: 'center',
    borderRadius: 4,
    marginBottom: 10,
  },
  escenarioText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  leyenda: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15,
    marginBottom: 10,
  },
  leyItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cuadAsiento: { width: 12, height: 12, borderRadius: 2 },
  txtLey: { fontSize: 10, color: '#666' },

  mapaAsientos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 15,
  },
  asientoBtn: {
    minWidth: 42,
    height: 34,
    paddingHorizontal: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  seleccionado: { backgroundColor: '#e30613' },
  ocupado: { backgroundColor: '#555' },
  asientoTxt: { fontSize: 11, fontWeight: 'bold', color: '#333' },

  accionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: '#eee',
    paddingTop: 10,
  },
  btnApartar: {
    backgroundColor: '#e30613',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 4,
  },
  btnTxt: { color: '#fff', fontWeight: 'bold', fontSize: 12, textAlign: 'center' },

  comentarioCard: {
    backgroundColor: '#fafafa',
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#eee',
    marginBottom: 6,
  },
  comentarioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  btnEliminarComentario: {
    backgroundColor: '#333',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  btnEliminarComentarioTxt: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  formComentario: {
    backgroundColor: '#f9f9f9',
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
    gap: 6,
    marginTop: 10,
  },
  lbl: { fontSize: 11, fontWeight: 'bold', color: '#444' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 6,
    fontSize: 12,
    backgroundColor: '#fff',
  },
  btnComentar: {
    backgroundColor: '#111',
    paddingVertical: 8,
    borderRadius: 4,
    marginTop: 5,
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 8,
    width: '80%',
    maxWidth: 320,
    alignItems: 'center',
    gap: 10,
  },
  btnModal: {
    backgroundColor: '#e30613',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 4,
  },
});