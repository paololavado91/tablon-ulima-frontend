import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useSesion } from '../../context/SesionContext';
import { useCatalogos } from '../../context/CatalogosContext';
import { api, parametros } from '../../servicios/api';
import { useConsulta, nombre, fecha } from '../../servicios/consultas';
import { Aviso, Campo, Cargando, Vacio, Estado, Paginacion } from '../Compartidos/Interfaz';
import './Moderacion.css';

export default function Usuarios() {
  const [busqueda] = useSearchParams();
  const [filtro, setFiltro] = useState({
    estado: '',
    carrera: '',
    rol: '',
    pagina: 1,
  });
  const q = busqueda.get('q') || '';
  const [texto, setTexto] = useState(q);
  const [anterior, setAnterior] = useState(q);
  if (anterior !== q) {
    setAnterior(q);
    setTexto(q);
    setFiltro({ estado: '', carrera: '', rol: '', pagina: 1 });
  }
  const consulta = useConsulta(`/admin/usuarios?${parametros({ ...filtro, q: texto })}`);
  const catalogos = useCatalogos();
  const cambiar = (k, v) => setFiltro({ ...filtro, [k]: v, pagina: 1 });
  return (
    <div className="pagina h7">
      <p className="ceja">ADMINISTRACIÓN</p>
      <h1>Usuarios</h1>
      <p className="muted">Consulta las cuentas y su actividad en el tablón.</p>
      <div className="filtros-horizontales">
        <Campo label="Buscar usuarios">
          <input
            maxLength={150}
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              cambiar('pagina', 1);
            }}
            placeholder="Nombre, apellido o correo"
          />
        </Campo>
        <Campo label="Estado de cuenta">
          <select value={filtro.estado} onChange={(e) => cambiar('estado', e.target.value)}>
            <option value="">Todos</option>
            <option value="activos">Activos</option>
            <option value="bloqueados">Bloqueados</option>
          </select>
        </Campo>
        <Campo label="Carrera">
          <select value={filtro.carrera} onChange={(e) => cambiar('carrera', e.target.value)}>
            <option value="">Todas</option>
            {catalogos.data?.carreras.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Campo>
        <Campo label="Rol">
          <select value={filtro.rol} onChange={(e) => cambiar('rol', e.target.value)}>
            <option value="">Todos</option>
            <option value="usuario">Usuario</option>
            <option value="admin">Administrador</option>
          </select>
        </Campo>
      </div>
      <Aviso>{consulta.error || catalogos.error}</Aviso>
      {consulta.cargando ? (
        <Cargando />
      ) : consulta.data?.items.length ? (
        <>
          <p className="muted">{consulta.data.paginacion.total} cuentas encontradas</p>
          <div className="tabla-responsive">
            <table>
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Correo</th>
                  <th>Carrera</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {consulta.data.items.map((u) => (
                  <tr key={u.id}>
                    <td>{nombre(u)}</td>
                    <td>{u.correo}</td>
                    <td>{u.carrera}</td>
                    <td>{u.rol === 'admin' ? 'Administrador' : 'Usuario'}</td>
                    <td>
                      <Estado>{u.bloqueado ? 'Bloqueada' : 'Activa'}</Estado>
                    </td>
                    <td>
                      <Link to={`/usuarios/${u.id}`}>Ver ficha</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion
            datos={consulta.data.paginacion}
            cambiar={(pagina) => setFiltro({ ...filtro, pagina })}
          />
        </>
      ) : (
        !consulta.error && (
          <Vacio titulo="No hay usuarios con estos filtros">
            Prueba con otro nombre o estado.
          </Vacio>
        )
      )}
    </div>
  );
}
export function DetalleUsuario() {
  const { id } = useParams();
  const { usuario } = useSesion();
  const [version, setVersion] = useState(0),
    [motivo, setMotivo] = useState('');
  const [error, setError] = useState(''),
    [mensaje, setMensaje] = useState(''),
    [ocupado, setOcupado] = useState(false);
  const consulta = useConsulta(`/admin/usuarios/${id}`, version),
    u = consulta.data;
  async function enviar(e) {
    e.preventDefault();
    setError('');
    setMensaje('');
    setOcupado(true);
    try {
      await api(`/admin/usuarios/${id}`, {
        method: 'PATCH',
        body: { accion: u.bloqueado ? 'desbloquear' : 'bloquear', motivo },
      });
      setMotivo('');
      setMensaje('Estado de la cuenta actualizado.');
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }
  return (
    <div className="pagina h7">
      <Link to="/usuarios">← Usuarios</Link>
      <Aviso>{consulta.error}</Aviso>
      {consulta.cargando ? (
        <Cargando />
      ) : (
        u && (
          <>
            <div className="fila seccion">
              <div>
                <h1>{nombre(u)}</h1>
                <p>{u.correo}</p>
                <p className="muted">
                  {u.carrera} · {u.ciclo} · desde {fecha(u.createdAt)}
                </p>
              </div>
              <Estado>{u.bloqueado ? 'Bloqueada' : 'Activa'}</Estado>
            </div>
            <div className="detalle-layout seccion">
              <section>
                <div className="metricas">
                  <div>
                    <strong>{u.actividad.reportesRecibidos}</strong>
                    <span>reportes recibidos</span>
                  </div>
                  <div>
                    <strong>{u.actividad.calificaciones}</strong>
                    <span>calificaciones recibidas</span>
                  </div>
                </div>
                <section className="tarjeta panel seccion">
                  <h2>Publicaciones recientes</h2>
                  {u.actividad.publicaciones.length ? (
                    u.actividad.publicaciones.map((a) => (
                      <p className="h7-evento" key={a.id}>
                        <Link to={`/aviso/${a.id}`}>{a.titulo}</Link> ·{' '}
                        {a.retiradoEn ? 'Retirado por moderación' : a.estado} ·{' '}
                        {fecha(a.updatedAt)}
                      </p>
                    ))
                  ) : (
                    <p>Sin publicaciones.</p>
                  )}
                </section>
                <section className="tarjeta panel seccion">
                  <h2>Negociaciones recientes</h2>
                  {u.actividad.ofertas.length ? (
                    u.actividad.ofertas.map((a) => (
                      <p key={a.id}>
                        Oferta #{a.id} · {a.estado} · {fecha(a.updatedAt)}
                      </p>
                    ))
                  ) : (
                    <p>Sin ofertas.</p>
                  )}
                  <h3 className="seccion-pequena">Acuerdos recientes</h3>
                  {u.actividad.acuerdos.length ? (
                    u.actividad.acuerdos.map((a) => (
                      <p key={a.id}>
                        {a.codigo} · {a.estado} · {fecha(a.updatedAt)}
                      </p>
                    ))
                  ) : (
                    <p>Sin acuerdos.</p>
                  )}
                </section>
              </section>
              <aside className="tarjeta panel">
                <h2>Moderación de la cuenta</h2>
                <Aviso>{error}</Aviso>
                <Aviso tipo="exito">{mensaje}</Aviso>
                {u.rol === 'admin' || u.id === usuario.id ? (
                  <p>Las cuentas administradoras no se bloquean desde este panel.</p>
                ) : (
                  <form className="formulario" onSubmit={enviar}>
                    <p>
                      {u.bloqueado
                        ? 'Al desbloquear se permitirá iniciar sesión de nuevo. Los avisos retirados seguirán fuera del catálogo.'
                        : 'Al bloquear se cerrarán sus sesiones, se retirarán sus avisos y se cancelarán sus negociaciones pendientes. Las entregas completadas se conservarán.'}
                    </p>
                    <Campo label="Motivo de la intervención">
                      <textarea
                        required
                        minLength={10}
                        maxLength={500}
                        value={motivo}
                        onChange={(e) => setMotivo(e.target.value)}
                      />
                    </Campo>
                    <button disabled={ocupado}>
                      {ocupado
                        ? 'Guardando…'
                        : u.bloqueado
                          ? 'Desbloquear cuenta'
                          : 'Bloquear cuenta'}
                    </button>
                  </form>
                )}
              </aside>
            </div>
            <section className="tarjeta panel seccion">
              <h2>Historial de moderación</h2>
              {u.actividad.historial.length ? (
                u.actividad.historial.map((a) => (
                  <article className="h7-evento" key={a.id}>
                    <strong>{a.accion}</strong>
                    <p>{a.motivo}</p>
                    <p className="muted">
                      {nombre(a.actor)} · {new Date(a.createdAt).toLocaleString('es-PE')}
                    </p>
                  </article>
                ))
              ) : (
                <p>Sin intervenciones registradas.</p>
              )}
            </section>
          </>
        )
      )}
    </div>
  );
}
