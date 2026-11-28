import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCatalogos } from '../../context/CatalogosContext';
import { useConsulta } from '../../servicios/consultas';
import { api } from '../../servicios/api';
import { Aviso, Cargando, Vacio, TarjetaAviso, Paginacion, Campo } from '../Compartidos/Interfaz';
export default function Catalogo({ favoritos = false }) {
  const [params, setParams] = useSearchParams();
  const catalogos = useCatalogos();
  const [version, setVersion] = useState(0),
    [error, setError] = useState(''),
    [mensaje, setMensaje] = useState('');
  const consulta = useConsulta(`${favoritos ? '/favoritos' : '/listings'}?${params}`, version);
  function cambiar(campo, valor) {
    const nuevos = new URLSearchParams(params);
    if (valor) nuevos.set(campo, valor);
    else nuevos.delete(campo);
    if (campo !== 'pagina') nuevos.delete('pagina');
    setParams(nuevos);
  }
  async function quitar(id) {
    setError('');
    try {
      await api(`/favoritos/${id}`, { method: 'DELETE' });
      setVersion((v) => v + 1);
      setMensaje('Aviso quitado de favoritos.');
    } catch (err) {
      setError(err.message);
    }
  }
  const opciones = catalogos.data;
  const filtrosActivos = [...params.entries()].filter(([k]) => !['pagina', 'orden'].includes(k));
  const etiqueta = (k, v) =>
    k === 'categoryId'
      ? opciones?.categorias.find((c) => String(c.id) === v)?.nombre || v
      : k === 'courseId'
        ? opciones?.cursos.find((c) => String(c.id) === v)?.nombre || v
        : k === 'min'
          ? `Desde S/ ${v}`
          : k === 'max'
            ? `Hasta S/ ${v}`
            : v;
  return (
    <div className="pagina">
      <h1>{favoritos ? 'Mis favoritos' : 'Catálogo de materiales'}</h1>
      <p className="muted">
        {favoritos
          ? 'Tus avisos guardados. También verás si alguno ya se vendió.'
          : 'Encuentra lo que necesitas para este ciclo.'}
      </p>
      <Aviso>{error || catalogos.error}</Aviso>
      <Aviso tipo="exito">{mensaje}</Aviso>
      <div className="catalogo-layout seccion">
        <aside className="tarjeta panel filtros">
          <h2>Filtros</h2>
          <Campo label="Buscar">
            <input
              value={params.get('q') || ''}
              onChange={(e) => cambiar('q', e.target.value)}
              placeholder="Título o descripción"
            />
          </Campo>
          {[
            ['categoryId', 'Categoría', opciones?.categorias],
            ['courseId', 'Curso', opciones?.cursos],
          ].map(([key, label, lista]) => (
            <Campo key={key} label={label}>
              <select value={params.get(key) || ''} onChange={(e) => cambiar(key, e.target.value)}>
                <option value="">Todos</option>
                {lista?.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.nombre}
                  </option>
                ))}
              </select>
            </Campo>
          ))}
          <div className="dos-columnas">
            <Campo label="Precio mínimo">
              <input
                type="number"
                min="0"
                step="0.01"
                value={params.get('min') || ''}
                onChange={(e) => cambiar('min', e.target.value)}
              />
            </Campo>
            <Campo label="Precio máximo">
              <input
                type="number"
                min="0"
                step="0.01"
                value={params.get('max') || ''}
                onChange={(e) => cambiar('max', e.target.value)}
              />
            </Campo>
          </div>
          <Campo label="Estado del producto">
            <select
              value={params.get('condicion') || ''}
              onChange={(e) => cambiar('condicion', e.target.value)}
            >
              <option value="">Todos</option>
              {opciones?.condiciones.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Campo>
          <button className="secundario" onClick={() => setParams({})}>
            Limpiar filtros
          </button>
        </aside>
        <section>
          <div className="fila">
            <p>
              <strong>{consulta.data?.paginacion.total ?? '—'}</strong> avisos encontrados
            </p>
            <Campo label="Ordenar">
              <select
                value={params.get('orden') || 'fecha'}
                onChange={(e) => cambiar('orden', e.target.value)}
              >
                <option value="fecha">Más recientes</option>
                <option value="precio-asc">Menor precio</option>
                <option value="precio-desc">Mayor precio</option>
              </select>
            </Campo>
          </div>
          {filtrosActivos.length > 0 && (
            <div className="chips">
              {filtrosActivos.map(([k, v]) => (
                <button
                  className="chip"
                  key={k}
                  onClick={() => cambiar(k, '')}
                  aria-label={`Quitar filtro ${etiqueta(k, v)}`}
                >
                  {etiqueta(k, v)} ×
                </button>
              ))}
            </div>
          )}
          <Aviso>{consulta.error}</Aviso>
          {consulta.cargando ? (
            <Cargando />
          ) : consulta.data?.items.length ? (
            <>
              <div className="rejilla-avisos">
                {consulta.data.items.map((a) => (
                  <TarjetaAviso
                    key={a.id}
                    aviso={a}
                    accion={
                      favoritos && (
                        <button className="enlace" onClick={() => quitar(a.id)}>
                          Quitar de favoritos
                        </button>
                      )
                    }
                  />
                ))}
              </div>
              <Paginacion
                datos={consulta.data.paginacion}
                cambiar={(p) => cambiar('pagina', String(p))}
              />
            </>
          ) : (
            !consulta.error && (
              <Vacio
                titulo={
                  favoritos
                    ? 'Aún no tienes favoritos con estos filtros'
                    : 'No encontramos avisos con estos filtros'
                }
                accion="Explorar catálogo"
                to="/verCatalogo"
              >
                {favoritos
                  ? 'Guarda avisos desde su detalle para encontrarlos aquí.'
                  : 'Prueba otra búsqueda o vuelve cuando se publiquen nuevos materiales.'}
              </Vacio>
            )
          )}
        </section>
      </div>
    </div>
  );
}
