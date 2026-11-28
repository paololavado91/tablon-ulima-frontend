import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useConsulta, nombre, fecha } from '../../servicios/consultas';
import { Aviso, Cargando, Vacio, Paginacion, TarjetaAviso } from '../Compartidos/Interfaz';
import './Reputacion.css';
import { Reportar } from '../Historia7/Reportar';

export function Estrellas({ puntaje }) {
  return (
    <span
      className="p6-estrellas"
      role="img"
      aria-label={
        puntaje == null ? 'Sin calificaciones' : `${Number(puntaje).toFixed(1)} de 5 estrellas`
      }
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={n <= Math.round(puntaje || 0) ? 'p6-estrella-llena' : 'p6-estrella-vacia'}
          aria-hidden="true"
        >
          ★
        </span>
      ))}
    </span>
  );
}
export function ResumenReputacion({ data }) {
  return (
    data && (
      <section className="tarjeta panel">
        <div className="p6-resumen-fila">
          <strong className="p6-promedio">{data.promedio?.toFixed(1) ?? '—'}</strong>
          <div>
            <Estrellas puntaje={data.promedio} />
            <p>{data.cantidad} calificaciones recibidas</p>
          </div>
        </div>
        <div className="p6-distribucion">
          {[5, 4, 3, 2, 1].map((n) => (
            <div key={n}>
              <span>{n} ★</span>
              <progress
                aria-label={`${n} estrellas`}
                max={data.cantidad || 1}
                value={data.distribucion[n]}
              />
              <span>{data.distribucion[n]}</span>
            </div>
          ))}
        </div>
        <div className="metricas">
          <div>
            <strong>{data.acuerdosCerrados}</strong>
            <span>acuerdos cerrados</span>
          </div>
          <div>
            <strong>{data.porcentajeEntregasConfirmadas} %</strong>
            <span>entregas confirmadas</span>
          </div>
        </div>
        {data.confiable && (
          <span className="estado estado-entregado">Vendedor/a confiable</span>
        )}
        <p className="muted seccion-pequena">
          El distintivo requiere más de diez acuerdos cerrados y un promedio de al menos 4.5.
          Solo cuentan las calificaciones de acuerdos entregados y confirmados por ambas partes.
        </p>
      </section>
    )
  );
}
export function TarjetaCalificacion({ item, acciones }) {
  return (
    <article className="tarjeta panel">
      <div className="fila">
        <h3>
          <Link to={`/vendedor/${item.autor.id}`}>{nombre(item.autor)}</Link>
        </h3>
        <Estrellas puntaje={item.puntaje} />
      </div>
      <p className="muted">
        {fecha(item.createdAt)} · {item.acuerdo.codigo} · {item.acuerdo.producto}
      </p>
      <p className="texto-largo seccion-pequena">{item.comentario || 'Sin comentario.'}</p>
      {acciones}
    </article>
  );
}
export default function Reputacion() {
  const { id } = useParams();
  const [puntaje, setPuntaje] = useState('todos'),
    [pagina, setPagina] = useState(1);
  const resumen = useConsulta(`/usuarios/${id}/reputacion`);
  const comentarios = useConsulta(
    `/usuarios/${id}/calificaciones?puntaje=${puntaje}&pagina=${pagina}`,
  );
  const avisos = useConsulta(`/listings?userId=${id}&limite=12`);
  const u = resumen.data?.usuario;
  return (
    <div className="pagina">
      <Link to="/verCatalogo">Catálogo</Link>
      <Aviso>{resumen.error}</Aviso>
      {resumen.cargando ? (
        <Cargando />
      ) : (
        u && (
          <>
            <div className="fila">
              <div>
                <h1>{nombre(u)}</h1>
                <p className="muted">
                  {u.carrera} · {u.ciclo} · en el tablón desde {fecha(u.createdAt)}
                </p>
              </div>
              {resumen.data.confiable && <EstadoConfiable />}
              <Reportar usuarioId={u.id} />
            </div>
            <div className="detalle-layout seccion">
              <section>
                <h2>Comentarios recibidos</h2>
                <div className="chips">
                  <button
                    className="chip"
                    aria-pressed={puntaje === 'todos'}
                    onClick={() => {
                      setPuntaje('todos');
                      setPagina(1);
                    }}
                  >
                    Todos
                  </button>
                  {['5', '4', '3-o-menos'].map((n) => (
                    <button
                      key={n}
                      className="chip"
                      aria-pressed={puntaje === n}
                      onClick={() => {
                        setPuntaje(n);
                        setPagina(1);
                      }}
                    >
                      {n === '3-o-menos' ? '3 ★ o menos' : `${n} ★`}
                    </button>
                  ))}
                </div>
                <Aviso>{comentarios.error}</Aviso>
                {comentarios.cargando ? (
                  <Cargando />
                ) : comentarios.data?.items.length ? (
                  <>
                    <div className="lista-tarjetas">
                      {comentarios.data.items.map((item) => (
                        <TarjetaCalificacion key={item.id} item={item} />
                      ))}
                    </div>
                    <Paginacion datos={comentarios.data.paginacion} cambiar={setPagina} />
                  </>
                ) : (
                  !comentarios.error && (
                    <Vacio titulo="No hay calificaciones con este puntaje">
                      Los comentarios aparecerán después de completar los acuerdos.
                    </Vacio>
                  )
                )}
              </section>
              <aside>
                <ResumenReputacion data={resumen.data} />
              </aside>
            </div>
            <section className="seccion">
              <h2>Publicaciones de {u.nombres}</h2>
              <Aviso>{avisos.error}</Aviso>
              {avisos.cargando ? (
                <Cargando />
              ) : avisos.data?.items.length ? (
                <>
                  <div className="rejilla-avisos">
                    {avisos.data.items.map((a) => (
                      <TarjetaAviso key={a.id} aviso={a} />
                    ))}
                  </div>
                  {avisos.data.paginacion.total > avisos.data.items.length && (
                    <Link to={`/verCatalogo?userId=${id}`}>Ver todas sus publicaciones</Link>
                  )}
                </>
              ) : (
                !avisos.error && (
                  <Vacio titulo="Sin publicaciones activas">
                    Este usuario no tiene avisos publicados en este momento.
                  </Vacio>
                )
              )}
            </section>
          </>
        )
      )}
    </div>
  );
}
function EstadoConfiable() {
  return <span className="estado estado-entregado">Vendedor/a confiable</span>;
}
