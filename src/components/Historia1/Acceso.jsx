import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../../servicios/api';
import { useSesion } from '../../context/SesionContext';
import { useCatalogos } from '../../context/CatalogosContext';
import { Campo, Aviso, Cargando } from '../Compartidos/Interfaz';

export default function Acceso({ registro = false }) {
  const { ingresar } = useSesion();
  const navigate = useNavigate(),
    location = useLocation();
  const catalogos = useCatalogos();
  const [datos, setDatos] = useState({
    nombres: '',
    apellidos: '',
    correo: '',
    contrasena: '',
    confirmacion: '',
    carrera: '',
    ciclo: '',
    recordarme: false,
  });
  const [errores, setErrores] = useState({}),
    [error, setError] = useState(''),
    [mensaje, setMensaje] = useState(''),
    [ocupado, setOcupado] = useState(false);
  const cambiar = (e) =>
    setDatos({
      ...datos,
      [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
    });
  async function enviar(e) {
    e.preventDefault();
    setError('');
    setMensaje('');
    setErrores({});
    if (registro && datos.contrasena !== datos.confirmacion) {
      setErrores({ confirmacion: 'Las contraseñas no coinciden.' });
      return;
    }
    setOcupado(true);
    try {
      const data = await api(registro ? '/auth/registro' : '/auth/login', {
        method: 'POST',
        body: datos,
      });
      if (registro) {
        setMensaje('Cuenta creada. Ingresa con tu correo y contraseña.');
        setDatos({ ...datos, contrasena: '', confirmacion: '' });
      } else {
        ingresar(data, datos.recordarme);
        navigate(
          data.usuario.rol === 'admin' ? '/reportes' : location.state?.desde || '/verCatalogo',
          { replace: true },
        );
      }
    } catch (err) {
      setError(err.message);
      setErrores(err.errores || {});
    } finally {
      setOcupado(false);
    }
  }
  return (
    <div className="pagina angosta">
      <section className="tarjeta formulario-acceso">
        <p className="ceja">TU COMUNIDAD UNIVERSITARIA</p>
        <h1>{registro ? 'Crea tu cuenta' : 'Bienvenido de nuevo'}</h1>
        <p className="muted">
          {registro
            ? 'Compra y vende con la misma cuenta.'
            : 'Ingresa para publicar, ofertar y coordinar entregas.'}
        </p>
        <Aviso>{error || catalogos.error}</Aviso>
        <Aviso tipo="exito">{mensaje || location.state?.mensaje}</Aviso>
        {mensaje ? (
          <Link className="boton" to="/op5">
            Ir al inicio de sesión
          </Link>
        ) : (
          <form onSubmit={enviar} className="formulario">
            {registro && (
              <div className="dos-columnas">
                {['nombres', 'apellidos'].map((c) => (
                  <Campo
                    key={c}
                    label={c === 'nombres' ? 'Nombres' : 'Apellidos'}
                    error={errores[c]}
                  >
                    <input
                      name={c}
                      value={datos[c]}
                      onChange={cambiar}
                      required
                      maxLength={100}
                      autoComplete={c === 'nombres' ? 'given-name' : 'family-name'}
                    />
                  </Campo>
                ))}
              </div>
            )}
            <Campo label="Correo institucional" error={errores.correo}>
              <input
                name="correo"
                type="email"
                value={datos.correo}
                onChange={cambiar}
                required
                autoComplete="username"
                maxLength={160}
                placeholder="Tu correo @aloe.ulima.edu.pe"
              />
            </Campo>
            <Campo
              label="Contraseña"
              error={errores.contrasena}
              ayuda={registro ? 'Mínimo 8 caracteres, una mayúscula y un número.' : null}
            >
              <input
                name="contrasena"
                type="password"
                value={datos.contrasena}
                onChange={cambiar}
                required
                minLength={registro ? 8 : 1}
                maxLength={128}
                autoComplete={registro ? 'new-password' : 'current-password'}
              />
            </Campo>
            {registro ? (
              <>
                <Campo label="Confirma tu contraseña" error={errores.confirmacion}>
                  <input
                    name="confirmacion"
                    type="password"
                    value={datos.confirmacion}
                    onChange={cambiar}
                    required
                    autoComplete="new-password"
                  />
                </Campo>
                {catalogos.cargando ? (
                  <Cargando />
                ) : (
                  <div className="dos-columnas">
                    {[
                      ['carrera', 'Carrera', 'carreras'],
                      ['ciclo', 'Ciclo', 'ciclos'],
                    ].map(([key, label, tipo]) => (
                      <Campo key={key} label={label} error={errores[key]}>
                        <select name={key} value={datos[key]} onChange={cambiar} required>
                          <option value="">Selecciona</option>
                          {catalogos.data?.[tipo].map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      </Campo>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="fila">
                <label className="check">
                  <input
                    type="checkbox"
                    name="recordarme"
                    checked={datos.recordarme}
                    onChange={cambiar}
                  />
                  Recordarme
                </label>
                <Link to="/recuperar-contrasena">Olvidé mi contraseña</Link>
              </div>
            )}
            <button disabled={ocupado || (registro && catalogos.cargando)}>
              {ocupado ? 'Guardando…' : registro ? 'Crear cuenta' : 'Ingresar'}
            </button>
            <p>
              {registro ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
              <Link to={registro ? '/op5' : '/op6'}>
                {registro ? 'Ingresar' : 'Crear cuenta'}
              </Link>
            </p>
          </form>
        )}
      </section>
    </div>
  );
}
