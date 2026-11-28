import { useEffect, useState } from 'react';
import { api } from './api';
export function useConsulta(path, version = 0) {
  const [estado, setEstado] = useState({ data: null, cargando: Boolean(path), error: '' });
  useEffect(() => {
    if (!path) {
      setEstado({ data: null, cargando: false, error: '' });
      return;
    }
    const abort = new AbortController();
    setEstado({ data: null, cargando: true, error: '' });
    api(path, { signal: abort.signal })
      .then((data) => {
        if (!abort.signal.aborted) setEstado({ data, cargando: false, error: '' });
      })
      .catch((error) => {
        if (!abort.signal.aborted) setEstado({ data: null, cargando: false, error: error.message });
      });
    return () => abort.abort();
  }, [path, version]);
  return estado;
}
export const moneda = (n) =>
  n == null
    ? '—'
    : new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(n));
export const fecha = (value) =>
  value
    ? new Date(value.length === 10 ? `${value}T12:00:00-05:00` : value).toLocaleDateString('es-PE')
    : 'Por definir';
export const nombre = (u) =>
  u?.nombre || [u?.nombres, u?.apellidos].filter(Boolean).join(' ') || 'Usuario';
export const fechaHoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' });
