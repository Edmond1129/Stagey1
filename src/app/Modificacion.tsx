import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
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

export interface EventoSupabase {
  id: string;
  titulo: string;
  categoria: 'teatro' | 'concierto';
  lugar: string;
  fecha_hora: string;
  precio_base: number;
  imagen_url: string | null;
  total_lugares: number;
  lugares_disponibles: number;
}

const IMAGEN_RESPALDO =
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400';

const STORAGE_TAQUILLAS = '@stagey_numeros_taquilla';
const STORAGE_TAQUILLAS_USADAS = '@stagey_taquillas_usadas';
const STORAGE_TRANSFERENCIA = '@stagey_config_transferencia';

export default function ModificacionScreen() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const transferInputRef = useRef<HTMLInputElement | null>(null);

  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState<'concierto' | 'teatro'>('concierto');
  const [lugar, setLugar] = useState('');
  const [precio, setPrecio] = useState('');
  const [imagen, setImagen] = useState('');
  const [nombreArchivoLocal, setNombreArchivoLocal] = useState<string>('');
  const [asientosTotales, setAsientosTotales] = useState('12');

  // Números de taquilla
  const [nuevoNumeroTaquilla, setNuevoNumeroTaquilla] = useState('');
  const [numerosTaquilla, setNumerosTaquilla] = useState<string[]>([]);
  const [taquillasUsadas, setTaquillasUsadas] = useState<string[]>([]);

  // Datos de transferencia asignados por el admin
  const [numeroTransferencia, setNumeroTransferencia] = useState('');
  const [imagenTransferencia, setImagenTransferencia] = useState('');

  const [listaEventos, setListaEventos] = useState<EventoSupabase[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargarEventos();
    cargarConfiguracionPagos();
  }, []);

  const cargarConfiguracionPagos = async () => {
    try {
      const [taqRaw, usadasRaw, transfRaw] = await Promise.all([
        AsyncStorage.getItem(STORAGE_TAQUILLAS),
        AsyncStorage.getItem(STORAGE_TAQUILLAS_USADAS),
        AsyncStorage.getItem(STORAGE_TRANSFERENCIA),
      ]);

      if (taqRaw) {
        const parsed = JSON.parse(taqRaw);
        if (Array.isArray(parsed)) setNumerosTaquilla(parsed);
      }

      if (usadasRaw) {
        const parsedUsadas = JSON.parse(usadasRaw);
        if (Array.isArray(parsedUsadas)) setTaquillasUsadas(parsedUsadas);
      }

      if (transfRaw) {
        const parsedTransf = JSON.parse(transfRaw);
        setNumeroTransferencia(parsedTransf?.numero || '');
        setImagenTransferencia(parsedTransf?.imagen || '');
      }
    } catch (e) {
      console.log('Error al cargar configuración de pagos:', e);
    }
  };

  const agregarNumeroTaquilla = async () => {
    const limpio = nuevoNumeroTaquilla.trim();
    if (!limpio) {
      Alert.alert('Número vacío', 'Escribe un número de taquilla para agregar.');
      return;
    }

    if (numerosTaquilla.includes(limpio)) {
      Alert.alert('Duplicado', `El número de taquilla "${limpio}" ya está registrado.`);
      return;
    }

    const actualizada = [...numerosTaquilla, limpio];
    setNumerosTaquilla(actualizada);
    setNuevoNumeroTaquilla('');
    await AsyncStorage.setItem(STORAGE_TAQUILLAS, JSON.stringify(actualizada));
  };

  const quitarNumeroTaquilla = async (num: string) => {
    const filtrada = numerosTaquilla.filter((n) => n !== num);
    setNumerosTaquilla(filtrada);
    await AsyncStorage.setItem(STORAGE_TAQUILLAS, JSON.stringify(filtrada));
  };

  const guardarTransferenciaConfig = async () => {
    const config = {
      numero: numeroTransferencia.trim(),
      imagen: imagenTransferencia.trim(),
    };
    await AsyncStorage.setItem(STORAGE_TRANSFERENCIA, JSON.stringify(config));
    Alert.alert(
      'Transferencia guardada',
      'El número y la imagen de transferencia aparecerán en Apartados.'
    );
  };

  const manejarArchivoTransferencia = (event: any) => {
    const archivo = event?.target?.files?.[0];
    if (!archivo || !archivo.type?.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        setImagenTransferencia(reader.result);
        await AsyncStorage.setItem(
          STORAGE_TRANSFERENCIA,
          JSON.stringify({
            numero: numeroTransferencia.trim(),
            imagen: reader.result,
          })
        );
      }
    };
    reader.readAsDataURL(archivo);
  };

  const cargarEventos = async () => {
    try {
      setCargando(true);
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.log('Error al cargar eventos:', error.message);
        return;
      }

      setListaEventos((data as EventoSupabase[]) || []);
    } catch (e) {
      console.log('Excepción al cargar eventos:', e);
    } finally {
      setCargando(false);
    }
  };

  const abrirSelectorArchivoMaquina = () => {
    if (Platform.OS === 'web' && fileInputRef.current) {
      fileInputRef.current.click();
    } else {
      Alert.alert(
        'Seleccionar imagen',
        'Puedes pegar el enlace (URL) de la imagen directamente en el campo de texto.'
      );
    }
  };

  const manejarArchivoSeleccionado = (event: any) => {
    const archivo = event?.target?.files?.[0];
    if (!archivo) return;

    if (!archivo.type?.startsWith('image/')) {
      Alert.alert('Archivo no válido', 'Selecciona un archivo de imagen (JPG, PNG, WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagen(reader.result);
        setNombreArchivoLocal(archivo.name);
      }
    };
    reader.readAsDataURL(archivo);
  };

  const descargarImagenEnMaquina = async (urlOrigen?: string, nombreSugerido = 'imagen-evento') => {
    const origen = (urlOrigen || imagen || IMAGEN_RESPALDO).trim();
    if (!origen) return;

    if (Platform.OS !== 'web') {
      Alert.alert('Descarga', 'La descarga directa a archivo está disponible en la versión web.');
      return;
    }

    try {
      let hrefDescarga = origen;
      let extension = 'jpg';

      if (origen.startsWith('data:image/')) {
        const match = origen.match(/^data:image\/([a-zA-Z0-9+]+);base64,/);
        if (match?.[1]) {
          extension = match[1].replace('jpeg', 'jpg');
        }
      } else {
        const respuesta = await fetch(origen);
        const blob = await respuesta.blob();
        const tipo = blob.type || 'image/jpeg';
        extension = tipo.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
        hrefDescarga = URL.createObjectURL(blob);
      }

      const enlace = document.createElement('a');
      enlace.href = hrefDescarga;
      enlace.download = `${nombreSugerido}.${extension}`;
      document.body.appendChild(enlace);
      enlace.click();
      document.body.removeChild(enlace);

      if (hrefDescarga.startsWith('blob:')) {
        setTimeout(() => URL.revokeObjectURL(hrefDescarga), 1500);
      }
    } catch (e) {
      console.log('Error al descargar imagen:', e);
      Alert.alert(
        'No se pudo descargar automáticamente',
        'Si es un enlace externo con restricción CORS, ábrelo en una pestaña y guárdalo con clic derecho.'
      );
    }
  };

  const guardarEvento = async () => {
    if (!titulo.trim() || !lugar.trim() || !precio.trim()) {
      Alert.alert(
        'Campos incompletos',
        'Por favor ingresa al menos el nombre del evento, el lugar y el precio.'
      );
      return;
    }

    const precioNum = parseFloat(precio) || 0;
    const totalAsientosNum = Math.max(1, parseInt(asientosTotales, 10) || 12);
    const imagenFinal = imagen.trim() || IMAGEN_RESPALDO;

    try {
      setGuardando(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { data, error } = await supabase
        .from('events')
        .insert([
          {
            titulo: titulo.trim(),
            categoria,
            lugar: lugar.trim(),
            fecha_hora: new Date().toISOString(),
            precio_base: precioNum,
            imagen_url: imagenFinal,
            total_lugares: totalAsientosNum,
            lugares_disponibles: totalAsientosNum,
            creado_por: user?.id ?? null,
          },
        ])
        .select()
        .single();

      if (error) {
        Alert.alert('Error al publicar', error.message);
        return;
      }

      if (data) {
        setListaEventos((prev) => [data as EventoSupabase, ...prev]);
      }

      setTitulo('');
      setLugar('');
      setPrecio('');
      setImagen('');
      setNombreArchivoLocal('');
      setAsientosTotales('12');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      Alert.alert(
        '¡Publicado!',
        `Evento guardado con ${totalAsientosNum} lugares disponibles.`
      );
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'No se pudo guardar el evento.');
    } finally {
      setGuardando(false);
    }
  };

  const eliminarEvento = async (id: string) => {
    try {
      const { error } = await supabase.from('events').delete().eq('id', id);
      if (error) {
        Alert.alert('Error', error.message);
        return;
      }
      setListaEventos((prev) => prev.filter((ev) => ev.id !== id));
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'No se pudo eliminar el evento.');
    }
  };

  const vistaPreviaImagen = imagen.trim() || IMAGEN_RESPALDO;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#111111" />

        {Platform.OS === 'web' && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={manejarArchivoSeleccionado}
            />
            <input
              ref={transferInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={manejarArchivoTransferencia}
            />
          </>
        )}

        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.btnVolver}>
            <Text style={styles.btnVolverTexto}>⬅ Volver</Text>
          </TouchableOpacity>
          <Text style={styles.logoText}>Stagey - Administrar Eventos</Text>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Agregar Nuevo Concierto / Obra</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Categoría:</Text>
              <View style={styles.categoriaRow}>
                <TouchableOpacity
                  style={[
                    styles.catBtn,
                    categoria === 'concierto' && styles.catBtnActivo,
                  ]}
                  onPress={() => setCategoria('concierto')}
                >
                  <Text
                    style={[
                      styles.catBtnTexto,
                      categoria === 'concierto' && styles.catBtnTextoActivo,
                    ]}
                  >
                    Concierto
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.catBtn,
                    categoria === 'teatro' && styles.catBtnActivo,
                  ]}
                  onPress={() => setCategoria('teatro')}
                >
                  <Text
                    style={[
                      styles.catBtnTexto,
                      categoria === 'teatro' && styles.catBtnTextoActivo,
                    ]}
                  >
                    Teatro
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nombre del Concierto u Obra:</Text>
              <TextInput
                style={styles.input}
                value={titulo}
                onChangeText={setTitulo}
                placeholder="Ej. Noche de Rock en Vivo"
                editable={!guardando}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Lugar / Recinto:</Text>
              <TextInput
                style={styles.input}
                value={lugar}
                onChangeText={setLugar}
                placeholder="Ej. Teatro Principal / Foro Central"
                editable={!guardando}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Precio por Boleto (MXN):</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={precio}
                onChangeText={setPrecio}
                placeholder="Ej. 350"
                editable={!guardando}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Link o Imagen del Concierto / Obra:</Text>
              <TextInput
                style={styles.input}
                value={imagen.startsWith('data:image/') ? '' : imagen}
                onChangeText={(texto) => {
                  setNombreArchivoLocal('');
                  setImagen(texto);
                }}
                placeholder="Pega aquí el enlace (https://...) o elige desde tu máquina"
                editable={!guardando}
              />

              <View style={styles.accionesImagenRow}>
                <TouchableOpacity
                  style={styles.btnSecundario}
                  onPress={abrirSelectorArchivoMaquina}
                  disabled={guardando}
                >
                  <Text style={styles.btnSecundarioTexto}>
                    📁 Elegir desde la máquina
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btnSecundarioOutline}
                  onPress={() =>
                    descargarImagenEnMaquina(
                      vistaPreviaImagen,
                      titulo.trim() || 'imagen-concierto'
                    )
                  }
                  disabled={guardando}
                >
                  <Text style={styles.btnSecundarioOutlineTexto}>
                    ⬇ Descargar imagen
                  </Text>
                </TouchableOpacity>
              </View>

              {nombreArchivoLocal ? (
                <Text style={styles.archivoSeleccionadoTexto}>
                  Archivo cargado: {nombreArchivoLocal}
                </Text>
              ) : null}

              <View style={styles.previewBox}>
                <Image source={{ uri: vistaPreviaImagen }} style={styles.previewImg} />
                <Text style={styles.previewCaption}>
                  Vista previa de la imagen del evento
                </Text>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Número asignado de Lugares / Asientos:</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={asientosTotales}
                onChangeText={setAsientosTotales}
                editable={!guardando}
              />
            </View>

            <TouchableOpacity
              style={[styles.btnRojo, guardando && { opacity: 0.7 }]}
              onPress={guardarEvento}
              disabled={guardando}
            >
              {guardando ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnRojoTexto}>Publicar Evento</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Apartado de Taquilla: Agregar números de taquilla */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Taquilla — Agregar números de taquilla</Text>
            <Text style={styles.helperTxt}>
              Cada número agregado se podrá verificar en Apartados y solo podrá usarse una vez.
            </Text>

            <View style={styles.filaAgregarTaquilla}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={nuevoNumeroTaquilla}
                onChangeText={setNuevoNumeroTaquilla}
                placeholder="Ej. 101"
              />
              <TouchableOpacity
                style={styles.btnAgregarTaq}
                onPress={agregarNumeroTaquilla}
              >
                <Text style={styles.btnTxtBlanco}>Agregar</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.chipsWrap}>
              {numerosTaquilla.length === 0 ? (
                <Text style={styles.helperTxt}>No hay números de taquilla agregados.</Text>
              ) : (
                numerosTaquilla.map((num) => {
                  const yaUsado = taquillasUsadas.includes(num);
                  return (
                    <View
                      key={num}
                      style={[styles.chipTaquilla, yaUsado && styles.chipUsado]}
                    >
                      <Text style={styles.chipTxt}>
                        #{num} {yaUsado ? '(Usado)' : '(Disponible)'}
                      </Text>
                      {!yaUsado && (
                        <TouchableOpacity onPress={() => quitarNumeroTaquilla(num)}>
                          <Text style={styles.chipBorrar}>✕</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  );
                })
              )}
            </View>
          </View>

          {/* Configuración de Transferencia */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Transferencia — Número e Imagen asignados</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Número de Transferencia / Cuenta / CLABE:</Text>
              <TextInput
                style={styles.input}
                value={numeroTransferencia}
                onChangeText={setNumeroTransferencia}
                placeholder="Ej. 012180001234567890"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>URL de Imagen para Transferencia:</Text>
              <TextInput
                style={styles.input}
                value={imagenTransferencia.startsWith('data:image/') ? '' : imagenTransferencia}
                onChangeText={setImagenTransferencia}
                placeholder="https://... o selecciona imagen desde tu máquina"
              />
              {Platform.OS === 'web' && (
                <TouchableOpacity
                  style={styles.btnSecundario}
                  onPress={() => transferInputRef.current?.click()}
                >
                  <Text style={styles.btnSecundarioTexto}>
                    📁 Elegir imagen de transferencia
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {imagenTransferencia ? (
              <View style={styles.previewBox}>
                <Image
                  source={{ uri: imagenTransferencia }}
                  style={styles.previewImg}
                  resizeMode="contain"
                />
                <Text style={styles.previewCaption}>
                  Número asignado: {numeroTransferencia || 'Sin número'}
                </Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={styles.btnGuardarTransf}
              onPress={guardarTransferenciaConfig}
            >
              <Text style={styles.btnTxtBlanco}>Guardar Datos de Transferencia</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Eventos Publicados ({listaEventos.length})
            </Text>

            {cargando ? (
              <ActivityIndicator color="#e30613" style={{ marginVertical: 15 }} />
            ) : listaEventos.length === 0 ? (
              <Text style={{ color: '#666', fontSize: 12 }}>
                No hay eventos registrados en la base de datos aún.
              </Text>
            ) : (
              listaEventos.map((ev) => (
                <View key={ev.id} style={styles.itemRow}>
                  <Image
                    source={{ uri: ev.imagen_url || IMAGEN_RESPALDO }}
                    style={styles.thumbMini}
                  />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.tituloItem}>{ev.titulo}</Text>
                    <Text style={styles.precioItem}>
                      {ev.categoria.toUpperCase()} · ${ev.precio_base} MXN ·{' '}
                      {ev.lugares_disponibles}/{ev.total_lugares} lugares
                    </Text>
                    <Text style={styles.lugarItem}>{ev.lugar}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.btnDescargarMini}
                    onPress={() =>
                      descargarImagenEnMaquina(
                        ev.imagen_url || IMAGEN_RESPALDO,
                        ev.titulo || 'evento'
                      )
                    }
                  >
                    <Text style={{ color: '#111', fontSize: 11, fontWeight: 'bold' }}>
                      Bajar
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.btnEliminar}
                    onPress={() => eliminarEvento(ev.id)}
                  >
                    <Text style={{ color: '#fff', fontSize: 11, fontWeight: 'bold' }}>
                      Eliminar
                    </Text>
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
  card: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    gap: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111',
    borderBottomWidth: 2,
    borderColor: '#e30613',
    paddingBottom: 6,
    marginBottom: 5,
  },
  helperTxt: { fontSize: 11, color: '#666' },

  categoriaRow: { flexDirection: 'row', gap: 10 },
  catBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center',
    backgroundColor: '#fafafa',
  },
  catBtnActivo: {
    backgroundColor: '#111',
    borderColor: '#111',
  },
  catBtnTexto: { fontSize: 12, fontWeight: 'bold', color: '#333' },
  catBtnTextoActivo: { color: '#fff' },

  inputGroup: { gap: 6 },
  label: { fontSize: 12, fontWeight: 'bold', color: '#333' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 8,
    fontSize: 13,
    backgroundColor: '#fafafa',
  },

  accionesImagenRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  btnSecundario: {
    backgroundColor: '#111',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  btnSecundarioTexto: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  btnSecundarioOutline: {
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#111',
  },
  btnSecundarioOutlineTexto: { color: '#111', fontSize: 12, fontWeight: 'bold' },
  archivoSeleccionadoTexto: { fontSize: 11, color: '#0a7a28', fontWeight: 'bold' },

  previewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#fafafa',
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    marginTop: 4,
  },
  previewImg: { width: 64, height: 48, borderRadius: 4 },
  previewCaption: { fontSize: 11, color: '#555', flex: 1 },

  filaAgregarTaquilla: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  btnAgregarTaq: {
    backgroundColor: '#111',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 4,
  },
  btnGuardarTransf: {
    backgroundColor: '#0066c0',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 4,
    alignItems: 'center',
  },
  btnTxtBlanco: { color: '#fff', fontWeight: 'bold', fontSize: 12 },

  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  chipTaquilla: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#e8f4fd',
    borderWidth: 1,
    borderColor: '#90caf9',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 16,
  },
  chipUsado: {
    backgroundColor: '#eee',
    borderColor: '#bbb',
  },
  chipTxt: { fontSize: 11, fontWeight: 'bold', color: '#111' },
  chipBorrar: { fontSize: 12, fontWeight: 'bold', color: '#e30613' },

  btnRojo: {
    backgroundColor: '#e30613',
    paddingVertical: 12,
    borderRadius: 4,
    alignItems: 'center',
    marginTop: 5,
  },
  btnRojoTexto: { color: '#fff', fontWeight: 'bold', fontSize: 13 },

  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fafafa',
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#eee',
    marginBottom: 8,
    gap: 6,
  },
  thumbMini: { width: 50, height: 50, borderRadius: 4 },
  tituloItem: { fontSize: 13, fontWeight: 'bold', color: '#111' },
  precioItem: { fontSize: 11, color: '#e30613', fontWeight: 'bold' },
  lugarItem: { fontSize: 11, color: '#666' },
  btnDescargarMini: {
    backgroundColor: '#e5e5e5',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  btnEliminar: {
    backgroundColor: '#333',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
});