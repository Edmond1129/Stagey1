import { Stack, useRouter } from 'expo-router';
import {
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View
} from 'react-native';

export default function InformacionScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const esPantallaGrande = width > 768;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#111111" />
        
        {/* Cabecera superior */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.btnVolver}>
            <Text style={styles.btnVolverTexto}>⬅ Volver</Text>
          </TouchableOpacity>
          <View style={styles.logoBox}>
            <Text style={styles.logoIcon}> </Text>
            <Text style={styles.logoText}>Stagey</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={[styles.contentWrapper, esPantallaGrande && styles.contentWrapperWeb]}>
          
          <Text style={styles.tituloPrincipal}>Más Información</Text>

          {/* Sección 1: Información General */}
          <View style={styles.card}>
            <Text style={styles.cardHeader}>🌐 Sobre la Plataforma Web Stagey</Text>
            <Text style={styles.parrafo}>
              <Text style={styles.boldText}>Stagey</Text> es la plataforma web líder diseñada para facilitar la exploración, apartado y compra de boletos para las mejores obras de teatro, musicales, dramas y comedias. 
            </Text>
            <Text style={styles.parrafo}>
              Nuestro objetivo es brindarle a los amantes del arte dramático una experiencia ágil, segura y directa para asegurar sus asientos en sus funciones preferidas desde cualquier dispositivo.
            </Text>
          </View>

          {/* Sección 2: Reglamento de Compra */}
          <View style={styles.card}>
            <Text style={styles.cardHeader}>📜 Reglamento y Políticas de Compra</Text>
            <View style={styles.listaPuntos}>
              <Text style={styles.itemPunto}>
                <Text style={styles.boldText}>1. Límite de Apartados:</Text> Cada usuario puede apartar un máximo de 10 boletos por función para garantizar disponibilidad equitativa.
              </Text>
              <Text style={styles.itemPunto}>
                <Text style={styles.boldText}>2. Confirmación de Reserva:</Text> Los apartados realizados a través de la plataforma cuentan con un tiempo límite para completar el pago antes de ser liberados al público.
              </Text>
              <Text style={styles.itemPunto}>
                <Text style={styles.boldText}>3. Tolerancia e Ingreso:</Text> Se recomienda llegar 30 minutos antes de la función. Una vez iniciada la obra, el acceso estará sujeto a las indicaciones del personal del teatro.
              </Text>
              <Text style={styles.itemPunto}>
                <Text style={styles.boldText}>4. Cancelaciones y Cambios:</Text> Los reembolsos se gestionan de acuerdo a las políticas de cada recinto y con al menos 48 horas de anticipación a la función.
              </Text>
            </View>
          </View>

          {/* Sección 3: Soporte Técnico */}
          <View style={styles.card}>
            <Text style={styles.cardHeader}>🛠️ Soporte Técnico y Atención</Text>
            <Text style={styles.parrafo}>
              Si experimentas problemas al apartar tus entradas, con tu cuenta de usuario o durante el proceso de pago, nuestro equipo de soporte está disponible para ayudarte:
            </Text>
            <View style={styles.soporteBox}>
              <Text style={styles.itemSoporte}>📧 <Text style={styles.boldText}>Correo electrónico:</Text> soporte@stagey.com</Text>
              <Text style={styles.itemSoporte}>📞 <Text style={styles.boldText}>Teléfono de Atención:</Text> +52 (55) 8000-STAGE</Text>
              <Text style={styles.itemSoporte}>⏰ <Text style={styles.boldText}>Horario:</Text> Lunes a Domingo de 9:00 AM a 9:00 PM</Text>
            </View>
          </View>

        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  boldText: { fontWeight: 'bold' },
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
  logoBox: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  logoIcon: { fontSize: 20, color: '#e30613' },
  logoText: { fontSize: 20, fontWeight: '900', fontStyle: 'italic', color: '#111' },

  contentWrapper: { padding: 15, gap: 15 },
  contentWrapperWeb: { maxWidth: 900, alignSelf: 'center', width: '100%' },

  tituloPrincipal: { fontSize: 22, fontWeight: 'bold', color: '#111', marginBottom: 5 },
  
  card: { 
    backgroundColor: '#fff', 
    padding: 20, 
    borderRadius: 8, 
    borderWidth: 1, 
    borderColor: '#e0e0e0', 
    gap: 10 
  },
  cardHeader: { fontSize: 16, fontWeight: 'bold', color: '#111', borderBottomWidth: 2, borderColor: '#e30613', paddingBottom: 6, marginBottom: 5 },
  parrafo: { fontSize: 13, color: '#444', lineHeight: 20 },
  
  listaPuntos: { gap: 10, marginTop: 5 },
  itemPunto: { fontSize: 13, color: '#444', lineHeight: 19 },
  
  soporteBox: { backgroundColor: '#f9f9f9', padding: 12, borderRadius: 6, borderWidth: 1, borderColor: '#eee', gap: 6, marginTop: 5 },
  itemSoporte: { fontSize: 13, color: '#333' }
});