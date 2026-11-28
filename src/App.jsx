import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { SesionProvider, Protegida } from './context/SesionContext';
import { CatalogosProvider } from './context/CatalogosContext';
import Layout from './layout/Layout';
import Inicio from './components/Historia1/Inicio';
import Acceso from './components/Historia1/Acceso';
import Cuenta from './components/Historia1/Cuenta';
import Recuperar from './components/Historia1/Recuperar';
import Informacion from './components/Historia1/Informacion';
import Publicaciones from './components/Historia2/Publicaciones';
import FormularioAviso from './components/Historia2/FormularioAviso';
import Fotografias from './components/Historia2/Fotografias';
import Catalogo from './components/Historia3/Catalogo';
import DetalleAviso from './components/Historia3/DetalleAviso';
import Ofertas from './components/Historia4/Ofertas';
import Negociacion from './components/Historia4/Negociacion';
import Acuerdos from './components/Historia5/Acuerdos';
import DetalleAcuerdo from './components/Historia5/DetalleAcuerdo';
import Calificaciones from './components/Historia6/Calificaciones';
import Calificar from './components/Historia6/Calificar';
import Reputacion from './components/Historia6/Reputacion';
import Reportes, { DetalleReporte } from './components/Historia7/Reportes';
import Usuarios, { DetalleUsuario } from './components/Historia7/Usuarios';
import Metricas from './components/Historia7/Metricas';
import MisReportes from './components/Historia7/Reportar';
const protegida = (elemento, rol) => <Protegida rol={rol}>{elemento}</Protegida>;
function Paginas() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/op1" element={<Navigate to="/" replace />} />
        <Route path="/op5" element={<Acceso key="login" />} />
        <Route path="/op6" element={<Acceso key="registro" registro />} />
        <Route path="/registro" element={<Navigate to="/op6" replace />} />
        <Route path="/recuperar-contrasena" element={<Recuperar />} />
        <Route path="/mi-cuenta" element={protegida(<Cuenta />, null)} />
        <Route path="/como-funciona" element={<Informacion />} />
        <Route path="/normas" element={<Informacion tipo="normas" />} />
        <Route path="/ayuda" element={<Informacion tipo="ayuda" />} />
        <Route path="/op2" element={<Navigate to="/como-funciona" replace />} />
        <Route path="/op3" element={<Navigate to="/normas" replace />} />
        <Route path="/op4" element={<Navigate to="/ayuda" replace />} />
        <Route path="/acceso-denegado" element={<Informacion tipo="denegado" />} />
        <Route path="/verCatalogo" element={<Catalogo />} />
        <Route path="/reportes" element={protegida(<Reportes />, 'admin')} />
        <Route
          path="/reportes/:id"
          element={protegida(<DetalleReporte key={pathname} />, 'admin')}
        />
        <Route path="/usuarios" element={protegida(<Usuarios />, 'admin')} />
        <Route
          path="/usuarios/:id"
          element={protegida(<DetalleUsuario key={pathname} />, 'admin')}
        />
        <Route path="/tablero-metricas" element={protegida(<Metricas />, 'admin')} />
        <Route path="/mis-reportes" element={protegida(<MisReportes />)} />
        <Route path="/aviso/:id" element={<DetalleAviso key={pathname} />} />
        <Route path="/favoritos" element={protegida(<Catalogo key="favoritos" favoritos />)} />
        <Route path="/vendedor/:id" element={<Reputacion key={pathname} />} />
        <Route path="/mis-publicaciones" element={protegida(<Publicaciones />)} />
        <Route path="/publicar" element={protegida(<FormularioAviso key="nuevo" />)} />
        <Route
          path="/mis-publicaciones/:id/editar"
          element={protegida(<FormularioAviso key={pathname} />)}
        />
        <Route
          path="/mis-publicaciones/:id/fotos"
          element={protegida(<Fotografias key={pathname} />)}
        />
        <Route path="/ofertas" element={protegida(<Ofertas />)} />
        <Route path="/ofertas/:id" element={protegida(<Negociacion key={pathname} />)} />
        <Route path="/acuerdos" element={protegida(<Acuerdos />)} />
        <Route
          path="/detalle-acuerdo/:id"
          element={protegida(<DetalleAcuerdo key={pathname} />)}
        />
        <Route
          path="/coordinar-encuentro/:id"
          element={protegida(<DetalleAcuerdo key={pathname} coordinar />)}
        />
        <Route path="/calificaciones" element={protegida(<Calificaciones />)} />
        <Route
          path="/historia6/calificar/:id"
          element={protegida(<Calificar key={pathname} />)}
        />
        <Route path="/historia6/perfil/:id" element={<Reputacion key={pathname} />} />
        <Route path="*" element={<Informacion tipo="404" />} />
      </Routes>
    </Layout>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <SesionProvider>
        <CatalogosProvider>
          <Paginas />
        </CatalogosProvider>
      </SesionProvider>
    </BrowserRouter>
  );
}
