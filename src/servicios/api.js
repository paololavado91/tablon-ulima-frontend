export const API = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1').replace(
  /\/$/,
  '',
);
const CLAVE = 'tablon_sesion';
export function leerSesion() {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE) || localStorage.getItem(CLAVE) || 'null');
  } catch {
    return null;
  }
}
export function guardarSesion(data, recordar = false) {
  sessionStorage.removeItem(CLAVE);
  localStorage.removeItem(CLAVE);
  (recordar ? localStorage : sessionStorage).setItem(CLAVE, JSON.stringify(data));
  window.dispatchEvent(new Event('sesion-actualizada'));
}
export function cerrarSesion() {
  sessionStorage.removeItem(CLAVE);
  localStorage.removeItem(CLAVE);
  window.dispatchEvent(new Event('sesion-actualizada'));
}
export function actualizarUsuario(usuario) {
  const actual = leerSesion();
  if (actual) guardarSesion({ ...actual, usuario }, Boolean(localStorage.getItem(CLAVE)));
}
export function parametros(datos = {}) {
  const p = new URLSearchParams();
  Object.entries(datos).forEach(([k, v]) => {
    if (v !== '' && v != null) p.set(k, v);
  });
  return p.toString();
}
export function recurso(url) {
  return url?.startsWith('/') ? new URL(url, API).href : url;
}
export async function api(path, options = {}) {
  const { body, signal, method = 'GET' } = options;
  const token = leerSesion()?.token;
  const headers = {
    ...(token && { Authorization: `Bearer ${token}` }),
    ...(body !== undefined && { 'Content-Type': 'application/json' }),
  };
  let response;
  try {
    response = await fetch(`${API}${path}`, {
      method,
      headers,
      signal,
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('No se pudo conectar. Revisa tu conexión e inténtalo nuevamente.', {
      cause: error,
    });
  }
  const json = await response
    .json()
    .catch(() => ({ msg: 'El servidor no devolvió una respuesta válida.' }));
  if (!response.ok) {
    if (response.status === 401 && token) cerrarSesion();
    const error = new Error(json.msg || 'No se pudo completar la operación.');
    error.status = response.status;
    error.errores = json.errores || {};
    throw error;
  }
  return json.data ?? { mensaje: json.msg };
}
export async function imagenPrivada(url, signal) {
  const token = leerSesion()?.token;
  const r = await fetch(recurso(url), {
    signal,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!r.ok) throw new Error('No se pudo cargar la imagen.');
  return URL.createObjectURL(await r.blob());
}
