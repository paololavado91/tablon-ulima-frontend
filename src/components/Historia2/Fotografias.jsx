import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../servicios/api';
import { prepararFoto } from '../../servicios/fotos';
import { useConsulta } from '../../servicios/consultas';
import { Aviso, Cargando, Imagen, Modal } from '../Compartidos/Interfaz';
export default function Fotografias() {
  const { id } = useParams();
  const location = useLocation(),
    navigate = useNavigate();
  const [version, setVersion] = useState(0);
  const consulta = useConsulta(`/listings/${id}`, version);
  const [error, setError] = useState(''),
    [mensaje, setMensaje] = useState(location.state?.mensaje || ''),
    [ocupado, setOcupado] = useState(false),
    [eliminar, setEliminar] = useState(null);
  async function subir(e) {
    const archivos = Array.from(e.target.files || []);
    e.target.value = '';
    if (!archivos.length) return;
    setError('');
    setMensaje('');
    if ((consulta.data?.photos.length || 0) + archivos.length > 6) {
      setError('Cada aviso admite hasta seis fotografías.');
      return;
    }
    setOcupado(true);
    let guardadas = 0;
    try {
      for (const archivo of archivos) {
        await api(`/listings/${id}/fotos`, { method: 'POST', body: await prepararFoto(archivo) });
        guardadas++;
      }
      setMensaje(`Se guardaron ${guardadas} fotografías.`);
    } catch (err) {
      setError(`${guardadas ? `Se guardaron ${guardadas} fotos. ` : ''}${err.message}`);
    } finally {
      setOcupado(false);
      setVersion((v) => v + 1);
    }
  }
  async function cambiar(fotoId, quitar = false) {
    setError('');
    setOcupado(true);
    try {
      await api(`/listings/${id}/fotos/${fotoId}`, { method: quitar ? 'DELETE' : 'PATCH' });
      setEliminar(null);
      setVersion((v) => v + 1);
      setMensaje(quitar ? 'Foto eliminada.' : 'Foto principal actualizada.');
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }
  async function publicar() {
    setError('');
    setOcupado(true);
    try {
      await api(`/listings/${id}/estado`, { method: 'PATCH', body: { estado: 'Publicado' } });
      navigate('/mis-publicaciones');
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  }
  return (
    <div className="pagina">
      <Link to="/mis-publicaciones">Mis publicaciones</Link>
      <h1>Fotografías del aviso</h1>
      <p className="muted">Hasta seis imágenes. Las fotos grandes se reducen antes de guardarse.</p>
      <Aviso>{error || consulta.error}</Aviso>
      <Aviso tipo="exito">{mensaje}</Aviso>
      {consulta.cargando ? (
        <Cargando />
      ) : (
        consulta.data && (
          <section className="tarjeta panel">
            <h2>{consulta.data.titulo}</h2>
            <div className="rejilla-fotos">
              {consulta.data.photos.map((f) => (
                <article className="foto-editor" key={f.id}>
                  <Imagen foto={f} alt={consulta.data.titulo} />
                  <div className="acciones">
                    {f.esPrincipal ? (
                      <span className="estado">Principal</span>
                    ) : (
                      <button className="enlace" disabled={ocupado} onClick={() => cambiar(f.id)}>
                        Hacer principal
                      </button>
                    )}
                    <button
                      className="enlace peligro-texto"
                      disabled={ocupado}
                      onClick={() => setEliminar(f)}
                    >
                      Eliminar
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <label className="zona-carga">
              Agregar fotografías
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={subir}
                disabled={ocupado || consulta.data.photos.length >= 6}
              />
            </label>
            <div className="acciones">
              <Link className="boton secundario" to="/mis-publicaciones">
                Guardar y volver
              </Link>
              {consulta.data.estado !== 'Publicado' && (
                <button disabled={ocupado || !consulta.data.photos.length} onClick={publicar}>
                  {ocupado ? 'Guardando…' : 'Publicar aviso'}
                </button>
              )}
            </div>
          </section>
        )
      )}
      {eliminar && (
        <Modal titulo="Eliminar fotografía" cerrar={() => !ocupado && setEliminar(null)}>
          <p>La foto se quitará de este aviso.</p>
          <div className="acciones">
            <button className="secundario" disabled={ocupado} onClick={() => setEliminar(null)}>
              Volver
            </button>
            <button
              className="peligro"
              disabled={ocupado}
              onClick={() => cambiar(eliminar.id, true)}
            >
              Eliminar foto
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
