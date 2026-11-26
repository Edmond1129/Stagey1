import AsyncStorage from '@react-native-async-storage/async-storage';

// Cambia esta URL por la dirección de tu API o Backend real
const API_URL = 'https://api.tu-servidor-stagey.com';

export const authService = {
  // Iniciar Sesión
  async login(correo: string, password: string) {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ correo, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al iniciar sesión');
      }

      // Guardar el token de autenticación localmente
      if (data.token) {
        await AsyncStorage.setItem('@stagey_auth_token', data.token);
        await AsyncStorage.setItem('@stagey_user_data', JSON.stringify(data.user));
      }

      return { success: true, data };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  },

  // Registrar Usuario
  async registrar(nombre: string, correo: string, password: string) {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nombre, correo, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error en el registro');
      }

      return { success: true, data };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  },

  // Cerrar Sesión
  async logout() {
    try {
      await AsyncStorage.removeItem('@stagey_auth_token');
      await AsyncStorage.removeItem('@stagey_user_data');
      return true;
    } catch (error) {
      return false;
    }
  }
};