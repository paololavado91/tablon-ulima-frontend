import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCatalogos } from '../../context/CatalogosContext';
import { useConsulta, moneda, nombre, fecha, fechaHoy } from '../../servicios/consultas';
import { api } from '../../servicios/api';
import { Aviso, Cargando, Imagen, Estado, Campo, Modal } from '../Compartidos/Interfaz';
export default function DetalleAcuerdo({ coordinar = false }) {
  const { id } = useParams();
  const catalogos = useCatalogos();
  const [version, setVersion] = useState(0);
  const consulta = useConsulta(`/acuerdos/${id}`, version);
  const [datos, setDatos] = useState({ lugar: '', fecha: '', hora: '', mensaje: '' }),
    [modal, setModal] = useState(null),
    [motivo, setMotivo] = useState(''),
    [comentario, setComentario] = useState('');
  const [error, setError] = useState(''),
    [mensaje, setMensaje] = useState(''),
    [errores, setErrores] = useState({}),
    [ocupado, setOcupado] = useState(false);
  const a = consulta.data;
  useEffect(() => {
    if (a)
      setDatos({ lugar: a.lugar || '', fecha: a.fecha || '', hora: a.hora || '', mensaje: '' });
  }, [a]);
  async function actuar(accion, extra = {}) {
    setError('');
    setMensaje('');
    setErrores({});
    setOcupado(true);
    try {
      await api(`/acuerdos/${id}`, { method: 'PATCH', body: { accion, ...extra } });
      setModal(null);
      setMensaje(
        accion === 'confirmar'
          ? 'Tu confirmación quedó registrada.'
          : accion === 'proponer'
            ? 'Propuesta enviada. Espera la respuesta de la contraparte.'
            : 'Acuerdo actualizado.',
      );
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.message);
      setErrores(err.errores || {});
    } finally {
      setOcupado(false);
    }
  }
  const cerrado = a && ['Entregado', 'Cancelado'].includes(a.estado);
  const puedeCoordinar = a && !cerrado && !a.confirmoComprador && !a.confirmoVendedor;
  return (
    <div className="pagina">
      <Link to="/acuerdos">Mis acuerdos</Link>
      <Aviso>{consulta.error || catalogos.error || (!modal && error)}</Aviso>
      <Aviso tipo="exito">{mensaje}</Aviso>
      {consulta.cargando ? (
        <Cargando />
      ) : (
        a && (
          <>
            <div className="fila">
              <div>
                <h1>Acuerdo {a.codigo}</h1>
                <Estado>{a.estado}</Estado>
              </div>
              <button className="secundario" onClick={() => setVersion((v) => v + 1)}>
                Actualizar
              </button>
            </div>
            <div className="detalle-layout seccion">
              <section>
                <article className="tarjeta panel">
                  <div className="aviso-en-fila">
                    <Imagen foto={a.listing.photos[0]} alt={a.listing.titulo} />
                    <div>
                      <h2>{a.listing.titulo}</h2>
                      <p className="precio">{moneda(a.monto)}</p>
                      <Link to={`/aviso/${a.listingId}`}>Ver aviso</Link>
                    </div>
                  </div>
                </article>
                <section className="tarjeta panel seccion">
                  <h2>Datos del encuentro</h2>
                  {a.lugar ? (
                    <>
                      <p>
                        <strong>{a.lugar}</strong> · {fecha(a.fecha)} · {a.hora}
                      </p>
                      {a.mensajePropuesta && <p className="texto-largo">{a.mensajePropuesta}</p>}
                    </>
                  ) : (
                    <p>Aún no propusieron un punto y horario.</p>
                  )}
                  {a.estado === 'Propuesta' && (
                    <Aviso tipo="info">
                      {a.puedoAceptar
                        ? 'Recibiste una propuesta. Puedes aceptarla o proponer una alternativa.'
                        : 'Tu propuesta está esperando respuesta.'}
                    </Aviso>
                  )}
                  <div className="acciones">
                    {a.puedoAceptar && (
                      <button disabled={ocupado} onClick={() => setModal('aceptar')}>
                        Aceptar propuesta
                      </button>
                    )}
                    {puedeCoordinar && !coordinar && (
                      <Link className="boton secundario" to={`/coordinar-encuentro/${a.id}`}>
                        {a.lugar ? 'Proponer alternativa' : 'Coordinar encuentro'}
                      </Link>
                    )}
                  </div>
                  {a.estado === 'Acordado' && (
                    <>
                      <p className="ceja seccion-pequena">CÓDIGO DE ENTREGA</p>
                      <strong className="codigo-entrega">{a.codigoEntrega}</strong>
                      <p className="muted">Compártelo solo al momento del encuentro.</p>
                      <p>
                        {a.yoConfirmo
                          ? 'Ya confirmaste la entrega. Falta la confirmación de la otra parte.'
                          : 'Confirma únicamente cuando la entrega se haya realizado.'}
                      </p>
                      {!a.yoConfirmo && (
                        <button disabled={ocupado} onClick={() => setModal('confirmar')}>
                          Confirmar entrega
                        </button>
                      )}
                    </>
                  )}
                  {a.estado === 'Entregado' && (
                    <Aviso tipo="exito">
                      Ambas partes confirmaron la entrega el {fecha(a.fechaEntrega)}.{' '}
                      <Link to={`/historia6/calificar/${a.id}`}>Calificar a la contraparte</Link>
                    </Aviso>
                  )}
                  {a.estado === 'Cancelado' && (
                    <Aviso>
                      {a.motivoCancelacion}
                      {a.comentarioCancelacion && `: ${a.comentarioCancelacion}`}
                    </Aviso>
                  )}
                </section>
                {puedeCoordinar && coordinar && (
                  <section className="tarjeta panel seccion">
                    <h2>{a.lugar ? 'Proponer una alternativa' : 'Proponer punto y horario'}</h2>
                    <form
                      className="formulario"
                      onSubmit={(e) => {
                        e.preventDefault();
                        actuar('proponer', datos);
                      }}
                    >
                      <Campo label="Punto de encuentro" error={errores.puntos}>
                        <select
                          value={datos.lugar}
                          onChange={(e) => setDatos({ ...datos, lugar: e.target.value })}
                          required
                        >
                          <option value="">Selecciona</option>
                          {catalogos.data?.puntos.map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      </Campo>
                      <div className="dos-columnas">
                        <Campo label="Fecha" error={errores.fecha}>
                          <input
                            type="date"
                            min={fechaHoy()}
                            value={datos.fecha}
                            onInput={(e) =>
                              setDatos((actual) => ({ ...actual, fecha: e.target.value }))
                            }
                            onChange={(e) =>
                              setDatos((actual) => ({ ...actual, fecha: e.target.value }))
                            }
                            required
                          />
                        </Campo>
                        <Campo label="Franja horaria" error={errores.horarios}>
                          <select
                            value={datos.hora}
                            onChange={(e) => setDatos({ ...datos, hora: e.target.value })}
                            required
                          >
                            <option value="">Selecciona</option>
                            {catalogos.data?.horarios.map((v) => (
                              <option key={v}>{v}</option>
                            ))}
                          </select>
                        </Campo>
                      </div>
                      <Campo label="Mensaje (opcional)" error={errores.mensaje}>
                        <textarea
                          value={datos.mensaje}
                          onChange={(e) => setDatos({ ...datos, mensaje: e.target.value })}
                          maxLength={500}
                        />
                      </Campo>
                      <button disabled={ocupado}>
                        {ocupado ? 'Enviando…' : 'Enviar propuesta'}
                      </button>
                    </form>
                  </section>
                )}
                <section className="tarjeta panel seccion">
                  <h2>Trazabilidad del acuerdo</h2>
                  <ol className="trazabilidad">
                    {a.agreementEvents.map((ev) => (
                      <li key={ev.id}>
                        <strong>{ev.tipo}</strong>
                        <p>{ev.descripcion}</p>
                        <small className="muted">
                          {fecha(ev.createdAt)} ·{' '}
                          {new Date(ev.createdAt).toLocaleTimeString('es-PE', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}{' '}
                          · {nombre(ev.actor)}
                        </small>
                      </li>
                    ))}
                  </ol>
                </section>
              </section>
              <aside>
                <section className="tarjeta panel">
                  <h2>Participantes</h2>
                  {[
                    ['Comprador', a.comprador],
                    ['Vendedor', a.vendedor],
                  ].map(([rol, u]) => (
                    <div className="seccion-pequena" key={rol}>
                      <p className="ceja">{rol}</p>
                      <Link to={`/vendedor/${u.id}`}>{nombre(u)}</Link>
                      <p className="muted">{u.carrera}</p>
                      {u.telefono && <p>{u.telefono}</p>}
                    </div>
                  ))}
                  <p className="muted seccion-pequena">
                    Los teléfonos solo se muestran a las partes de este acuerdo.
                  </p>
                </section>
                {!cerrado && (
                  <button
                    className="peligro secundario seccion-pequena"
                    onClick={() => {
                      setError('');
                      setModal('cancelar');
                    }}
                  >
                    Cancelar acuerdo
                  </button>
                )}
              </aside>
            </div>
          </>
        )
      )}
      {modal && a && (
        <Modal
          titulo={
            modal === 'cancelar'
              ? 'Cancelar acuerdo'
              : modal === 'confirmar'
                ? '¿La entrega se realizó?'
                : 'Aceptar punto y horario'
          }
          cerrar={() => !ocupado && setModal(null)}
        >
          <Aviso>{error}</Aviso>
          <form
            className="formulario"
            onSubmit={(e) => {
              e.preventDefault();
              actuar(modal, { motivo, comentario });
            }}
          >
            {modal === 'cancelar' ? (
              <>
                <p>El motivo quedará en el historial y el aviso volverá al catálogo.</p>
                <Campo label="Motivo obligatorio">
                  <select value={motivo} onChange={(e) => setMotivo(e.target.value)} required>
                    <option value="">Selecciona un motivo</option>
                    {catalogos.data?.motivosCancelacion.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </Campo>
                <Campo label="Comentario (opcional)">
                  <textarea
                    value={comentario}
                    onChange={(e) => setComentario(e.target.value)}
                    maxLength={500}
                  />
                </Campo>
              </>
            ) : (
              <p>
                {modal === 'confirmar'
                  ? 'Se registrará tu confirmación. El acuerdo se cierra cuando ambos confirmen.'
                  : `${a.lugar} · ${fecha(a.fecha)} · ${a.hora}. Al aceptar se genera el código de entrega.`}
              </p>
            )}
            <div className="acciones">
              <button
                type="button"
                className="secundario"
                disabled={ocupado}
                onClick={() => setModal(null)}
              >
                Volver
              </button>
              <button
                className={modal === 'cancelar' ? 'peligro' : ''}
                disabled={ocupado || (modal === 'cancelar' && !motivo)}
              >
                {ocupado ? 'Guardando…' : 'Confirmar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
