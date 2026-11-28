import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useConsulta, moneda } from '../../servicios/consultas';
import { useCatalogos } from '../../context/CatalogosContext';
import { Aviso, Cargando, TarjetaAviso, Vacio } from '../Compartidos/Interfaz';
import estudiantes from '../../imagenes/estudiantes.jpg';
export default function Inicio() {
  const { data, cargando, error } = useConsulta('/inicio');
  const catalogos = useCatalogos();
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  return (
    <div className="pagina">
      <section className="hero-inicio">
        <div>
          <p className="ceja">EL TABLÓN DE TU CAMPUS</p>
          <h1>
            Lo que a un compañero le sobra,
            <br />a ti te sirve este ciclo
          </h1>
          <p>
            Libros, calculadoras e instrumentos de segunda mano publicados por estudiantes de la
            Universidad de Lima. Oferta, acuerda y recoge dentro del campus.
          </p>
          <form
            className="busqueda-grande"
            onSubmit={(e) => {
              e.preventDefault();
              navigate(`/verCatalogo?q=${encodeURIComponent(q)}`);
            }}
          >
            <input
              aria-label="Qué estás buscando"
              placeholder="¿Qué estás buscando?"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button>Buscar</button>
          </form>
          {data && (
            <div className="metricas">
              <div>
                <strong>{data.avisosActivos}</strong>
                <span>avisos activos</span>
              </div>
              <div>
                <strong>{moneda(data.precioMediano)}</strong>
                <span>precio mediano</span>
              </div>
            </div>
          )}
        </div>
        <img src={estudiantes} alt="Estudiantes intercambiando materiales en el campus" />
      </section>
      <section className="seccion">
        <p className="ceja">EXPLORA POR CATEGORÍA</p>
        <Aviso>{catalogos.error}</Aviso>
        <div className="chips">
          {catalogos.data?.categorias.map((c) => (
            <Link className="chip" key={c.id} to={`/verCatalogo?categoryId=${c.id}`}>
              {c.nombre}
            </Link>
          ))}
        </div>
      </section>
      <section className="seccion">
        <div className="fila">
          <h2>Avisos recientes</h2>
          <Link to="/verCatalogo">Ver todo el catálogo →</Link>
        </div>
        <Aviso>{error}</Aviso>
        {cargando ? (
          <Cargando />
        ) : data?.recientes.length ? (
          <div className="rejilla-avisos">
            {data.recientes.map((a) => (
              <TarjetaAviso key={a.id} aviso={a} />
            ))}
          </div>
        ) : (
          !error && (
            <Vacio
              titulo="El tablón está esperando sus primeras publicaciones"
              accion="Publicar un aviso"
              to="/publicar"
            >
              Comparte el material que ya no necesitas.
            </Vacio>
          )
        )}
      </section>
      <section className="pasos">
        <article>
          <span>1</span>
          <h3>Publica tu aviso</h3>
          <p>Agrega fotografías, el estado del producto y tu precio pedido.</p>
        </article>
        <article>
          <span>2</span>
          <h3>Recibe y negocia ofertas</h3>
          <p>Acepta, rechaza o contraoferta desde el hilo de negociación.</p>
        </article>
        <article>
          <span>3</span>
          <h3>Coordinen la entrega</h3>
          <p>Elijan un punto del campus y confirmen la entrega.</p>
        </article>
      </section>
    </div>
  );
}
