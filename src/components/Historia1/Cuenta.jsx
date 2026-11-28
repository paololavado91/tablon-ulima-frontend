import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSesion } from '../../context/SesionContext';
import { useCatalogos } from '../../context/CatalogosContext';
import { api } from '../../servicios/api';
import { Campo, Aviso } from '../Compartidos/Interfaz';
export default function Cuenta() {
  const { usuario, actualizar, salir } = useSesion();
  const catalogos = useCatalogos();
  const navigate = useNavigate();
  const [datos, setDatos] = useState({ ...usuario }),
    [pass, setPass] = useState({ actual: '', nueva: '', confirmacion: '' });
  const [error, setError] = useState(''),
    [errores, setErrores] = useState({}),
    [mensaje, setMensaje] = useState(''),
    [ocupado, setOcupado] = useState(false);
  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });
  async function guardar(e) {
    e.preventDefault();
    setError('');
    setMensaje('');
    setErrores({});
    setOcupado(true);
    try {
      const data = await api('/usuarios/perfil', { method: 'PATCH', body: datos });
      actualizar(data);
      setMensaje('Tus datos se actualizaron.');
    } catch (err) {
      setError(err.message);
      setErrores(err.errores || {});
    } finally {
      setOcupado(false);
    }
  }
  async function cambiarClave(e) {
    e.preventDefault();
    setError('');
    setMensaje('');
    setErrores({});
    if (pass.nueva !== pass.confirmacion) {
      setErrores({ confirmacion: 'Las contraseñas no coinciden.' });
      return;
    }
    setOcupado(true);
    try {
      await api('/usuarios/contrasena', { method: 'PATCH', body: pass });
      salir();
      navigate('/op5', { state: { mensaje: 'Contraseña actualizada. Vuelve a ingresar.' } });
    } catch (err) {
      setError(err.message);
      setErrores(err.errores || {});
    } finally {
      setOcupado(false);
    }
  }
  return (
    <div className="pagina">
      <h1>Mi cuenta</h1>
      <p className="muted">Actualiza tus datos y tu punto de encuentro preferido.</p>
      <Aviso>{error || catalogos.error}</Aviso>
      <Aviso tipo="exito">{mensaje}</Aviso>
      <div className="dos-columnas seccion">
        <section className="tarjeta panel">
          <h2>Datos personales</h2>
          <form onSubmit={guardar} className="formulario">
            {['nombres', 'apellidos', 'telefono'].map((c) => (
              <Campo
                key={c}
                label={
                  c === 'nombres'
                    ? 'Nombres'
                    : c === 'apellidos'
                      ? 'Apellidos'
                      : 'Teléfono de contacto'
                }
                error={errores[c]}
              >
                <input
                  name={c}
                  value={datos[c] || ''}
                  onChange={cambiar}
                  required={c !== 'telefono'}
                  maxLength={c === 'telefono' ? 9 : 100}
                />
              </Campo>
            ))}
            <Campo label="Correo institucional">
              <input value={usuario.correo} readOnly />
            </Campo>
            {[
              ['carrera', 'Carrera', 'carreras'],
              ['ciclo', 'Ciclo', 'ciclos'],
              ['puntoEncuentro', 'Punto de encuentro preferido', 'puntos'],
            ].map(([key, label, tipo]) => (
              <Campo key={key} label={label} error={errores[key]}>
                <select
                  name={key}
                  value={datos[key] || ''}
                  onChange={cambiar}
                  required={key !== 'puntoEncuentro'}
                >
                  <option value="">Selecciona</option>
                  {catalogos.data?.[tipo].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </Campo>
            ))}
            <button disabled={ocupado}>Guardar cambios</button>
          </form>
        </section>
        <section className="tarjeta panel">
          <h2>Cambiar contraseña</h2>
          <form className="formulario" onSubmit={cambiarClave}>
            {[
              ['actual', 'Contraseña actual'],
              ['nueva', 'Nueva contraseña'],
              ['confirmacion', 'Confirma la nueva contraseña'],
            ].map(([key, label]) => (
              <Campo key={key} label={label} error={errores[key]}>
                <input
                  type="password"
                  autoComplete={key === 'actual' ? 'current-password' : 'new-password'}
                  value={pass[key]}
                  required
                  minLength={key === 'actual' ? 1 : 8}
                  maxLength={128}
                  onChange={(e) => setPass({ ...pass, [key]: e.target.value })}
                />
              </Campo>
            ))}
            <p className="muted">
              Mínimo ocho caracteres, una mayúscula y un número. Al cambiarla se cerrarán las
              sesiones anteriores.
            </p>
            <button disabled={ocupado}>Actualizar contraseña</button>
          </form>
        </section>
      </div>
    </div>
  );
}
