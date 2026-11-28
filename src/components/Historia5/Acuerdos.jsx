import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useConsulta, moneda, nombre, fecha } from '../../servicios/consultas';
import { Aviso, Cargando, Vacio, Imagen, Estado } from '../Compartidos/Interfaz';
export default function Acuerdos() {
  const [tab, setTab] = useState('todos'),
    [version, setVersion] = useState(0);
  const consulta = useConsulta('/acuerdos', version);
  const filas = consulta.data || [];
  const cerrados = (a) => ['Entregado', 'Cancelado'].includes(a.estado);
  const lista = filas.filter(
    (a) => tab === 'todos' || (tab === 'cerrados' ? cerrados(a) : !cerrados(a)),
  );
  return (
    <div className="pagina">
      <div className="fila">
        <div>
          <h1>Mis acuerdos</h1>
          <p className="muted">
            {filas.length} acuerdos · {filas.filter((a) => !cerrados(a)).length} en curso
          </p>
        </div>
        <button className="secundario" onClick={() => setVersion((v) => v + 1)}>
          Actualizar
        </button>
      </div>
      <div className="tabs">
        <button aria-pressed={tab === 'todos'} onClick={() => setTab('todos')}>
          Todos · {filas.length}
        </button>
        <button aria-pressed={tab === 'curso'} onClick={() => setTab('curso')}>
          En curso · {filas.filter((a) => !cerrados(a)).length}
        </button>
        <button aria-pressed={tab === 'cerrados'} onClick={() => setTab('cerrados')}>
          Cerrados · {filas.filter(cerrados).length}
        </button>
      </div>
      <Aviso>{consulta.error}</Aviso>
      {consulta.cargando ? (
        <Cargando />
      ) : lista.length ? (
        <div className="lista-tarjetas">
          {lista.map((a) => (
            <article className="tarjeta panel oferta-fila" key={a.id}>
              <Imagen foto={a.listing.photos[0]} alt={a.listing.titulo} />
              <div>
                <h3>{a.listing.titulo}</h3>
                <p className="muted">
                  {a.codigo} · {a.soyComprador ? 'compras a' : 'vendes a'}{' '}
                  {nombre(a.soyComprador ? a.vendedor : a.comprador)}
                </p>
                <p>
                  {a.lugar
                    ? `${a.lugar} · ${fecha(a.fecha)} · ${a.hora}`
                    : 'Sin punto de encuentro definido'}
                </p>
              </div>
              <strong className="precio">{moneda(a.monto)}</strong>
              <Estado>{a.estado}</Estado>
              <div className="acciones compactas">
                <Link to={`/detalle-acuerdo/${a.id}`} className="boton secundario">
                  Ver detalle
                </Link>
                {a.puedoCalificar && <Link to={`/historia6/calificar/${a.id}`}>Calificar</Link>}
              </div>
            </article>
          ))}
        </div>
      ) : (
        !consulta.error && (
          <Vacio titulo="No hay acuerdos para mostrar" accion="Ver ofertas" to="/ofertas">
            Al aceptar una oferta se genera el acuerdo de entrega.
          </Vacio>
        )
      )}
    </div>
  );
}
