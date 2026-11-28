import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSesion } from '../context/SesionContext';
import { nombre } from '../servicios/consultas';
import './Layout.css';
export default function Layout({ children }) {
  const { usuario, salir } = useSesion();
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');
  const [menu, setMenu] = useState(false);
  function buscar(e) {
    e.preventDefault();
    navigate(
      (usuario?.rol === 'admin' ? '/usuarios' : '/verCatalogo') +
        (busqueda.trim() ? `?q=${encodeURIComponent(busqueda.trim())}` : ''),
    );
  }
  function cerrar() {
    salir();
    setMenu(false);
    navigate('/');
  }
  return (
    <div className="layout-contenedor">
      <a href="#contenido" className="saltar">
        Saltar al contenido
      </a>
      <header className="layout-cabecera-principal">
        <div className="layout-cabecera">
          <div className="nav-izquierdo">
            <span className="cuadrado-terracota" />
            <Link to="/">
              <strong>Tablón ULima</strong>
            </Link>
          </div>
          <form className="nav-buscador" onSubmit={buscar}>
            <input
              aria-label={
                usuario?.rol === 'admin' ? 'Buscar usuarios' : 'Buscar en el catálogo'
              }
              placeholder={
                usuario?.rol === 'admin'
                  ? 'Buscar por nombre o correo…'
                  : 'Buscar libros, calculadoras, apuntes…'
              }
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            <button className="icono" aria-label="Buscar">
              ⌕
            </button>
          </form>
          <div className="nav-derecho">
            {usuario ? (
              <>
                {usuario.rol === 'usuario' && (
                  <Link to="/publicar" className="boton-publicar-aviso">
                    Publicar aviso
                  </Link>
                )}
                <span className="rango">
                  {usuario.rol === 'admin' ? 'ADMINISTRADOR' : 'USUARIO'}
                </span>
                <div className="contenedor-perfil-menu">
                  <button
                    className="perfil-usuario-trigger"
                    aria-expanded={menu}
                    onClick={() => setMenu(!menu)}
                  >
                    <span className="avatar-iniciales">
                      {usuario.nombres[0]}
                      {usuario.apellidos[0]}
                    </span>
                    <span className="nombre-usuario-nav">{nombre(usuario)}</span>
                    <span aria-hidden="true">⌄</span>
                  </button>
                  {menu && (
                    <div className="menu-desplegable-sesion">
                      <Link to="/mi-cuenta" onClick={() => setMenu(false)}>
                        Mi cuenta
                      </Link>
                      <button onClick={cerrar}>Cerrar sesión</button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <span className="rango">VISITANTE</span>
                <Link to="/op5" className="logeo">
                  Ingresar
                </Link>
                <Link to="/op6" className="registro">
                  Crear cuenta
                </Link>
              </>
            )}
          </div>
        </div>
        <div className="layout-subnav">
          <nav className="nav-centro-usuario" aria-label="Navegación principal">
            <NavLink to="/verCatalogo">Catálogo</NavLink>
            {usuario?.rol === 'usuario' && (
              <>
                <NavLink to="/mis-publicaciones">Mis publicaciones</NavLink>
                <NavLink to="/favoritos">Favoritos</NavLink>
                <NavLink to="/ofertas">Ofertas</NavLink>
                <NavLink to="/acuerdos">Acuerdos</NavLink>
                <NavLink to="/calificaciones">Calificaciones</NavLink>
                <NavLink to="/mis-reportes">Mis reportes</NavLink>
              </>
            )}
            {usuario?.rol === 'admin' && (
              <>
                <NavLink to="/reportes">Reportes</NavLink>
                <NavLink to="/usuarios">Usuarios</NavLink>
                <NavLink to="/tablero-metricas">Tablero de métricas</NavLink>
              </>
            )}
            <NavLink to="/como-funciona">Cómo funciona</NavLink>
            {usuario && <NavLink to="/mi-cuenta">Mi cuenta</NavLink>}
          </nav>
        </div>
      </header>
      <main id="contenido" className="layout-main">
        {children}
      </main>
      <footer className="pie-pagina">
        <div className="bloque-izq-pie">
          <p className="letras-pie">
            Universidad de Lima · Campus Monterrico · Av. Javier Prado Este 4600
          </p>
        </div>
        <nav className="bloque-der-pie">
          <Link to="/normas">Normas del tablón</Link>
          <Link to="/ayuda">Ayuda</Link>
        </nav>
      </footer>
    </div>
  );
}
