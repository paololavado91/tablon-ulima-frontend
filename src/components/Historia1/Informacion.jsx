import { Link } from 'react-router-dom';
export default function Informacion({ tipo }) {
  const ayuda = tipo === 'ayuda',
    normas = tipo === 'normas',
    denegado = tipo === 'denegado',
    noEncontrado = tipo === '404';
  return (
    <div className="pagina angosta">
      <section className="tarjeta panel">
        <p className="ceja">TABLÓN ULIMA</p>
        <h1>
          {noEncontrado
            ? 'Página no encontrada'
            : denegado
              ? 'Acceso denegado'
              : normas
                ? 'Normas del tablón'
                : ayuda
                  ? 'Ayuda'
                  : 'Cómo funciona'}
        </h1>
        {noEncontrado ? (
          <p>La dirección que buscas no existe. Puedes volver al catálogo.</p>
        ) : denegado ? (
          <p>Tu cuenta no tiene permiso para realizar esta operación.</p>
        ) : normas ? (
          <>
            <p>
              Publica materiales de estudio que puedas entregar dentro del campus. Describe su
              estado con honestidad y usa fotografías propias.
            </p>
            <p>
              No compartas datos personales en comentarios públicos. Las calificaciones deben
              referirse al acuerdo realizado. Coordina la entrega antes de confirmar que se
              completó.
            </p>
          </>
        ) : ayuda ? (
          <>
            <p>
              Usa «Mis publicaciones» para administrar tus avisos. En «Ofertas» puedes seguir tus
              negociaciones y, al aceptar una propuesta, continuar en «Acuerdos».
            </p>
            <p>
              Si olvidaste tu contraseña, utiliza{' '}
              <Link to="/recuperar-contrasena">Recuperar contraseña</Link>. Verifica que estés
              usando tu correo institucional.
            </p>
          </>
        ) : (
          <ol className="lista-pasos">
            <li>Publica un aviso con descripción, precio y fotografías.</li>
            <li>Busca materiales en el catálogo y envía una oferta.</li>
            <li>Acepten un monto y coordinen el punto y horario dentro del campus.</li>
            <li>Ambas partes confirman la entrega y luego pueden calificarse.</li>
          </ol>
        )}
        <Link className="boton" to="/verCatalogo">
          Explorar catálogo
        </Link>
      </section>
    </div>
  );
}
