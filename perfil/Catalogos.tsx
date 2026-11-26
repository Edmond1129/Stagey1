/**
 * Pantalla de Catálogos - Stagey
 * 
 * Esta pantalla muestra una lista de 8 productos utilizando un componente FlatList,
 * incluyendo un diseño de tarjetas moderno, validación de estado vacío y comentarios detallados.
 */

import { useState } from 'react';
import {
    FlatList,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

// ==========================================
// 1. DEFINICIÓN DE TIPOS Y DATOS DE PRUEBA
// ==========================================

// Interfaz que define la estructura de un producto
interface Producto {
  id: string;
  nombre: string;
  precio: string;
  categoria: // Característica adicional (categoría o tipo)
  string; 
}

// Lista fija con 8 productos iniciales para el catálogo
const productosIniciales: Producto[] = [
  { id: '1', nombre: 'Audífonos Inalámbricos Pro', precio: '$1,299 MXN', categoria: 'Audio' },
  { id: '2', nombre: 'Smartwatch Deportivo X1', precio: '$2,499 MXN', categoria: 'Wearable' },
  { id: '3', nombre: 'Mochila Antirrobo Ejecutiva', precio: '$899 MXN', categoria: 'Accesorios' },
  { id: '4', nombre: 'Lámpara LED de Escritorio RGB', precio: '$550 MXN', categoria: 'Hogar' },
  { id: '5', nombre: 'Teclado Mecánico RGB Gamer', precio: '$1,450 MXN', categoria: 'Gaming' },
  { id: '6', nombre: 'Mouse Ergonómico Inalámbrico', precio: '$420 MXN', categoria: 'Gaming' },
  { id: '7', nombre: 'Soporte Ajustable para Laptop', precio: '$380 MXN', categoria: 'Oficina' },
  { id: '8', nombre: 'Bargain Power Bank 20,000mAh', precio: '$799 MXN', categoria: 'Energía' },
];

export default function CatalogosScreen() {
  // ==========================================
  // 2. ESTADOS Y CONFIGURACIÓN
  // ==========================================
  
  // Estado para la lista de productos. 
  // *REQUISITO 3*: Puedes cambiar `productosIniciales` por `[]` para probar el ListEmptyComponent.
  const [dataProductos, setDataProductos] = useState<Producto[]>(productosIniciales);
  
  // Estado para simular alternar entre datos llenos y lista vacía (Opcional interactivo)
  const [esVacio, setEsVacio] = useState<boolean>(false);

  const alternarVistaVacia = () => {
    if (esVacio) {
      setDataProductos(productosIniciales);
      setEsVacio(false);
    } else {
      setDataProductos([]);
      setEsVacio(true);
    }
  };

  // ==========================================
  // 3. RENDERIZADO DE COMPONENTES SECUNDARIOS
  // ==========================================

  /**
   * RenderItem: Dibuja cada tarjeta individual de producto en la FlatList.
   * *REQUISITO 2*: Muestra el nombre, el precio y la característica adicional (categoría).
   */
  const renderItemProducto = ({ item }: { item: Producto }) => (
    <View style={styles.tarjeta}>
      <View style={styles.infoContainer}>
        {/* Característica adicional del producto */}
        <Text style={styles.badgeCategoria}>{item.categoria}</Text>
        
        {/* Nombre del producto */}
        <Text style={styles.nombreProducto}>{item.nombre}</Text>
        
        {/* Precio del producto */}
        <Text style={styles.precioProducto}>{item.precio}</Text>
      </View>

      <TouchableOpacity 
        style={styles.botonComprar} 
        onPress={() => alert(`Seleccionaste: ${item.nombre}`)}
      >
        <Text style={styles.textoBotonComprar}>Ver</Text>
      </TouchableOpacity>
    </View>
  );

  /**
   * ListEmptyComponent: Se muestra automáticamente cuando el arreglo `data` está vacío ([]).
   * *REQUISITO 3*: Manejo de lista vacía.
   */
  const renderListaVacia = () => (
    <View style={styles.vacioContainer}>
      <Text style={styles.vacioTextoTitulo}>¡Catálogo Vacío!</Text>
      <Text style={styles.vacioTextoSub}>No hay productos disponibles en este momento.</Text>
    </View>
  );

  // ==========================================
  // 4. RENDERIZADO PRINCIPAL DE LA PANTALLA
  // ==========================================
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />

      {/* Cabecera de la pantalla */}
      <View style={styles.header}>
        <Text style={styles.tituloHeader}>Catálogo de Productos</Text>
        <Text style={styles.subtituloHeader}>Stagey Store</Text>

        {/* Botón utilitario para probar el cambio entre datos y lista vacía (Requisito 3) */}
        <TouchableOpacity style={styles.botonPrueba} onPress={alternarVistaVacia}>
          <Text style={styles.textoBotonPrueba}>
            {esVacio ? "🔄 Restaurar 8 Productos" : "🧪 Probar data={[]}"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Listado principal con FlatList */}
      <FlatList
        data={dataProductos}                             // *REQUISITO 3*: Acepta arreglo (lleno o vacío=[])
        renderItem={renderItemProducto}                  // Dibuja cada tarjeta
        keyExtractor={(item) => item.id}                 // Llave única para cada elemento
        ListEmptyComponent={renderListaVacia}            // Componente si data está vacío
        contentContainerStyle={styles.listaContainer}    // Estilos de contenedor de la lista
        showsVerticalScrollIndicator={false}             // Ocultar barra de desplazamiento vertical
      />
    </SafeAreaView>
  );
}

// ==========================================
// 5. ESTILOS DE LA PANTALLA
// ==========================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  tituloHeader: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
  },
  subtituloHeader: {
    fontSize: 14,
    color: '#6C757D',
    marginTop: 2,
  },
  botonPrueba: {
    marginTop: 10,
    backgroundColor: '#E7F5FF',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#74C0FC',
  },
  textoBotonPrueba: {
    fontSize: 12,
    color: '#1C7ED6',
    fontWeight: '600',
  },
  listaContainer: {
    padding: 20,
    flexGrow: 1,
  },
  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // Sombra para iOS y Android
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F3F5',
  },
  infoContainer: {
    flex: 1,
    marginRight: 10,
  },
  badgeCategoria: {
    alignSelf: 'flex-start',
    backgroundColor: '#F1F3F5',
    color: '#495057',
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  nombreProducto: {
    fontSize: 16,
    fontWeight: '600',
    color: '#343A40',
    marginBottom: 4,
  },
  precioProducto: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#2B8A3E',
  },
  botonComprar: {
    backgroundColor: '#228BE6',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoBotonComprar: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  vacioContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  vacioTextoTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#495057',
    marginBottom: 8,
  },
  vacioTextoSub: {
    fontSize: 14,
    color: '#868E96',
    textAlign: 'center',
  },
});