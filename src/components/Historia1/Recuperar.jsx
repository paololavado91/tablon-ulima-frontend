import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../servicios/api';
import { useConsulta } from '../../servicios/consultas';
import { Campo, Aviso, Cargando } from '../Compartidos/Interfaz';
export default function Recuperar() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const comprobar = useConsulta(
    token ? `/auth/recuperaciones?token=${encodeURIComponent(token)}` : null,
  );
  const [correo, setCorreo] = useState(''),
    [nueva, setNueva] = useState(''),
    [confirmacion, setConfirmacion] = useState(''),
    [resultado, setResultado] = useState(null),
    [error, setError] = useState(''),
    [ocupado, setOcupado] = useState(false),
    [terminado, setTerminado] = useState(false);
  async function enviar(e) {
    e.preventDefault();
    setError('');
    if (token && nueva !== confirmacion) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setOcupado(true);
    try {
      const data = await api('/auth/recuperaciones', {
        method: token ? 'PATCH' : 'POST',
        body: token ? { token, nueva } : { correo },
      });
      setResultado(data);
      if (token) setTerminado(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }
  return (
    <div className="pagina angosta">
      <section className="tarjeta formulario-acceso">
        <p className="ceja">RECUPERACIÓN DE CUENTA</p>
        <h1>{token ? 'Elige una nueva contraseña' : 'Recuperar contraseña'}</h1>
        <p className="muted">
          {token
            ? 'El enlace es personal, temporal y solo se puede usar una vez.'
            : 'Ingresa el correo institucional asociado a tu cuenta.'}
        </p>
        <Aviso>{error || comprobar.error}</Aviso>
        {comprobar.cargando ? (
          <Cargando />
        ) : terminado ? (
          <Aviso tipo="exito">
            Contraseña restablecida. <Link to="/op5">Ingresar</Link>
          </Aviso>
        ) : (
          !comprobar.error && (
            <form className="formulario" onSubmit={enviar}>
              {token ? (
                <>
                  <Campo label="Nueva contraseña">
                    <input
                      type="password"
                      value={nueva}
                      onChange={(e) => setNueva(e.target.value)}
                      required
                      minLength={8}
                      maxLength={128}
                      autoComplete="new-password"
                    />
                  </Campo>
                  <Campo label="Confirma tu contraseña">
                    <input
                      type="password"
                      value={confirmacion}
                      onChange={(e) => setConfirmacion(e.target.value)}
                      required
                      autoComplete="new-password"
                    />
                  </Campo>
                </>
              ) : (
                <Campo label="Correo institucional">
                  <input
                    type="email"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </Campo>
              )}
              <button disabled={ocupado}>
                {ocupado
                  ? 'Procesando…'
                  : token
                    ? 'Guardar contraseña'
                    : 'Generar enlace de recuperación'}
              </button>
            </form>
          )
        )}
        {resultado && !token && (
          <Aviso tipo="exito">
            {resultado.mensaje}
            {import.meta.env.DEV && resultado.enlaceSimulado && (
              <p className="seccion-pequena">
                Mensaje simulado para la demostración:{' '}
                <Link
                  to={
                    new URL(resultado.enlaceSimulado).pathname +
                    new URL(resultado.enlaceSimulado).search
                  }
                >
                  Abrir enlace de recuperación
                </Link>
                . Vence en 15 minutos.
              </p>
            )}
          </Aviso>
        )}
        <Link className="enlace-volver" to="/op5">
          Volver al inicio de sesión
        </Link>
      </section>
    </div>
  );
}
