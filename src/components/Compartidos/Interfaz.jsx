import { cloneElement, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { imagenPrivada } from '../../servicios/api';
import { moneda, nombre } from '../../servicios/consultas';

export function Aviso({ tipo = 'error', children }) {
  return children ? (
    <div className={`aviso-mensaje ${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  ) : null;
}
export function Vacio({ titulo = 'Todavía no hay registros', children, accion, to }) {
  return (
    <div className="estado-vacio">
      <span aria-hidden="true">◇</span>
      <h2>{titulo}</h2>
      <p>{children}</p>
      {accion && (
        <Link className="boton" to={to}>
          {accion}
        </Link>
      )}
    </div>
  );
}
export function Cargando() {
  return (
    <div className="cargando" role="status">
      <span className="pulso" />
      Cargando información…
    </div>
  );
}
export function Campo({ label, error, children, ayuda }) {
  const id = useId();
  const control = children.props.id || id;
  const pista = `${control}-ayuda`;
  return (
    <div className={`campo ${error ? 'invalido' : ''}`}>
      <label htmlFor={control}>{label}</label>
      {cloneElement(children, {
        id: control,
        'aria-invalid': Boolean(error),
        'aria-describedby': error || ayuda ? pista : undefined,
      })}
      {error ? (
        <small id={pista} role="alert">
          {error}
        </small>
      ) : (
        ayuda && (
          <small id={pista} className="muted">
            {ayuda}
          </small>
        )
      )}
    </div>
  );
}
export function Estado({ children }) {
  return (
    <span className={`estado estado-${String(children || '').toLowerCase()}`}>{children}</span>
  );
}
export function Imagen({ foto, alt = '', className = '' }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!foto?.url) {
      setUrl('');
      return;
    }
    const abort = new AbortController();
    let objeto;
    imagenPrivada(foto.url, abort.signal)
      .then((r) => {
        objeto = r;
        if (abort.signal.aborted) URL.revokeObjectURL(r);
        else setUrl(r);
      })
      .catch(() => {
        if (!abort.signal.aborted) setUrl('');
      });
    return () => {
      abort.abort();
      if (objeto) URL.revokeObjectURL(objeto);
    };
  }, [foto?.url]);
  return url ? (
    <img className={className} src={url} alt={alt} />
  ) : (
    <div className={`sin-foto ${className}`} role="img" aria-label={alt || 'Sin fotografía'}>
      Sin fotografía
    </div>
  );
}
export function TarjetaAviso({ aviso, accion }) {
  return (
    <article className="tarjeta tarjeta-aviso">
      <Link to={`/aviso/${aviso.id}`}>
        <Imagen foto={aviso.photos?.[0]} alt={aviso.titulo} />
      </Link>
      <div className="tarjeta-contenido">
        <div className="fila">
          <span className="etiqueta">{aviso.category?.nombre}</span>
          <Estado>{aviso.estado}</Estado>
        </div>
        <h3>
          <Link to={`/aviso/${aviso.id}`}>{aviso.titulo}</Link>
        </h3>
        <strong className="precio">{moneda(aviso.precio)}</strong>
        <p className="muted">
          {aviso.estadoProducto}
          {aviso.course?.nombre && ` · ${aviso.course.nombre}`}
        </p>
        <Link className="muted" to={`/vendedor/${aviso.vendedor?.id || aviso.userId}`}>
          {nombre(aviso.vendedor)}
        </Link>
        {accion}
      </div>
    </article>
  );
}
export function Paginacion({ datos, cambiar }) {
  if (!datos || datos.paginas < 2) return null;
  return (
    <nav className="paginacion" aria-label="Páginas de resultados">
      <button
        className="secundario"
        disabled={datos.pagina <= 1}
        onClick={() => cambiar(datos.pagina - 1)}
      >
        Anterior
      </button>
      <span>
        Página {datos.pagina} de {datos.paginas} · {datos.total} resultados
      </span>
      <button
        className="secundario"
        disabled={datos.pagina >= datos.paginas}
        onClick={() => cambiar(datos.pagina + 1)}
      >
        Siguiente
      </button>
    </nav>
  );
}
export function Modal({ titulo, children, cerrar }) {
  const ref = useRef(null);
  const cerrarRef = useRef(cerrar);
  useEffect(() => {
    cerrarRef.current = cerrar;
  }, [cerrar]);
  useEffect(() => {
    const previo = document.activeElement;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    const manejar = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cerrarRef.current();
      }
      if (e.key === 'Tab') {
        const elementos = [
          ...ref.current.querySelectorAll(
            'button:not(:disabled), input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href]',
          ),
        ];
        const primero = elementos[0],
          ultimo = elementos.at(-1);
        if (
          e.shiftKey &&
          (document.activeElement === primero || document.activeElement === ref.current)
        ) {
          e.preventDefault();
          ultimo?.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault();
          primero?.focus();
        }
      }
    };
    document.addEventListener('keydown', manejar);
    return () => {
      document.body.style.overflow = anterior;
      document.removeEventListener('keydown', manejar);
      previo?.focus();
    };
  }, []);
  return (
    <div className="modal-fondo">
      <section
        ref={ref}
        tabIndex={-1}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
      >
        <div className="fila">
          <h2>{titulo}</h2>
          <button className="icono" aria-label="Cerrar ventana" onClick={cerrar}>
            ×
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
