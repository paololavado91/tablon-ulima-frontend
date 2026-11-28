import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api, leerSesion, guardarSesion, cerrarSesion, actualizarUsuario } from '../servicios/api';
const Contexto = createContext(null);
export function SesionProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion);
  const [cargando, setCargando] = useState(true);
  useEffect(() => {
    const actualizar = () => setSesion(leerSesion());
    window.addEventListener('sesion-actualizada', actualizar);
    const abort = new AbortController();
    if (leerSesion()?.token)
      api('/usuarios/perfil', { signal: abort.signal })
        .then(actualizarUsuario)
        .catch((error) => {
          if (error.status === 401) cerrarSesion();
        })
        .finally(() => setCargando(false));
    else setCargando(false);
    return () => {
      abort.abort();
      window.removeEventListener('sesion-actualizada', actualizar);
    };
  }, []);
  return (
    <Contexto.Provider
      value={{
        usuario: sesion?.usuario,
        cargando,
        ingresar: guardarSesion,
        salir: cerrarSesion,
        actualizar: actualizarUsuario,
      }}
    >
      {children}
    </Contexto.Provider>
  );
}
export const useSesion = () => useContext(Contexto);
export function Protegida({ children, rol = 'usuario' }) {
  const { usuario, cargando } = useSesion();
  const location = useLocation();
  if (cargando)
    return (
      <p className="cargando" role="status">
        Comprobando sesión…
      </p>
    );
  if (!usuario)
    return <Navigate to="/op5" state={{ desde: location.pathname + location.search }} replace />;
  if (rol && usuario.rol !== rol) return <Navigate to="/acceso-denegado" replace />;
  return children;
}
