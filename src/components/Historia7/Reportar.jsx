import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSesion } from '../../context/SesionContext';
import { api } from '../../servicios/api';
import { useConsulta, fecha } from '../../servicios/consultas';
import { Aviso, Campo, Modal, Cargando, Vacio, Estado } from '../Compartidos/Interfaz';

export function Reportar({ listingId, usuarioId }) {
  const { usuario } = useSesion();
  const [abierto, setAbierto] = useState(false);
  const [motivo, setMotivo] = useState(''),
    [descripcion, setDescripcion] = useState('');
  const [error, setError] = useState(''),
    [mensaje, setMensaje] = useState(''),
    [ocupado, setOcupado] = useState(false);
  const opciones = useConsulta(abierto ? '/reportes/opciones' : null);
  if (usuario?.rol !== 'usuario' || usuario.id === usuarioId) return null;
  async function enviar(e) {
    e.preventDefault();
    setError('');
    setOcupado(true);
    try {
      const data = await api('/reportes', {
        method: 'POST',
        body: { listingId, usuarioId, motivo, descripcion },
      });
      setMensaje(`Reporte #${data.id} recibido. Puedes consultar su estado en Mis reportes.`);
      setAbierto(false);
      setMotivo('');
      setDescripcion('');
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }
  return (
    <div className="seccion-pequena">
      <button
        className="enlace peligro"
        onClick={() => {
          setAbierto(true);
          setError('');
          setMensaje('');
        }}
      >
        Reportar {listingId ? 'aviso' : 'usuario'}
      </button>
      <Aviso tipo="exito">{mensaje}</Aviso>
      {abierto && (
        <Modal
          titulo={`Reportar ${listingId ? 'aviso' : 'usuario'}`}
          cerrar={() => !ocupado && setAbierto(false)}
        >
          <p>Describe lo ocurrido para que el administrador pueda revisarlo.</p>
          <Aviso>{error || opciones.error}</Aviso>
          <form className="formulario" onSubmit={enviar}>
            <Campo label="Motivo">
              <select required value={motivo} onChange={(e) => setMotivo(e.target.value)}>
                <option value="">Selecciona</option>
                {opciones.data?.motivos.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </Campo>
            <Campo label="Descripción" ayuda="Entre 30 y 1500 caracteres.">
              <textarea
                required
                minLength={30}
                maxLength={1500}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
              />
            </Campo>
            <button disabled={ocupado || opciones.cargando || !opciones.data}>
              {ocupado ? 'Enviando…' : 'Enviar reporte'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
export function RetirarAviso({ id, actualizado }) {
  const { usuario } = useSesion();
  const [abierto, setAbierto] = useState(false),
    [motivo, setMotivo] = useState('');
  const [ocupado, setOcupado] = useState(false),
    [error, setError] = useState('');
  if (usuario?.rol !== 'admin') return null;
  async function enviar(e) {
    e.preventDefault();
    setError('');
    setOcupado(true);
    try {
      await api(`/admin/listings/${id}/retiro`, {
        method: 'PATCH',
        body: { motivo },
      });
      setAbierto(false);
      actualizado();
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }
  return (
    <div className="seccion">
      <button className="secundario" onClick={() => setAbierto(true)}>
        Retirar aviso
      </button>
      {abierto && (
        <Modal titulo="Retirar aviso del catálogo" cerrar={() => !ocupado && setAbierto(false)}>
          <p>
            Se cerrarán sus ofertas y acuerdos pendientes. El historial y las entregas
            completadas se conservan.
          </p>
          <Aviso>{error}</Aviso>
          <form className="formulario" onSubmit={enviar}>
            <Campo label="Motivo del retiro">
              <textarea
                required
                minLength={10}
                maxLength={500}
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
              />
            </Campo>
            <button disabled={ocupado}>{ocupado ? 'Guardando…' : 'Confirmar retiro'}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
export default function MisReportes() {
  const consulta = useConsulta('/reportes/mios');
  return (
    <div className="pagina">
      <h1>Mis reportes</h1>
      <p className="muted">Consulta el estado de los reportes que enviaste.</p>
      <Aviso>{consulta.error}</Aviso>
      {consulta.cargando ? (
        <Cargando />
      ) : consulta.data?.length ? (
        <div className="lista-tarjetas seccion">
          {consulta.data.map((r) => (
            <article className="tarjeta panel" key={r.id}>
              <div className="fila">
                <h2>Reporte #{r.id}</h2>
                <Estado>{r.estado}</Estado>
              </div>
              <p>
                {r.motivo} · {fecha(r.createdAt)}
              </p>
              <p className="texto-largo">{r.descripcion}</p>
            </article>
          ))}
        </div>
      ) : (
        !consulta.error && (
          <Vacio titulo="Todavía no has enviado reportes">
            Puedes reportar un aviso desde su detalle o una cuenta desde su perfil público.
          </Vacio>
        )
      )}
      <Link to="/verCatalogo">Volver al catálogo</Link>
    </div>
  );
}
