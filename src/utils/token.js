// Lee el contenido de un JWT (no verifica la firma: eso lo hace el backend).
// El token de la API trae { id, email, rol, exp }
export const decodificarToken = (token) => {
  try {
    const payload = token.split('.')[1]
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(''),
    )
    return JSON.parse(json)
  } catch {
    return null
  }
}

// "exp" viene en segundos; Date.now() en milisegundos
export const tokenVigente = (token) => {
  const payload = token ? decodificarToken(token) : null
  return !!payload && payload.exp * 1000 > Date.now()
}
