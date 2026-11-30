import { supabase } from './Supabase';

export const registrarUsuario = async (
  email: string,
  password: string,
  nombre: string,
  rol: 'user' | 'admin' = 'user'
) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { nombre, rol },
    },
  });
  if (error) throw error;
  return data;
};

export const iniciarSesion = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
};

export const obtenerPerfilActual = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) throw error;
  return profile;
};

export const cerrarSesion = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const authService = {
  login: async (email: string, password: string) => {
    try {
      const data = await iniciarSesion(email, password);
      const perfil = await obtenerPerfilActual().catch(() => null);
      return { success: true, data, perfil };
    } catch (err: any) {
      return { success: false, error: err?.message ?? 'Error al iniciar sesión' };
    }
  },
  register: async (
    email: string,
    password: string,
    nombre: string = 'Usuario',
    rol: 'user' | 'admin' = 'user'
  ) => {
    try {
      const data = await registrarUsuario(email, password, nombre, rol);
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err?.message ?? 'Error al registrar usuario' };
    }
  },
  logout: async () => {
    try {
      await cerrarSesion();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message ?? 'No se pudo cerrar sesión' };
    }
  },
  getCurrentProfile: obtenerPerfilActual,
};