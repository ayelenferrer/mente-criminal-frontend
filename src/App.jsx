import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { Provider } from "react-redux";
import { store } from "./store/store.js";

// Layout y protección de rutas
import Contenedor from "./components/Contenedor.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PublicRoute from "./components/PublicRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import JugadorRoute from "./components/JugadorRoute.jsx";
import LayoutDashboard from "./components/dashboard/LayoutDashboard.jsx";

// Páginas
import HomePage from "./pages/InicioPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegistroPage from "./pages/RegistroPage.jsx";
import ConfirmarCuentaPage from "./pages/ConfirmarCuentaPage.jsx";
import ResumenPage from "./pages/ResumenPage.jsx";
import CasosDisponiblesPage from "./pages/CasosDisponiblesPage.jsx";
import MisInvestigacionesPage from "./pages/MisInvestigacionesPage.jsx";
import InvestigacionPage from "./pages/InvestigacionPage.jsx";
import PlanPage from "./pages/PlanPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import CasoAdminPage from "./pages/CasoAdminPage.jsx";
import NuevoCasoPage from "./pages/NuevoCasoPage.jsx";
import CategoriasPage from "./pages/CategoriasPage.jsx";
import UsuariosPage from "./pages/UsuariosPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

const App = () => {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Contenedor />}>
            {/* Abiertas para todos */}
            <Route path="/" element={<HomePage />} />
            <Route path="/confirmar/:token" element={<ConfirmarCuentaPage />} />

            {/* Rutas públicas: si ya hay sesión, llevan al dashboard */}
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/registro" element={<RegistroPage />} />
            </Route>

            {/* Rutas privadas: sin sesión, llevan al login */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<LayoutDashboard />}>
                {/* Jugador: el admin vuelve a su panel */}
                <Route element={<JugadorRoute />}>
                  <Route index element={<ResumenPage />} />
                  <Route path="casos" element={<CasosDisponiblesPage />} />
                  <Route
                    path="investigaciones"
                    element={<MisInvestigacionesPage />}
                  />
                  <Route
                    path="investigaciones/:id"
                    element={<InvestigacionPage />}
                  />
                  <Route path="plan" element={<PlanPage />} />
                </Route>

                {/* Admin: el jugador vuelve al dashboard */}
                <Route element={<AdminRoute />}>
                  <Route
                    path="admin"
                    element={<Navigate to="/dashboard/admin/casos" replace />}
                  />
                  <Route path="admin/casos" element={<AdminPage />} />
                  <Route path="admin/casos/:id" element={<CasoAdminPage />} />
                  <Route path="admin/nuevo" element={<NuevoCasoPage />} />
                  <Route path="admin/categorias" element={<CategoriasPage />} />
                  <Route path="admin/usuarios" element={<UsuariosPage />} />
                </Route>
              </Route>
            </Route>

            {/* Ruta inexistente */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </Provider>
  );
};

export default App;