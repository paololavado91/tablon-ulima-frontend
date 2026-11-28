import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCatalogos } from '../../context/CatalogosContext';
import { api } from '../../servicios/api';
import { useConsulta } from '../../servicios/consultas';
import { Aviso, Campo, Cargando } from '../Compartidos/Interfaz';
export default function FormularioAviso() {
  const { id } = useParams();
  const navigate = useNavigate();
  const catalogos = useCatalogos();
  const consulta = useConsulta(id ? `/listings/${id}` : null);
  const [datos, setDatos] = useState({
    titulo: '',
    descripcion: '',
    categoryId: '',
    courseId: '',
    estadoProducto: '',
    precio: '',
    aceptaOfertas: true,
    montoMinimo: '',
  });
  const [ocupado, setOcupado] = useState(false),
    [error, setError] = useState(''),
    [errores, setErrores] = useState({});
  useEffect(() => {
    if (consulta.data)
      setDatos({
        ...consulta.data,
        courseId: consulta.data.courseId || '',
        montoMinimo: consulta.data.montoMinimo ?? '',
      });
  }, [consulta.data]);
  const cambiar = (e) =>
    setDatos({
      ...datos,
      [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
    });
  async function guardar(e) {
    e.preventDefault();
    setError('');
    setErrores({});
    setOcupado(true);
    if (
      datos.aceptaOfertas &&
      datos.montoMinimo !== '' &&
      Number(datos.montoMinimo) > Number(datos.precio)
    ) {
      setErrores({ montoMinimo: 'El mínimo no puede ser mayor que el precio.' });
      setOcupado(false);
      return;
    }
    try {
      const aviso = await api(id ? `/listings/${id}` : '/listings', {
        method: id ? 'PATCH' : 'POST',
        body: datos,
      });
      navigate(`/mis-publicaciones/${aviso.id}/fotos`, {
        state: {
          mensaje: id ? 'Cambios guardados.' : 'Borrador creado. Agrega tus fotos y publícalo.',
        },
      });
    } catch (err) {
      setError(err.message);
      setErrores(err.errores || {});
    } finally {
      setOcupado(false);
    }
  }
  return (
    <div className="pagina">
      <Link to="/mis-publicaciones">Mis publicaciones</Link>
      <h1>{id ? 'Editar aviso' : 'Nuevo aviso'}</h1>
      <p className="muted">
        Describe el material con claridad. Después podrás agregar fotografías y publicarlo.
      </p>
      <Aviso>{error || consulta.error || catalogos.error}</Aviso>
      {consulta.cargando || catalogos.cargando ? (
        <Cargando />
      ) : (
        (!id || consulta.data) && (
          <form className="tarjeta panel formulario" onSubmit={guardar}>
            <Campo label="Título" error={errores.titulo} ayuda="Entre 15 y 150 caracteres.">
              <input
                name="titulo"
                value={datos.titulo}
                onChange={cambiar}
                required
                minLength={15}
                maxLength={150}
              />
            </Campo>
            <Campo label="Descripción" error={errores.descripcion}>
              <textarea
                name="descripcion"
                value={datos.descripcion}
                onChange={cambiar}
                required
                minLength={20}
                maxLength={3000}
                rows={5}
              />
            </Campo>
            <div className="dos-columnas">
              <Campo label="Categoría" error={errores.categoryId}>
                <select name="categoryId" value={datos.categoryId} onChange={cambiar} required>
                  <option value="">Selecciona una categoría</option>
                  {catalogos.data?.categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo label="Curso asociado" error={errores.courseId}>
                <select name="courseId" value={datos.courseId} onChange={cambiar}>
                  <option value="">Sin curso asociado</option>
                  {catalogos.data?.cursos.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo label="Estado del producto" error={errores.condiciones}>
                <select
                  name="estadoProducto"
                  value={datos.estadoProducto}
                  onChange={cambiar}
                  required
                >
                  <option value="">Selecciona su estado</option>
                  {catalogos.data?.condiciones.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Campo>
              <Campo label="Precio pedido (S/)" error={errores.precio}>
                <input
                  type="number"
                  name="precio"
                  min="0.01"
                  max="99999999.99"
                  step="0.01"
                  value={datos.precio}
                  onChange={cambiar}
                  required
                />
              </Campo>
            </div>
            <label className="check">
              <input
                type="checkbox"
                name="aceptaOfertas"
                checked={datos.aceptaOfertas}
                onChange={cambiar}
              />
              Acepto ofertas por debajo del precio pedido
            </label>
            {datos.aceptaOfertas && (
              <Campo label="Monto mínimo aceptado (opcional)" error={errores.montoMinimo}>
                <input
                  type="number"
                  name="montoMinimo"
                  min="0.01"
                  max={datos.precio || undefined}
                  step="0.01"
                  value={datos.montoMinimo}
                  onChange={cambiar}
                />
              </Campo>
            )}
            <div className="acciones">
              <Link className="boton secundario" to="/mis-publicaciones">
                Cancelar
              </Link>
              <button disabled={ocupado}>
                {ocupado
                  ? 'Guardando…'
                  : id
                    ? 'Guardar cambios'
                    : 'Guardar borrador y agregar fotos'}
              </button>
            </div>
          </form>
        )
      )}
    </div>
  );
}
