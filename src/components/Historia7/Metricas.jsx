import { useState } from 'react';
import { parametros } from '../../servicios/api';
import { useConsulta } from '../../servicios/consultas';
import { Aviso, Campo, Cargando } from '../Compartidos/Interfaz';
import './Moderacion.css';
export default function Metricas() {
  const [filtro, setFiltro] = useState({ desde: '', hasta: '' });
  const consulta = useConsulta(`/admin/metricas?${parametros(filtro)}`),
    data = consulta.data;
  const totalOfertas = data?.ofertas.reduce((n, o) => n + o.cantidad, 0) || 0;
  return (
    <div className="pagina h7">
      <p className="ceja">ADMINISTRACIÓN</p>
      <h1>Tablero de métricas</h1>
      <p className="muted">La actividad registrada en el tablón, por rango de fechas.</p>
      <div className="filtros-horizontales">
        <Campo label="Desde">
          <input
            type="date"
            value={filtro.desde}
            max={filtro.hasta || undefined}
            onChange={(e) => setFiltro({ ...filtro, desde: e.target.value })}
          />
        </Campo>
        <Campo label="Hasta">
          <input
            type="date"
            value={filtro.hasta}
            min={filtro.desde || undefined}
            onChange={(e) => setFiltro({ ...filtro, hasta: e.target.value })}
          />
        </Campo>
        <button className="secundario" onClick={() => setFiltro({ desde: '', hasta: '' })}>
          Ver todo el historial
        </button>
      </div>
      <Aviso>{consulta.error}</Aviso>
      {consulta.cargando ? (
        <Cargando />
      ) : (
        data && (
          <>
            <div className="metricas h7-metricas">
              <div>
                <strong>{data.publicados}</strong>
                <span>avisos publicados</span>
              </div>
              <div>
                <strong>{data.vendidos}</strong>
                <span>avisos vendidos</span>
              </div>
              <div>
                <strong>
                  {data.promedioDias == null ? '—' : `${data.promedioDias.toFixed(1)} días`}
                </strong>
                <span>tiempo promedio hasta la venta</span>
              </div>
              <div>
                <strong>{totalOfertas}</strong>
                <span>ofertas creadas</span>
              </div>
            </div>
            <p className="muted">
              Las publicaciones cuentan por su primera publicación; las ventas, por su fecha de
              venta; y las ofertas, por su fecha de creación. El promedio incluye los avisos
              vendidos en el periodo que tienen fecha de publicación.
            </p>
            <div className="detalle-layout seccion">
              <section className="tarjeta panel">
                <h2>Avisos por categoría</h2>
                <div className="tabla-responsive">
                  <table>
                    <thead>
                      <tr>
                        <th>Categoría</th>
                        <th>Publicados</th>
                        <th>Vendidos</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.categorias.map((c) => (
                        <tr key={c.id}>
                          <td>{c.nombre}</td>
                          <td>{c.publicados}</td>
                          <td>{c.vendidos}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
              <section className="tarjeta panel">
                <h2>Ofertas por estado</h2>
                {data.ofertas.map((o) => (
                  <div className="h7-barra" key={o.estado}>
                    <span>{o.estado}</span>
                    <progress
                      max={totalOfertas || 1}
                      value={o.cantidad}
                      aria-label={`${o.estado}: ${o.cantidad}`}
                    />
                    <strong>{o.cantidad}</strong>
                  </div>
                ))}
                {!totalOfertas && <p className="muted">No hay ofertas en este periodo.</p>}
              </section>
            </div>
          </>
        )
      )}
    </div>
  );
}
