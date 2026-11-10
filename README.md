# Mente Criminal · Frontend

Juego web de investigación criminal. El jugador elige un caso, analiza sospechosos y evidencias, pide pistas, pone a prueba su hipótesis con IA y acusa al culpable. El administrador genera los casos con IA, los revisa y los publica.

Obligatorio 2 de **Desarrollo Full Stack integrado con IA** (Universidad ORT Uruguay). Consume la API REST del Obligatorio 1.

- **App publicada:** https://mente-criminal-frontend.vercel.app/

## Tecnologías

- **React 19** + **Vite**
- **Redux Toolkit**: estado global de la sesión, investigaciones, casos y categorías
- **React Router**: rutas públicas, privadas, de jugador y de administrador
- **React Hook Form** + **Joi**: formularios con validación en el front
- **Axios**: instancia única con interceptores (token, sesión vencida y mensajes de error)
- **Chart.js**: gráficos de uso del plan e investigaciones por estado
- Deploy en **Vercel**

## Cómo correrlo

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Crear un archivo `.env` en la raíz con la URL de la API:
   ```
   VITE_API_URL=https://mente-criminal-api.vercel.app/v1
   ```
3. Levantar el servidor de desarrollo:
   ```bash
   npm run dev
   ```

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Genera la versión compilada en `dist/` |
| `npm run preview` | Sirve localmente la versión compilada |
| `npm run lint` | Revisa el código con ESLint |

## Funcionalidades

**Acceso**
- Registro con repetir contraseña, confirmación por correo e ingreso automático al confirmar.
- Login y logout. Si el token vence, la sesión se cierra sola y se borran los datos del usuario anterior.

**Jugador**
- **Resumen:** métricas, uso del plan (gráfico), investigaciones por estado (gráfico) y alta rápida de investigación.
- **Casos:** catálogo de casos publicados, con filtro por dificultad.
- **Mis investigaciones:** listado con filtro por estado y paginación, edición inline de notas y eliminación con confirmación.
- **Jugar un caso:** sospechosos con foto, evidencias, hasta 3 pistas, análisis de hipótesis con IA, veredicto y solución.
- **Plan:** comparación Plus / Premium y cambio a premium. El plan Plus permite hasta 4 investigaciones.

**Administrador**
- **Casos:** listado con filtro por estado; publicar, archivar, desarchivar, editar y eliminar.
- **Nuevo caso:** la IA propone un caso y el administrador decide si guardarlo.
- **Editor de caso:** datos, sospechosos (con foto), culpable, evidencias, pistas, solución e imagen principal.
- **Categorías:** crear, editar y eliminar.
- **Usuarios:** eliminar cuentas por correo.

## Estructura

```
src/
├── api/          Instancia de axios e interceptores
├── components/
│   ├── admin/      Componentes del panel de administrador
│   ├── dashboard/  Componentes del panel del jugador y el layout
│   └── inicio/     Portada
├── features/     Slices de Redux (auth, investigaciones, casos, categorías)
├── pages/        Una página por ruta
├── store/        Configuración del store
├── utils/        Constantes y lectura del token
└── validators/   Esquemas Joi de los formularios
```

