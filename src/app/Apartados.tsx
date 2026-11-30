import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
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

export interface ApartadoGuardado {
  id: string;
  eventId?: string | number;
  titulo: string;
  cantidad: number;
  asientos?: string[];
  total: number;
  fecha: string;
  estadoPago?: 'pendiente' | 'pagado';
  referenciaPago?: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STORAGE_TAQUILLAS = '@stagey_numeros_taquilla';
const STORAGE_TAQUILLAS_USADAS = '@stagey_taquillas_usadas';
const STORAGE_TRANSFERENCIA = '@stagey_config_transferencia';

export default function ApartadosScreen() {
  const router = useRouter();
  const [listaApartados, setListaApartados] = useState<ApartadoGuardado[]>([]);
  const [modalPagoVisible, setModalPagoVisible] = useState(false);
  const [apartadoAPagar, setApartadoAPagar] = useState<ApartadoGuardado | null>(null);
  const [pagandoTodo, setPagandoTodo] = useState(false);
  const [procesandoPago, setProcesandoPago] = useState(false);
  const [metodoPago, setMetodoPago] = useState<'Tarjeta' | 'Transferencia' | 'Taquilla'>(
    'Tarjeta'
  );

  // Datos asignados en Modificacion para Transferencia
  const [numeroTransferenciaAsignado, setNumeroTransferenciaAsignado] = useState('');
  const [imagenTransferenciaAsignada, setImagenTransferenciaAsignada] = useState('');

  // Verificación de número en Taquilla
  const [numerosTaquillaDisponibles, setNumerosTaquillaDisponibles] = useState<string[]>([]);
  const [taquillasYaUsadas, setTaquillasYaUsadas] = useState<string[]>([]);
  const [numeroTaquillaIngresado, setNumeroTaquillaIngresado] = useState('');

  useFocusEffect(
    useCallback(() => {
      obtenerApartados();
      cargarDatosPagoAdmin();
    }, [])
  );

  const cargarDatosPagoAdmin = async () => {
    try {
      const [taqRaw, usadasRaw, transfRaw] = await Promise.all([
        AsyncStorage.getItem(STORAGE_TAQUILLAS),
        AsyncStorage.getItem(STORAGE_TAQUILLAS_USADAS),
        AsyncStorage.getItem(STORAGE_TRANSFERENCIA),
      ]);

      setNumerosTaquillaDisponibles(taqRaw ? JSON.parse(taqRaw) : []);
      setTaquillasYaUsadas(usadasRaw ? JSON.parse(usadasRaw) : []);

      if (transfRaw) {
        const parsedTransf = JSON.parse(transfRaw);
        setNumeroTransferenciaAsignado(parsedTransf?.numero || '');
        setImagenTransferenciaAsignada(parsedTransf?.imagen || '');
      }
    } catch (e) {
      console.log('Error al cargar datos de pago admin:', e);
    }
  };

  const obtenerApartados = async () => {
    try {
      const guardados = await AsyncStorage.getItem('@stagey_apartados');
      if (guardados) {
        const parsed: ApartadoGuardado[] = JSON.parse(guardados);
        setListaApartados(
          parsed.map((item) => ({
            ...item,
            estadoPago: item.estadoPago || 'pendiente',
          }))
        );
      } else {
        setListaApartados([]);
      }
    } catch (error) {
      console.log('Error al leer apartados', error);
    }
  };

  const guardarListaLocal = async (nuevaLista: ApartadoGuardado[]) => {
    await AsyncStorage.setItem('@stagey_apartados', JSON.stringify(nuevaLista));
    setListaApartados(nuevaLista);
  };

  const borrarApartado = async (id: string) => {
    try {
      const filtrados = listaApartados.filter((item) => item.id !== id);
      await guardarListaLocal(filtrados);
    } catch (error) {
      Alert.alert('Error', 'No se pudo eliminar el apartado.');
    }
  };

  const modificarApartado = (id: string) => {
    router.push({
      pathname: '/Cortina',
      params: { idApartadoEditar: id },
    });
  };

  const abrirModalPagoIndividual = async (item: ApartadoGuardado) => {
    await cargarDatosPagoAdmin();
    setNumeroTaquillaIngresado('');
    setPagandoTodo(false);
    setApartadoAPagar(item);
    setModalPagoVisible(true);
  };

  const abrirModalPagoGeneral = async () => {
    await cargarDatosPagoAdmin();
    setNumeroTaquillaIngresado('');
    setPagandoTodo(true);
    setApartadoAPagar(null);
    setModalPagoVisible(true);
  };

  const confirmarPago = async () => {
    const numTaq = numeroTaquillaIngresado.trim();

    if (metodoPago === 'Taquilla') {
      if (!numTaq) {
        Alert.alert('Número requerido', 'Ingresa el número de taquilla para verificar.');
        return;
      }

      if (!numerosTaquillaDisponibles.includes(numTaq)) {
        Alert.alert(
          'Número inválido',
          'Ese número de taquilla no existe entre los agregados por el administrador.'
        );
        return;
      }

      if (taquillasYaUsadas.includes(numTaq)) {
        Alert.alert(
          'Número ya utilizado',
          `El número de taquilla #${numTaq} ya fue usado y solo se puede verificar una vez.`
        );
        return;
      }
    }

    try {
      setProcesandoPago(true);
      const referencia =
        metodoPago === 'Taquilla'
          ? `TAQ-${numTaq}`
          : metodoPago === 'Transferencia' && numeroTransferenciaAsignado
            ? `TRF-${numeroTransferenciaAsignado}`
            : `STG-${Date.now().toString().slice(-6)}`;

      const itemsPorPagar = pagandoTodo
        ? listaApartados.filter((a) => a.estadoPago !== 'pagado')
        : apartadoAPagar
          ? [apartadoAPagar]
          : [];

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        for (const item of itemsPorPagar) {
          if (item.eventId && UUID_REGEX.test(String(item.eventId))) {
            await supabase.from('bookings').insert([
              {
                event_id: String(item.eventId),
                user_id: user.id,
                monto_total: item.total,
                estado_pago: 'pagado',
                referencia_pago: `${metodoPago} · ${referencia}`,
              },
            ]);
          }
        }
      }

      if (metodoPago === 'Taquilla') {
        const nuevasUsadas = [...taquillasYaUsadas, numTaq];
        setTaquillasYaUsadas(nuevasUsadas);
        await AsyncStorage.setItem(STORAGE_TAQUILLAS_USADAS, JSON.stringify(nuevasUsadas));
      }

      const actualizada = listaApartados.map((item) => {
        const debeMarcarse = pagandoTodo
          ? item.estadoPago !== 'pagado'
          : apartadoAPagar && item.id === apartadoAPagar.id;

        if (!debeMarcarse) return item;

        return {
          ...item,
          estadoPago: 'pagado' as const,
          referenciaPago: `${metodoPago} · ${referencia}`,
        };
      });

      await guardarListaLocal(actualizada);
      setNumeroTaquillaIngresado('');
      setModalPagoVisible(false);
      setApartadoAPagar(null);
      Alert.alert(
        '¡Pago verificado!',
        `Tu pago por ${metodoPago} fue registrado (${referencia}).`
      );
    } catch (error: any) {
      Alert.alert('Error al pagar', error?.message || 'No se pudo procesar el pago.');
    } finally {
      setProcesandoPago(false);
    }
  };

  const limpiarTodosApartados = async () => {
    try {
      await AsyncStorage.removeItem('@stagey_apartados');
      setListaApartados([]);
    } catch (error) {
      console.log('Error al limpiar apartados', error);
    }
  };

  const totalPendiente = listaApartados
    .filter((item) => item.estadoPago !== 'pagado')
    .reduce((acc, item) => acc + item.total, 0);

  const totalGeneral = listaApartados.reduce((acc, item) => acc + item.total, 0);

  const montoModal = pagandoTodo ? totalPendiente : apartadoAPagar?.total || 0;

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
              <Text style={styles.vacioTexto}>
                No tienes obras o conciertos apartados todavía.
              </Text>
              <TouchableOpacity style={styles.btnRojo} onPress={() => router.back()}>
                <Text style={styles.btnRojoTexto}>Explorar Eventos</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {listaApartados.map((item) => {
                const estaPagado = item.estadoPago === 'pagado';

                return (
                  <View key={item.id} style={styles.cardApartado}>
                    <View style={{ flex: 1 }}>
                      <View style={styles.filaEstado}>
                        <Text style={styles.obraTitulo}>{item.titulo}</Text>
                        <Text
                          style={[
                            styles.badgeEstado,
                            estaPagado ? styles.badgePagado : styles.badgePendiente,
                          ]}
                        >
                          {estaPagado ? 'PAGADO' : 'PENDIENTE'}
                        </Text>
                      </View>

                      <Text style={styles.infoTexto}>
                        Boletos: <Text style={styles.bold}>{item.cantidad}</Text>
                      </Text>
                      {item.asientos && item.asientos.length > 0 && (
                        <Text style={styles.infoTexto}>
                          Asientos: <Text style={styles.bold}>{item.asientos.join(', ')}</Text>
                        </Text>
                      )}
                      <Text style={styles.infoTexto}>Fecha: {item.fecha}</Text>
                      {item.referenciaPago && (
                        <Text style={styles.refTexto}>Ref: {item.referenciaPago}</Text>
                      )}
                      <Text style={styles.precioTotal}>Total: ${item.total} MXN</Text>
                    </View>

                    <View style={styles.botonesAccion}>
                      {!estaPagado && (
                        <TouchableOpacity
                          style={styles.btnPagar}
                          onPress={() => abrirModalPagoIndividual(item)}
                        >
                          <Text style={styles.btnTxtAccion}>Pagar</Text>
                        </TouchableOpacity>
                      )}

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
                );
              })}

              <View style={styles.resumenBox}>
                <Text style={styles.resumenSubText}>
                  Pendiente por pagar: ${totalPendiente} MXN
                </Text>
                <Text style={styles.resumenTotalText}>
                  Total General: ${totalGeneral} MXN
                </Text>

                {totalPendiente > 0 && (
                  <TouchableOpacity
                    style={styles.btnPagarTodo}
                    onPress={abrirModalPagoGeneral}
                  >
                    <Text style={styles.btnRojoTexto}>
                      Pagar Pendientes (${totalPendiente} MXN)
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity style={styles.btnLimpiar} onPress={limpiarTodosApartados}>
                  <Text style={styles.btnLimpiarTexto}>Vaciar Todos los Apartados</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </ScrollView>

        <Modal visible={modalPagoVisible} transparent={true} animationType="fade">
          <View style={styles.overlay}>
            <View style={styles.modalBox}>
              <Text style={styles.modalTitulo}>Confirmar Pago</Text>
              <Text style={styles.modalDetalle}>
                {pagandoTodo
                  ? 'Se liquidarán todos los apartados pendientes.'
                  : apartadoAPagar?.titulo}
              </Text>
              <Text style={styles.modalMonto}>Monto a pagar: ${montoModal} MXN</Text>

              <Text style={styles.modalLabel}>Método de pago:</Text>
              <View style={styles.metodosRow}>
                {(['Tarjeta', 'Transferencia', 'Taquilla'] as const).map((metodo) => (
                  <TouchableOpacity
                    key={metodo}
                    style={[
                      styles.metodoBtn,
                      metodoPago === metodo && styles.metodoBtnActivo,
                    ]}
                    onPress={() => setMetodoPago(metodo)}
                  >
                    <Text
                      style={[
                        styles.metodoTxt,
                        metodoPago === metodo && styles.metodoTxtActivo,
                      ]}
                    >
                      {metodo}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {metodoPago === 'Transferencia' && (
                <View style={styles.cajaTransferencia}>
                  <Text style={styles.infoTransferenciaTxt}>
                    Número asignado:{' '}
                    <Text style={styles.bold}>
                      {numeroTransferenciaAsignado || 'No asignado en Agregar'}
                    </Text>
                  </Text>
                  {imagenTransferenciaAsignada ? (
                    <Image
                      source={{ uri: imagenTransferenciaAsignada }}
                      style={styles.imgTransferencia}
                      resizeMode="contain"
                    />
                  ) : (
                    <Text style={styles.avisoSinImg}>
                      Sin imagen asignada en Agregar.
                    </Text>
                  )}
                </View>
              )}

              {metodoPago === 'Taquilla' && (
                <View style={styles.cajaTaquilla}>
                  <Text style={styles.modalLabel}>Ingresa el número de taquilla:</Text>
                  <TextInput
                    style={styles.inputTaquilla}
                    value={numeroTaquillaIngresado}
                    onChangeText={setNumeroTaquillaIngresado}
                    placeholder="Ej. 101"
                    keyboardType="numeric"
                  />
                </View>
              )}

              <View style={styles.modalBotones}>
                <TouchableOpacity
                  style={styles.btnCancelarModal}
                  onPress={() => setModalPagoVisible(false)}
                  disabled={procesandoPago}
                >
                  <Text style={styles.btnTxtAccion}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btnConfirmarModal}
                  onPress={confirmarPago}
                  disabled={procesandoPago}
                >
                  {procesandoPago ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.btnTxtAccion}>Pagar Ahora</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
    borderColor: '#e0e0e0',
  },
  btnVolver: { marginRight: 20 },
  btnVolverTexto: { fontSize: 14, fontWeight: 'bold', color: '#e30613' },
  logoText: { fontSize: 18, fontWeight: '900', fontStyle: 'italic', color: '#111' },

  body: { padding: 15, gap: 12, maxWidth: 700, alignSelf: 'center', width: '100%' },
  vacioBox: { alignItems: 'center', justifyContent: 'center', marginTop: 50, gap: 20 },
  vacioTexto: { fontSize: 15, color: '#666', textAlign: 'center' },

  cardApartado: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  filaEstado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  },
  obraTitulo: { fontSize: 15, fontWeight: 'bold', color: '#111', flex: 1 },
  badgeEstado: {
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: 'hidden',
  },
  badgePendiente: { backgroundColor: '#fff3cd', color: '#856404' },
  badgePagado: { backgroundColor: '#d4edda', color: '#155724' },

  infoTexto: { fontSize: 12, color: '#555' },
  refTexto: { fontSize: 11, color: '#27ae60', fontWeight: '600', marginTop: 2 },
  precioTotal: { fontSize: 13, fontWeight: 'bold', color: '#0066c0', marginTop: 4 },

  botonesAccion: { gap: 6, alignItems: 'flex-end' },
  btnPagar: {
    backgroundColor: '#27ae60',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    minWidth: 95,
    alignItems: 'center',
  },
  btnModificar: {
    backgroundColor: '#ff9900',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  btnBorrar: {
    backgroundColor: '#e30613',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  btnTxtAccion: { color: '#fff', fontSize: 11, fontWeight: 'bold' },

  resumenBox: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
  },
  resumenSubText: { fontSize: 14, fontWeight: '600', color: '#333' },
  resumenTotalText: { fontSize: 18, fontWeight: 'bold', color: '#e30613' },

  btnPagarTodo: {
    backgroundColor: '#27ae60',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 4,
    width: '100%',
    alignItems: 'center',
  },
  btnRojo: {
    backgroundColor: '#e30613',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 4,
  },
  btnRojoTexto: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  btnLimpiar: {
    backgroundColor: '#333',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 4,
  },
  btnLimpiarTexto: { color: '#fff', fontSize: 12, fontWeight: 'bold' },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBox: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 8,
    width: '100%',
    maxWidth: 380,
    gap: 10,
  },
  modalTitulo: { fontSize: 17, fontWeight: 'bold', color: '#111', textAlign: 'center' },
  modalDetalle: { fontSize: 13, color: '#555', textAlign: 'center' },
  modalMonto: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e30613',
    textAlign: 'center',
    marginVertical: 4,
  },
  modalLabel: { fontSize: 12, fontWeight: 'bold', color: '#333' },
  metodosRow: { flexDirection: 'row', gap: 8 },
  metodoBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center',
    backgroundColor: '#fafafa',
  },
  metodoBtnActivo: { backgroundColor: '#111', borderColor: '#111' },
  metodoTxt: { fontSize: 11, fontWeight: 'bold', color: '#333' },
  metodoTxtActivo: { color: '#fff' },

  cajaTransferencia: {
    backgroundColor: '#f4f8fc',
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#d0e2f5',
    gap: 6,
    alignItems: 'center',
  },
  infoTransferenciaTxt: { fontSize: 12, color: '#111', textAlign: 'center' },
  imgTransferencia: { width: 160, height: 110, borderRadius: 6 },
  avisoSinImg: { fontSize: 11, color: '#666' },

  cajaTaquilla: {
    backgroundColor: '#fafafa',
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    gap: 6,
  },
  inputTaquilla: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    backgroundColor: '#fff',
  },

  modalBotones: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 10 },
  btnCancelarModal: {
    backgroundColor: '#666',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 4,
  },
  btnConfirmarModal: {
    backgroundColor: '#27ae60',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 4,
    minWidth: 95,
    alignItems: 'center',
  },
});