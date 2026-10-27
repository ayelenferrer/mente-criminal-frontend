import { Provider } from 'react-redux'
import { BrowserRouter, Routes, Route } from 'react-router'
import { store } from './store/store'
import Contenedor from './components/Contenedor'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Registro from './pages/Registro'
import ConfirmarCuenta from './pages/ConfirmarCuenta'
import Casos from './pages/Casos'
import NotFound from './pages/NotFound'
import Inicio from './pages/InicioPage'

const App = () => {
    return (
        <Provider store={store}>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Contenedor />}>
                        <Route path="/" element={<Inicio />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/registro" element={<Registro />} />
                        <Route path="/confirmar/:token" element={<ConfirmarCuenta />} />
                        <Route path="/casos" element={<ProtectedRoute />}>
                            <Route path="" element={<Casos />} />
                        </Route>
                        <Route path="*" element={<NotFound />} />
                    </Route>
                </Routes>
            </BrowserRouter>
        </Provider>
    )
}

export default App