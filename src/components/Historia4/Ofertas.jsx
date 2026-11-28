import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCatalogos } from '../../context/CatalogosContext';
import { useConsulta, moneda, nombre, fecha } from '../../servicios/consultas';
import { parametros } from '../../servicios/api';
import { Aviso, Cargando, Vacio, Imagen, Estado, Campo } from '../Compartidos/Interfaz';
export default function Ofertas() {
  const [params, setParams] = useSearchParams();
  const tipo = params.get('tipo') === 'enviadas' ? 'enviadas' : 'recibidas';
  const catalogos = useCatalogos();
  const [estado, setEstado] = useState(''),
    [orden, setOrden] = useState('fecha');
  const consulta = useConsulta(`/ofertas?${parametros({ tipo, estado, orden })}`);
  const grupos = (consulta.data || []).reduce((total, o) => {
    const clave = tipo === 'recibidas' ? o.listingId : 'enviadas';
    (total[clave] ||= []).push(o);
    return total;
  }, {});
  return (
    <div className="pagina">
      <h1>Mis ofertas</h1>
      <p className="muted">Sigue tus negociaciones y responde a las propuestas.</p>
      <div className="tabs">
        <button
          aria-pressed={tipo === 'recibidas'}
          onClick={() => setParams({ tipo: 'recibidas' })}
        >
          Recibidas
        </button>
        <button aria-pressed={tipo === 'enviadas'} onClick={() => setParams({ tipo: 'enviadas' })}>
          Enviadas
        </button>
      </div>
      <div className="filtros-horizontales">
        <Campo label="Estado">
          <select value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos</option>
            {catalogos.data?.estadosOferta.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </Campo>
        <Campo label="Ordenar">
          <select value={orden} onChange={(e) => setOrden(e.target.value)}>
            <option value="fecha">Más recientes</option>
            <option value="monto">Mayor monto</option>
          </select>
        </Campo>
      </div>
      <Aviso>{consulta.error || catalogos.error}</Aviso>
      {consulta.cargando ? (
        <Cargando />
      ) : consulta.data?.length ? (
        Object.entries(grupos).map(([key, items]) => (
          <section key={key} className="seccion">
            <div className="fila">
              <h2>{tipo === 'recibidas' ? items[0].listing.titulo : 'Ofertas que enviaste'}</h2>
              <span className="muted">{items.length} ofertas</span>
            </div>
            <div className="lista-tarjetas">
              {items.map((o) => (
                <article className="tarjeta panel oferta-fila" key={o.id}>
                  <Imagen foto={o.listing.photos[0]} alt={o.listing.titulo} />
                  <div>
                    <h3>
                      <Link to={`/ofertas/${o.id}`}>
                        {tipo === 'recibidas' ? nombre(o.comprador) : o.listing.titulo}
                      </Link>
                    </h3>
                    <p className="muted">
                      {tipo === 'recibidas' ? o.listing.titulo : `Vendedor: ${nombre(o.vendedor)}`}
                    </p>
                    <p className="muted">Actualizada el {fecha(o.updatedAt)}</p>
                  </div>
                  <div>
                    <strong className="precio">{moneda(o.monto)}</strong>
                    <p className="muted">sobre {moneda(o.listing.precio)}</p>
                  </div>
                  <Estado>{o.estado}</Estado>
                  <Link className="boton secundario" to={`/ofertas/${o.id}`}>
                    {o.puedoResponder ? 'Responder' : 'Ver negociación'}
                  </Link>
                </article>
              ))}
            </div>
          </section>
        ))
      ) : (
        !consulta.error && (
          <Vacio
            titulo={
              tipo === 'recibidas' ? 'Todavía no recibiste ofertas' : 'Todavía no enviaste ofertas'
            }
            accion={tipo === 'recibidas' ? 'Ver mis publicaciones' : 'Explorar catálogo'}
            to={tipo === 'recibidas' ? '/mis-publicaciones' : '/verCatalogo'}
          >
            Tus negociaciones aparecerán aquí.
          </Vacio>
        )
      )}
    </div>
  );
}
