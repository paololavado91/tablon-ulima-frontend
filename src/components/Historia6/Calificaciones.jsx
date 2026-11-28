import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSesion } from '../../context/SesionContext';
import { useConsulta, nombre, fecha } from '../../servicios/consultas';
import { api } from '../../servicios/api';
import { Aviso, Cargando, Vacio, Modal, Paginacion } from '../Compartidos/Interfaz';
import { TarjetaCalificacion, ResumenReputacion } from './Reputacion';
export default function Calificaciones() {
  const { usuario } = useSesion();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'recibidas' ? 'recibidas' : 'emitidas';
  const [pagina, setPagina] = useState(1),
    [version, setVersion] = useState(0),
    [eliminar, setEliminar] = useState(null),
    [error, setError] = useState(''),
    [mensaje, setMensaje] = useState(''),
    [ocupado, setOcupado] = useState(false);
  const lista = useConsulta(`/calificaciones?tipo=${tab}&pagina=${pagina}`, version),
    acuerdos = useConsulta('/acuerdos-calificables', version),
    resumen = useConsulta(`/usuarios/${usuario.id}/reputacion`, version);
  const pendientes = (acuerdos.data || []).filter((a) => !a.calificacion);
  async function confirmar() {
    setError('');
    setOcupado(true);
    try {
      await api(`/calificaciones/${eliminar.id}`, { method: 'DELETE' });
      setEliminar(null);
      setMensaje('Calificación eliminada. La reputación se actualizó.');
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }
  return (
    <div className="pagina">
      <div className="fila">
        <h1>Mis calificaciones</h1>
        <Link to={`/vendedor/${usuario.id}`}>Ver mi perfil público</Link>
      </div>
      <div className="tabs">
        {['emitidas', 'recibidas'].map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            onClick={() => {
              setParams({ tab: t });
              setPagina(1);
            }}
          >
            {t === 'emitidas' ? 'Emitidas' : 'Recibidas'}
          </button>
        ))}
      </div>
      <Aviso>{lista.error || acuerdos.error || resumen.error || (!eliminar && error)}</Aviso>
      <Aviso tipo="exito">{mensaje}</Aviso>
      <div className="detalle-layout">
        <section>
          {tab === 'emitidas' && pendientes.length > 0 && (
            <section className="seccion">
              <h2>Pendientes de calificar · {pendientes.length}</h2>
              <div className="lista-tarjetas">
                {pendientes.map((a) => (
                  <article className="tarjeta panel fila" key={a.id}>
                    <div>
                      <h3>{a.listing.titulo}</h3>
                      <p className="muted">
                        {a.codigo} · a {nombre(a.soyComprador ? a.vendedor : a.comprador)}
                      </p>
                    </div>
                    <Link className="boton" to={`/historia6/calificar/${a.id}`}>
                      Calificar
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          )}
          {lista.cargando ? (
            <Cargando />
          ) : lista.data?.items.length ? (
            <>
              <p className="muted seccion-pequena">
                {lista.data.paginacion.total} calificaciones {tab}
              </p>
              <div className="lista-tarjetas">
                {lista.data.items.map((item) => (
                  <TarjetaCalificacion
                    key={item.id}
                    item={item}
                    acciones={
                      tab === 'emitidas' && (
                        <div className="fila seccion-pequena">
                          <p className="muted">
                            Para {nombre(item.receptor)} ·{' '}
                            {item.puedeEditar
                              ? `Editable hasta ${fecha(item.editableHasta)}`
                              : 'Plazo de edición vencido'}
                          </p>
                          {item.puedeEditar && (
                            <div className="acciones">
                              <Link to={`/historia6/calificar/${item.acuerdoId}`}>Editar</Link>
                              <button
                                className="enlace peligro-texto"
                                onClick={() => {
                                  setError('');
                                  setEliminar(item);
                                }}
                              >
                                Eliminar
                              </button>
                            </div>
                          )}
                        </div>
                      )
                    }
                  />
                ))}
              </div>
              <Paginacion datos={lista.data.paginacion} cambiar={setPagina} />
            </>
          ) : (
            !lista.error && (
              <Vacio titulo={`Todavía no tienes calificaciones ${tab}`}>
                Las calificaciones se habilitan después de que ambas partes confirman la entrega.
              </Vacio>
            )
          )}
        </section>
        <aside>
          <ResumenReputacion data={resumen.data} />
        </aside>
      </div>
      {eliminar && (
        <Modal titulo="Eliminar calificación" cerrar={() => !ocupado && setEliminar(null)}>
          <Aviso>{error}</Aviso>
          <p>Tu comentario dejará de aparecer en el perfil y el promedio se recalculará.</p>
          <div className="acciones">
            <button className="secundario" disabled={ocupado} onClick={() => setEliminar(null)}>
              Volver
            </button>
            <button className="peligro" disabled={ocupado} onClick={confirmar}>
              {ocupado ? 'Eliminando…' : 'Eliminar calificación'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
