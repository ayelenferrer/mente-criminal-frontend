import { BrowserRouter, Routes, Route } from 'react-router'
import { Provider } from 'react-redux'
import { store } from './store/store.js'

import Contenedor from './components/Contenedor.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import LayoutDashboard from './components/dashboard/LayoutDashboard.jsx'
import HomePage from './pages/InicioPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegistroPage from './pages/RegistroPage.jsx'
import ResumenPage from './pages/ResumenPage.jsx'
import MisInvestigacionesPage from './pages/MisInvestigacionesPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import ConfirmarCuentaPage from './pages/ConfirmarCuentaPage.jsx'
import InvestigacionPage from './pages/InvestigacionPage.jsx'
import AdminRoute from './components/AdminRoute.jsx'
import AdminPage from './pages/AdminPage.jsx'
import CasoAdminPage from './pages/CasoAdminPage.jsx'

const App = () => {
    return (
        <Provider store={store}>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Contenedor />}>
                        {/* Rutas públicas */}
                        <Route path="/" element={<HomePage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/registro" element={<RegistroPage />} />
                        <Route path="/confirmar/:token" element={<ConfirmarCuentaPage />} />

                        {/* Rutas privadas */}
                        <Route element={<ProtectedRoute />}>
                            <Route path="/dashboard" element={<LayoutDashboard />}>
                                <Route index element={<ResumenPage />} />
                                <Route path="investigaciones" element={<MisInvestigacionesPage />} />
                                <Route path="investigaciones/:id" element={<InvestigacionPage />} />
                                <Route element={<AdminRoute />}>
                                    <Route path="admin" element={<AdminPage />} />
                                    <Route path="admin/casos/:id" element={<CasoAdminPage />} />
                                </Route>
                            </Route>
                        </Route>

                        {/* Ruta inexistente */}
                        <Route path="*" element={<NotFoundPage />} />
                    </Route>
                </Routes>
            </BrowserRouter>
        </Provider>
    )
}

export default App
