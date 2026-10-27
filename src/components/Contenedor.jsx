import { Outlet, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { cerrarSesion } from "../features/auth.slice";

const Contenedor = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const usuario = useSelector(state => state.auth.usuario)

    const salir = () => {
        dispatch(cerrarSesion())
        navigate("/")
    }

    return (
        <>
            <header>
                <h2>Mente Criminal</h2>
                {usuario && <button className="btn" onClick={salir}>Cerrar sesión</button>}
            </header>
            <Outlet />
        </>
    )
}

export default Contenedor