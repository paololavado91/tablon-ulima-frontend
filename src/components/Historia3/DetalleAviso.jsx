import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSesion } from '../../context/SesionContext';
import { useConsulta, moneda, nombre, fecha } from '../../servicios/consultas';
import { api } from '../../servicios/api';
import { Aviso, Cargando, Imagen, Estado, Campo, Modal } from '../Compartidos/Interfaz';
import { Reportar, RetirarAviso } from '../Historia7/Reportar';
export default function DetalleAviso() {
  const { id } = useParams();
  const { usuario } = useSesion();
  const navigate = useNavigate();
  const [version, setVersion] = useState(0);
  const consulta = useConsulta(`/listings/${id}`, version);
  const reputacion = useConsulta(
    consulta.data ? `/usuarios/${consulta.data.userId}/reputacion` : null,
  );
  const [foto, setFoto] = useState(0),
    [modal, setModal] = useState(false),
    [monto, setMonto] = useState(''),
    [texto, setTexto] = useState('');
  const [error, setError] = useState(''),
    [errores, setErrores] = useState({}),
    [mensaje, setMensaje] = useState(''),
    [ocupado, setOcupado] = useState(false);
  function pedirSesion() {
    if (!usuario) {
      navigate('/op5', { state: { desde: `/aviso/${id}` } });
      return false;
    }
    return true;
  }
  async function favorito() {
    if (!pedirSesion()) return;
    setError('');
    setOcupado(true);
    try {
      await api(`/favoritos/${id}`, {
        method: consulta.data.esFavorito ? 'DELETE' : 'PUT',
      });
      setMensaje(consulta.data.esFavorito ? 'Quitado de favoritos.' : 'Guardado en favoritos.');
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }
  async function enviarOferta(e) {
    e.preventDefault();
    setError('');
    setErrores({});
    setOcupado(true);
    try {
      const data = await api(`/listings/${id}/ofertas`, {
        method: 'POST',
        body: { monto, mensaje: texto },
      });
      navigate(`/ofertas/${data.id}`);
    } catch (err) {
      setError(err.message);
      setErrores(err.errores || {});
    } finally {
      setOcupado(false);
    }
  }
  const a = consulta.data;
  return (
    <div className="pagina">
      <Link to="/verCatalogo">Catálogo</Link>
      <Aviso>{consulta.error || (!modal && error)}</Aviso>
      <Aviso tipo="exito">{mensaje}</Aviso>
      {consulta.cargando ? (
        <Cargando />
      ) : (
        a && (
          <div className="detalle-layout seccion">
            <section>
              <div className="galeria-principal">
                <Imagen foto={a.photos[foto] || a.photos[0]} alt={a.titulo} />
              </div>
              <div className="miniaturas">
                {a.photos.map((f, i) => (
                  <button
                    key={f.id}
                    onClick={() => setFoto(i)}
                    aria-label={`Ver fotografía ${i + 1}`}
                    aria-pressed={i === foto}
                  >
                    <Imagen foto={f} alt="" />
                  </button>
                ))}
              </div>
              <section className="tarjeta panel seccion">
                <h2>Descripción</h2>
                <p className="texto-largo">{a.descripcion}</p>
              </section>
            </section>
            <section className="tarjeta panel detalle-resumen">
              <div className="fila">
                <span className="etiqueta">{a.category?.nombre}</span>
                <Estado>{a.estado}</Estado>
              </div>
              <h1>{a.titulo}</h1>
              {a.retiradoEn && <Aviso>Retirado por moderación: {a.motivoRetiro}</Aviso>}
              <p className="precio grande">{moneda(a.precio)}</p>
              <p className="muted">
                {a.estadoProducto}
                {a.course?.nombre && ` · ${a.course.nombre}`}
              </p>
              <p className="muted">Publicado: {fecha(a.publicadoEn)}</p>
              <div className="separador" />
              {a.aceptaOfertas ? (
                <p>
                  Acepta ofertas
                  {a.montoMinimo != null && ` desde ${moneda(a.montoMinimo)}`}.
                </p>
              ) : (
                <p>Precio fijo: el vendedor no acepta montos inferiores.</p>
              )}
              {usuario?.id === a.userId ? (
                <Link className="boton" to="/mis-publicaciones">
                  Administrar mi publicación
                </Link>
              ) : a.estado === 'Publicado' && !a.retiradoEn ? (
                a.ofertaActiva ? (
                  <Link className="boton" to={`/ofertas/${a.ofertaActiva.id}`}>
                    Ver mi oferta activa
                  </Link>
                ) : (
                  <button
                    disabled={usuario && usuario.rol !== 'usuario'}
                    onClick={() => {
                      if (pedirSesion()) {
                        setError('');
                        setModal(true);
                      }
                    }}
                  >
                    Enviar una oferta
                  </button>
                )
              ) : (
                <Aviso tipo="info">
                  {a.estado === 'Vendido'
                    ? 'Este material ya se vendió.'
                    : 'El material está reservado para un acuerdo.'}
                </Aviso>
              )}
              {(!usuario || usuario.rol === 'usuario') && (
                <button
                  className="secundario"
                  onClick={favorito}
                  disabled={ocupado || (!a.esFavorito && a.estado !== 'Publicado')}
                >
                  {a.esFavorito ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                </button>
              )}
              <div className="separador" />
              <p className="ceja">PUBLICADO POR</p>
              <h3>
                <Link to={`/vendedor/${a.userId}`}>{nombre(a.vendedor)}</Link>
              </h3>
              <p className="muted">
                {a.vendedor.carrera} · {a.vendedor.ciclo}
              </p>
              <p>
                {reputacion.data?.promedio != null
                  ? `${reputacion.data.promedio.toFixed(1)} ★ · ${reputacion.data.cantidad} calificaciones`
                  : 'Sin calificaciones todavía'}
              </p>
              <Link to={`/vendedor/${a.userId}`}>Ver perfil y publicaciones →</Link>
              {usuario?.id !== a.userId && !a.retiradoEn && <Reportar listingId={a.id} />}
              {!a.retiradoEn && (
                <RetirarAviso id={a.id} actualizado={() => setVersion((v) => v + 1)} />
              )}
            </section>
          </div>
        )
      )}
      {modal && a && (
        <Modal titulo="Enviar una oferta" cerrar={() => !ocupado && setModal(false)}>
          <p>{a.titulo}</p>
          <p>
            Precio pedido: <strong>{moneda(a.precio)}</strong>
          </p>
          <Aviso>{error}</Aviso>
          <form className="formulario" onSubmit={enviarOferta}>
            <Campo
              label="Monto de tu oferta (S/)"
              error={errores.monto}
              ayuda={a.montoMinimo ? `Mínimo aceptado: ${moneda(a.montoMinimo)}` : undefined}
            >
              <input
                type="number"
                min={a.aceptaOfertas ? a.montoMinimo || 0.01 : a.precio}
                max={a.precio}
                step="0.01"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                required
                autoFocus
              />
            </Campo>
            <Campo label="Mensaje (opcional)" error={errores.mensaje}>
              <textarea
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                maxLength={500}
                rows={3}
              />
            </Campo>
            <p className="muted">
              Solo puedes tener una oferta activa por aviso. Las propuestas sin respuesta vencen
              en siete días.
            </p>
            <div className="acciones">
              <button
                type="button"
                className="secundario"
                disabled={ocupado}
                onClick={() => setModal(false)}
              >
                Cancelar
              </button>
              <button disabled={ocupado}>{ocupado ? 'Enviando…' : 'Enviar oferta'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
