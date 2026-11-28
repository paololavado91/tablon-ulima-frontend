import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCatalogos } from '../../context/CatalogosContext';
import { api, parametros } from '../../servicios/api';
import { useConsulta, moneda, fecha } from '../../servicios/consultas';
import {
  Aviso,
  Cargando,
  Vacio,
  Imagen,
  Estado,
  Modal,
  Campo,
  Paginacion,
} from '../Compartidos/Interfaz';

export default function Publicaciones() {
  const catalogos = useCatalogos();
  const navigate = useNavigate();
  const [filtro, setFiltro] = useState({ q: '', estado: '', pagina: 1 });
  const [version, setVersion] = useState(0);
  const consulta = useConsulta(`/listings/mios?${parametros(filtro)}`, version);
  const [modal, setModal] = useState(null),
    [confirmacion, setConfirmacion] = useState(''),
    [confirmarOfertas, setConfirmarOfertas] = useState(false);
  const [error, setError] = useState(''),
    [mensaje, setMensaje] = useState(''),
    [ocupado, setOcupado] = useState(false);
  function abrir(accion, aviso, estado) {
    setModal({ accion, aviso, estado });
    setError('');
    setConfirmacion('');
    setConfirmarOfertas(false);
  }
  async function ejecutar(e) {
    e.preventDefault();
    setError('');
    setOcupado(true);
    try {
      const { accion, aviso, estado } = modal;
      if (accion === 'duplicar') {
        const data = await api(`/listings/${aviso.id}/duplicados`, {
          method: 'POST',
        });
        navigate(`/mis-publicaciones/${data.id}/editar`);
        return;
      }
      await api(`/listings/${aviso.id}${accion === 'estado' ? '/estado' : ''}`, {
        method: accion === 'eliminar' ? 'DELETE' : 'PATCH',
        body: { estado, confirmacion, confirmarOfertas },
      });
      setModal(null);
      setMensaje(accion === 'eliminar' ? 'Aviso eliminado.' : 'Estado actualizado.');
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }
  return (
    <div className="pagina">
      <div className="fila">
        <div>
          <h1>Mis publicaciones</h1>
          <p className="muted">Administra tus materiales y las ofertas que recibes.</p>
        </div>
        <Link className="boton" to="/publicar">
          Nuevo aviso
        </Link>
      </div>
      <Aviso>{consulta.error || catalogos.error}</Aviso>
      <Aviso tipo="exito">{mensaje}</Aviso>
      <div className="filtros-horizontales">
        <Campo label="Buscar en mis avisos">
          <input
            value={filtro.q}
            onChange={(e) => setFiltro({ ...filtro, q: e.target.value, pagina: 1 })}
            placeholder="Busca por título o descripción"
          />
        </Campo>
        <Campo label="Estado">
          <select
            value={filtro.estado}
            onChange={(e) => setFiltro({ ...filtro, estado: e.target.value, pagina: 1 })}
          >
            <option value="">Todos</option>
            {catalogos.data?.estadosAviso.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </Campo>
      </div>
      {consulta.cargando ? (
        <Cargando />
      ) : consulta.data?.items.length ? (
        <>
          <div className="tabla-responsive">
            <table>
              <thead>
                <tr>
                  <th>Aviso</th>
                  <th>Precio</th>
                  <th>Estado</th>
                  <th>Ofertas</th>
                  <th>Fecha</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {consulta.data.items.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <div className="aviso-en-fila">
                        <Imagen foto={a.photos[0]} alt={a.titulo} />
                        <div>
                          <strong>{a.titulo}</strong>
                          <p className="muted">{a.category?.nombre}</p>
                        </div>
                      </div>
                    </td>
                    <td>{moneda(a.precio)}</td>
                    <td>
                      <Estado>{a.estado}</Estado>
                      {a.retiradoEn && <p className="peligro">Retirado: {a.motivoRetiro}</p>}
                    </td>
                    <td>
                      <Link to="/ofertas">{a.ofertasRecibidas}</Link>
                    </td>
                    <td>{fecha(a.createdAt)}</td>
                    <td>
                      <div className="acciones compactas">
                        {!a.retiradoEn && !['Reservado', 'Vendido'].includes(a.estado) && (
                          <>
                            <Link to={`/mis-publicaciones/${a.id}/editar`}>Editar</Link>
                            <Link to={`/mis-publicaciones/${a.id}/fotos`}>Fotos</Link>
                          </>
                        )}
                        {!a.retiradoEn && (
                          <button className="enlace" onClick={() => abrir('duplicar', a)}>
                            Duplicar
                          </button>
                        )}
                        {!a.retiradoEn && ['Borrador', 'Pausado'].includes(a.estado) && (
                          <button
                            className="enlace"
                            onClick={() => abrir('estado', a, 'Publicado')}
                          >
                            Publicar
                          </button>
                        )}
                        {a.estado === 'Publicado' && (
                          <button
                            className="enlace"
                            onClick={() => abrir('estado', a, 'Pausado')}
                          >
                            Pausar
                          </button>
                        )}
                        {['Publicado', 'Pausado'].includes(a.estado) && (
                          <button
                            className="enlace"
                            onClick={() => abrir('estado', a, 'Vendido')}
                          >
                            Marcar vendido
                          </button>
                        )}
                        {!['Reservado', 'Vendido'].includes(a.estado) && (
                          <button
                            className="enlace peligro-texto"
                            onClick={() => abrir('eliminar', a)}
                          >
                            Eliminar
                          </button>
                        )}
                      </div>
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
          <Vacio
            titulo="No hay publicaciones para mostrar"
            accion="Crear mi primer aviso"
            to="/publicar"
          >
            Crea un aviso o cambia los filtros de búsqueda.
          </Vacio>
        )
      )}
      {modal && (
        <Modal
          titulo={
            modal.accion === 'eliminar'
              ? 'Eliminar aviso'
              : modal.accion === 'duplicar'
                ? 'Duplicar como borrador'
                : `Cambiar a ${modal.estado}`
          }
          cerrar={() => !ocupado && setModal(null)}
        >
          <p>{modal.aviso.titulo}</p>
          <Aviso>{error}</Aviso>
          <form onSubmit={ejecutar} className="formulario">
            {modal.accion === 'eliminar' && (
              <Campo label="Escribe ELIMINAR para confirmar">
                <input
                  value={confirmacion}
                  onChange={(e) => setConfirmacion(e.target.value)}
                  required
                  autoComplete="off"
                />
              </Campo>
            )}
            {modal.aviso.ofertasActivas > 0 &&
              modal.accion !== 'duplicar' &&
              modal.estado !== 'Publicado' && (
                <label className="check">
                  <input
                    type="checkbox"
                    checked={confirmarOfertas}
                    onChange={(e) => setConfirmarOfertas(e.target.checked)}
                    required
                  />
                  Entiendo que las ofertas activas se rechazarán.
                </label>
              )}
            {modal.accion === 'duplicar' && (
              <p>Se copiarán los datos y las fotos. La copia quedará en borrador.</p>
            )}
            <div className="acciones">
              <button
                type="button"
                className="secundario"
                onClick={() => setModal(null)}
                disabled={ocupado}
              >
                Volver
              </button>
              <button
                className={modal.accion === 'eliminar' ? 'peligro' : ''}
                disabled={
                  ocupado || (modal.accion === 'eliminar' && confirmacion !== 'ELIMINAR')
                }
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
