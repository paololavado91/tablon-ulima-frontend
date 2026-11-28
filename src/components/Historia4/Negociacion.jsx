import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useConsulta, moneda, nombre, fecha } from '../../servicios/consultas';
import { api } from '../../servicios/api';
import { Aviso, Cargando, Imagen, Estado, Modal, Campo } from '../Compartidos/Interfaz';
export default function Negociacion() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [version, setVersion] = useState(0),
    [accion, setAccion] = useState(null),
    [monto, setMonto] = useState(''),
    [mensaje, setMensaje] = useState('');
  const [error, setError] = useState(''),
    [exito, setExito] = useState(''),
    [ocupado, setOcupado] = useState(false);
  const consulta = useConsulta(`/ofertas/${id}`, version);
  const o = consulta.data;
  function abrir(tipo) {
    setAccion(tipo);
    setMonto('');
    setMensaje('');
    setError('');
  }
  async function responder(e) {
    e.preventDefault();
    setError('');
    setOcupado(true);
    try {
      const data = await api(`/ofertas/${id}`, {
        method: 'PATCH',
        body: { accion, monto, mensaje },
      });
      setAccion(null);
      if (data.acuerdoId) {
        navigate(`/detalle-acuerdo/${data.acuerdoId}`);
        return;
      }
      setVersion((v) => v + 1);
      setExito('Tu respuesta quedó registrada.');
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }
  const titulo =
    accion === 'aceptar'
      ? 'Aceptar propuesta'
      : accion === 'rechazar'
        ? 'Rechazar propuesta'
        : accion === 'retirar'
          ? 'Retirar mi oferta'
          : 'Enviar contraoferta';
  return (
    <div className="pagina">
      <Link to="/ofertas">Mis ofertas</Link>
      <Aviso>{consulta.error || (!accion && error)}</Aviso>
      <Aviso tipo="exito">{exito}</Aviso>
      {consulta.cargando ? (
        <Cargando />
      ) : (
        o && (
          <>
            <div className="fila">
              <div>
                <h1>Negociación con {nombre(o.soyComprador ? o.vendedor : o.comprador)}</h1>
                <p className="muted">
                  Iniciada el {fecha(o.createdAt)} · {o.offerEvents.length} movimientos
                </p>
              </div>
              <Estado>{o.estado}</Estado>
            </div>
            <div className="detalle-layout seccion">
              <section>
                <div className="historial">
                  {o.offerEvents.map((ev) => (
                    <article className="tarjeta panel" key={ev.id}>
                      <div className="fila">
                        <strong>{nombre(ev.actor)}</strong>
                        <Estado>{ev.tipo}</Estado>
                      </div>
                      <p className="muted">
                        {fecha(ev.createdAt)} ·{' '}
                        {new Date(ev.createdAt).toLocaleTimeString('es-PE', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      {ev.monto != null && <p className="precio">{moneda(ev.monto)}</p>}
                      {ev.mensaje && <p className="texto-largo">{ev.mensaje}</p>}
                    </article>
                  ))}
                </div>
                {o.puedoResponder ? (
                  <section className="tarjeta panel seccion">
                    <h2>Te toca responder</h2>
                    <p>
                      Propuesta vigente: <strong>{moneda(o.monto)}</strong> · vence el{' '}
                      {fecha(o.venceEn)}.
                    </p>
                    <div className="acciones">
                      <button onClick={() => abrir('aceptar')}>Aceptar {moneda(o.monto)}</button>
                      <button className="secundario" onClick={() => abrir('contraofertar')}>
                        Contraofertar
                      </button>
                      <button className="peligro" onClick={() => abrir('rechazar')}>
                        Rechazar
                      </button>
                    </div>
                  </section>
                ) : (
                  ['Enviada', 'Contraofertada'].includes(o.estado) && (
                    <Aviso tipo="info">
                      La contraparte debe responder. Puedes actualizar esta página para consultar
                      los cambios.
                    </Aviso>
                  )
                )}
                {o.puedoRetirar && (
                  <button className="secundario seccion-pequena" onClick={() => abrir('retirar')}>
                    Retirar mi oferta
                  </button>
                )}
                {o.estado === 'Aceptada' && (
                  <Link className="boton" to="/acuerdos">
                    Coordinar la entrega en Mis acuerdos
                  </Link>
                )}
              </section>
              <aside className="tarjeta panel">
                <p className="ceja">AVISO EN NEGOCIACIÓN</p>
                <Imagen
                  className="imagen-resumen"
                  foto={o.listing.photos[0]}
                  alt={o.listing.titulo}
                />
                <h2>
                  <Link to={`/aviso/${o.listingId}`}>{o.listing.titulo}</Link>
                </h2>
                <p className="precio">{moneda(o.listing.precio)}</p>
                <p className="muted">{o.listing.estadoProducto}</p>
                <div className="separador" />
                <p className="ceja">CONTRAPARTE</p>
                <Link to={`/vendedor/${o.soyComprador ? o.vendedorId : o.compradorId}`}>
                  {nombre(o.soyComprador ? o.vendedor : o.comprador)}
                </Link>
              </aside>
            </div>
          </>
        )
      )}
      {accion && o && (
        <Modal titulo={titulo} cerrar={() => !ocupado && setAccion(null)}>
          <Aviso>{error}</Aviso>
          <form className="formulario" onSubmit={responder}>
            {accion === 'contraofertar' ? (
              <>
                <p>
                  Propuesta recibida: {moneda(o.monto)} · precio pedido: {moneda(o.listing.precio)}.
                </p>
                <Campo label="Monto de tu contraoferta (S/)">
                  <input
                    type="number"
                    min={o.listing.aceptaOfertas ? o.listing.montoMinimo || 0.01 : o.listing.precio}
                    max={o.listing.precio}
                    step="0.01"
                    value={monto}
                    onChange={(e) => setMonto(e.target.value)}
                    required
                  />
                </Campo>
                <Campo label="Mensaje (opcional)">
                  <textarea
                    value={mensaje}
                    onChange={(e) => setMensaje(e.target.value)}
                    maxLength={500}
                  />
                </Campo>
              </>
            ) : (
              <p>
                {accion === 'aceptar'
                  ? `Se reservará el aviso por ${moneda(o.monto)} y se generará el acuerdo de entrega.`
                  : accion === 'retirar'
                    ? 'Tu oferta dejará de estar activa.'
                    : 'La negociación se cerrará con esta propuesta rechazada.'}
              </p>
            )}
            <div className="acciones">
              <button
                type="button"
                className="secundario"
                disabled={ocupado}
                onClick={() => setAccion(null)}
              >
                Volver
              </button>
              <button disabled={ocupado}>{ocupado ? 'Guardando…' : 'Confirmar'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
