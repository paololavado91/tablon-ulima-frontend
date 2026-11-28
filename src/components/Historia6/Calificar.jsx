import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCatalogos } from '../../context/CatalogosContext';
import { useConsulta, nombre, fecha, moneda } from '../../servicios/consultas';
import { api } from '../../servicios/api';
import { Aviso, Cargando, Campo, Imagen, Vacio } from '../Compartidos/Interfaz';
import { Estrellas } from './Reputacion';
export default function Calificar() {
  const { id } = useParams();
  const navigate = useNavigate();
  const catalogos = useCatalogos();
  const consulta = useConsulta('/acuerdos-calificables');
  const a = consulta.data?.find((row) => String(row.id) === id);
  const c = a?.calificacion;
  const [puntaje, setPuntaje] = useState(0),
    [comentario, setComentario] = useState(''),
    [destacados, setDestacados] = useState([]),
    [error, setError] = useState(''),
    [ocupado, setOcupado] = useState(false),
    [errores, setErrores] = useState({});
  useEffect(() => {
    if (c) {
      setPuntaje(c.puntaje);
      setComentario(c.comentario);
      setDestacados(c.destacados);
    }
  }, [c]);
  async function guardar(e) {
    e.preventDefault();
    setError('');
    setErrores({});
    if (!puntaje) {
      setErrores({ puntaje: 'Selecciona un puntaje de una a cinco estrellas.' });
      return;
    }
    setOcupado(true);
    try {
      await api(c ? `/calificaciones/${c.id}` : `/acuerdos/${id}/calificaciones`, {
        method: c ? 'PATCH' : 'POST',
        body: { puntaje, comentario, destacados },
      });
      navigate('/calificaciones');
    } catch (err) {
      setError(err.message);
      setErrores(err.errores || {});
    } finally {
      setOcupado(false);
    }
  }
  const bloqueada = c && !c.puedeEditar;
  return (
    <div className="pagina angosta">
      <Link to="/acuerdos">Mis acuerdos</Link>
      <Aviso>{consulta.error || catalogos.error || error}</Aviso>
      {consulta.cargando || catalogos.cargando ? (
        <Cargando />
      ) : a ? (
        <>
          <h1>¿Cómo te fue con {a.soyComprador ? a.vendedor.nombres : a.comprador.nombres}?</h1>
          <p className="muted">
            Tu calificación es pública y ayuda a que el tablón siga siendo confiable.
          </p>
          <div className="tarjeta panel aviso-en-fila seccion">
            <Imagen foto={a.listing.photos[0]} alt={a.listing.titulo} />
            <div>
              <h2>{a.listing.titulo}</h2>
              <p>
                {a.codigo} · entregado el {fecha(a.fechaEntrega)}
              </p>
              <p>
                {moneda(a.monto)} · {nombre(a.soyComprador ? a.vendedor : a.comprador)}
              </p>
            </div>
          </div>
          {bloqueada && (
            <Aviso tipo="info">
              Tu calificación ya fue publicada y el plazo de edición terminó.
            </Aviso>
          )}
          <form className="tarjeta panel formulario seccion" onSubmit={guardar}>
            <fieldset disabled={bloqueada || ocupado}>
              <legend>Tu puntaje</legend>
              <div
                className="selector-estrellas"
                role="radiogroup"
                aria-label="Puntaje de la calificación"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={puntaje === n}
                    aria-label={`${n} estrellas`}
                    className={n <= puntaje ? 'seleccionada' : ''}
                    onClick={() => setPuntaje(n)}
                    key={n}
                  >
                    ★
                  </button>
                ))}
              </div>
              <p>{puntaje ? `${puntaje} de 5` : 'Selecciona un puntaje'}</p>
              <Aviso>{errores.puntaje}</Aviso>
              <p className="ceja seccion-pequena">¿QUÉ DESTACARÍAS? (OPCIONAL)</p>
              <div className="chips">
                {catalogos.data?.cualidades.map((q) => (
                  <label
                    className={`chip check ${destacados.includes(q.clave) ? 'seleccionado' : ''}`}
                    key={q.id}
                  >
                    <input
                      type="checkbox"
                      checked={destacados.includes(q.clave)}
                      onChange={() =>
                        setDestacados(
                          destacados.includes(q.clave)
                            ? destacados.filter((v) => v !== q.clave)
                            : [...destacados, q.clave],
                        )
                      }
                    />
                    {q.nombre}
                  </label>
                ))}
              </div>
              <Campo
                label="Comentario"
                error={errores.comentario}
                ayuda={`${comentario.length}/300 caracteres. Evita datos personales.`}
              >
                <textarea
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  maxLength={300}
                  rows={5}
                />
              </Campo>
            </fieldset>
            <p className="muted">
              Puedes editar hasta siete días después de la entrega.{' '}
              {c && (
                <>
                  Tu puntaje actual: <Estrellas puntaje={c.puntaje} />
                </>
              )}
            </p>
            <div className="acciones">
              <Link className="boton secundario" to="/calificaciones">
                Volver
              </Link>
              {!bloqueada && (
                <button disabled={ocupado}>
                  {ocupado ? 'Guardando…' : c ? 'Guardar cambios' : 'Publicar calificación'}
                </button>
              )}
            </div>
          </form>
        </>
      ) : (
        !consulta.error && (
          <Vacio
            titulo="Este acuerdo todavía no se puede calificar"
            accion="Ver mis acuerdos"
            to="/acuerdos"
          >
            Debes participar en él y ambas partes deben confirmar la entrega.
          </Vacio>
        )
      )}
    </div>
  );
}
