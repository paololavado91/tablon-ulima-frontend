import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, parametros } from '../../servicios/api';
import { useConsulta, nombre, fecha } from '../../servicios/consultas';
import {
  Aviso,
  Campo,
  Cargando,
  Vacio,
  Estado,
  Paginacion,
  Imagen,
} from '../Compartidos/Interfaz';
import './Moderacion.css';

export default function Reportes() {
  const [filtro, setFiltro] = useState({
    q: '',
    estado: '',
    tipo: '',
    pagina: 1,
  });
  const consulta = useConsulta(`/admin/reportes?${parametros(filtro)}`);
  const opciones = useConsulta('/reportes/opciones');
  const cambiar = (campo, valor) => setFiltro({ ...filtro, [campo]: valor, pagina: 1 });
  return (
    <div className="pagina h7">
      <p className="ceja">ADMINISTRACIÓN</p>
      <h1>Bandeja de reportes</h1>
      <p className="muted">Revisa los reportes y registra el resultado de cada intervención.</p>
      <div className="filtros-horizontales">
        <Campo label="Buscar reportes">
          <input
            maxLength={150}
            value={filtro.q}
            onChange={(e) => cambiar('q', e.target.value)}
            placeholder="Código, aviso, correo o motivo"
          />
        </Campo>
        <Campo label="Estado del reporte">
          <select value={filtro.estado} onChange={(e) => cambiar('estado', e.target.value)}>
            <option value="">Todos</option>
            {opciones.data?.estados.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Campo>
        <Campo label="Tipo">
          <select value={filtro.tipo} onChange={(e) => cambiar('tipo', e.target.value)}>
            <option value="">Todos</option>
            <option value="aviso">Avisos</option>
            <option value="usuario">Usuarios</option>
          </select>
        </Campo>
      </div>
      <Aviso>{consulta.error || opciones.error}</Aviso>
      {consulta.cargando ? (
        <Cargando />
      ) : consulta.data?.items.length ? (
        <>
          <p className="muted">
            {consulta.data.paginacion.total} reportes · ordenados del más antiguo al más
            reciente
          </p>
          <div className="tabla-responsive">
            <table>
              <thead>
                <tr>
                  <th>Reporte</th>
                  <th>Elemento</th>
                  <th>Motivo</th>
                  <th>Reportante</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {consulta.data.items.map((r) => (
                  <tr key={r.id}>
                    <td>#{r.id}</td>
                    <td>{r.listing?.titulo || nombre(r.denunciado)}</td>
                    <td>{r.motivo}</td>
                    <td>{nombre(r.reportante)}</td>
                    <td>{fecha(r.createdAt)}</td>
                    <td>
                      <Estado>{r.estado}</Estado>
                    </td>
                    <td>
                      <Link to={`/reportes/${r.id}`}>Ver detalle</Link>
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
          <Vacio titulo="No hay reportes con estos filtros">
            Los reportes de los usuarios aparecerán aquí.
          </Vacio>
        )
      )}
    </div>
  );
}
export function DetalleReporte() {
  const { id } = useParams();
  const [version, setVersion] = useState(0),
    [accion, setAccion] = useState('revisar'),
    [motivo, setMotivo] = useState('');
  const [error, setError] = useState(''),
    [mensaje, setMensaje] = useState(''),
    [ocupado, setOcupado] = useState(false);
  const consulta = useConsulta(`/admin/reportes/${id}`, version);
  const r = consulta.data;
  async function enviar(e) {
    e.preventDefault();
    setOcupado(true);
    setError('');
    setMensaje('');
    try {
      await api(`/admin/reportes/${id}`, {
        method: 'PATCH',
        body: { accion, motivo },
      });
      setMotivo('');
      setMensaje('Acción registrada.');
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }
  const persona = r?.denunciado || r?.listing?.vendedor;
  return (
    <div className="pagina h7">
      <Link to="/reportes">← Bandeja de reportes</Link>
      <Aviso>{consulta.error}</Aviso>
      {consulta.cargando ? (
        <Cargando />
      ) : (
        r && (
          <>
            <div className="fila seccion">
              <h1>Reporte #{r.id}</h1>
              <Estado>{r.estado}</Estado>
            </div>
            <div className="detalle-layout seccion">
              <section className="tarjeta panel">
                <h2>{r.listing ? 'Aviso reportado' : 'Usuario reportado'}</h2>
                {r.listing && (
                  <div className="h7-producto">
                    <Imagen foto={r.listing.photos[0]} alt={r.listing.titulo} />
                    <div>
                      <h3>{r.listing.titulo}</h3>
                      <p>{r.listing.category?.nombre}</p>
                      <p>
                        {r.listing.retiradoEn ? 'Retirado por moderación' : r.listing.estado}
                      </p>
                      <Link to={`/aviso/${r.listing.id}`}>Ver aviso</Link>
                    </div>
                  </div>
                )}
                <p>
                  Cuenta: <Link to={`/usuarios/${persona?.id}`}>{nombre(persona)}</Link>
                  {persona?.bloqueado && ' · Bloqueada'}
                </p>
                <div className="separador" />
                <h3>Motivo: {r.motivo}</h3>
                <p className="texto-largo">{r.descripcion}</p>
                <p className="muted">
                  Reportado por{' '}
                  <Link to={`/usuarios/${r.reportante.id}`}>{nombre(r.reportante)}</Link> ·{' '}
                  {fecha(r.createdAt)}
                </p>
              </section>
              <aside className="tarjeta panel">
                <h2>Resolver reporte</h2>
                <Aviso>{error}</Aviso>
                <Aviso tipo="exito">{mensaje}</Aviso>
                {['Recibido', 'En revisión'].includes(r.estado) ? (
                  <form className="formulario" onSubmit={enviar}>
                    <Campo label="Acción">
                      <select value={accion} onChange={(e) => setAccion(e.target.value)}>
                        <option value="revisar">Poner en revisión</option>
                        <option value="atender">Marcar como atendido</option>
                        <option value="desestimar">Desestimar</option>
                        {r.listing && !r.listing.retiradoEn && (
                          <option value="retirar">Retirar aviso y atender</option>
                        )}
                        {!persona?.bloqueado && persona?.rol === 'usuario' && (
                          <option value="bloquear">Bloquear cuenta y atender</option>
                        )}
                      </select>
                    </Campo>
                    <Campo
                      label="Motivo de la decisión"
                      ayuda="Quedará registrado con tu nombre y la fecha."
                    >
                      <textarea
                        required
                        minLength={10}
                        maxLength={500}
                        value={motivo}
                        onChange={(e) => setMotivo(e.target.value)}
                      />
                    </Campo>
                    {['retirar', 'bloquear'].includes(accion) && (
                      <p className="aviso-mensaje">
                        {accion === 'bloquear'
                          ? 'La cuenta no podrá ingresar. Se retirarán sus avisos y se cerrarán sus negociaciones pendientes.'
                          : 'El aviso dejará de mostrarse en el catálogo. Se cerrarán sus ofertas y acuerdos pendientes.'}{' '}
                        Las entregas completadas se conservan.
                      </p>
                    )}
                    <button disabled={ocupado}>
                      {ocupado ? 'Guardando…' : 'Confirmar acción'}
                    </button>
                  </form>
                ) : (
                  <p>El reporte ya fue resuelto. Su historial se conserva a continuación.</p>
                )}
              </aside>
            </div>
            <section className="tarjeta panel seccion">
              <h2>Historial de atención</h2>
              {r.moderationActions.length ? (
                r.moderationActions.map((a) => (
                  <article className="h7-evento" key={a.id}>
                    <strong>{a.accion}</strong>
                    <p className="texto-largo">{a.motivo}</p>
                    <p className="muted">
                      {nombre(a.actor)} · {new Date(a.createdAt).toLocaleString('es-PE')}
                    </p>
                  </article>
                ))
              ) : (
                <p className="muted">Todavía no hay intervenciones.</p>
              )}
            </section>
          </>
        )
      )}
    </div>
  );
}
