# 📋 CONTEXTO DEL PROYECTO — Task Manager Empresarial

> **IMPORTANTE:** Lee este archivo siempre antes de generar o editar código. Aquí está todo el contexto del proyecto.

---

## 🎯 Objetivo del Proyecto

Construir un **Task Manager (Lista de Tareas)** profesional y escalable con arquitectura de **Backend Separado (API REST)**.

El proyecto tiene dos grandes fases:
1. **Fase 1 (Actual):** La Web Profesional (Gratuita) — Backend API + Frontend Web
2. **Fase 2 (Futura):** Conversión a PWA (Progressive Web App)
3. **Fase 3 (Futura):** App Móvil con React Native (mismo backend, diferente frontend)

---

## 🏗️ Stack Tecnológico

| Capa | Tecnología | Estado |
|---|---|---|
| Base de Datos | **Supabase (PostgreSQL)** | ✅ Configurado |
| Backend/API | **Node.js + Express.js** | ✅ Funcionando |
| Autenticación | **Supabase Auth (JWT)** | ✅ Funcionando |
| Seguridad HTTP | **Helmet + CORS** | ✅ Configurado |
| Frontend Web | **React + Tailwind CSS** | ⏳ Pendiente |
| Hosting Backend | **Render o Railway** | ⏳ Pendiente |
| Hosting Frontend | **Vercel o Netlify** | ⏳ Pendiente |

---

## 📁 Estructura del Proyecto Actual

```
proyecto_1/
├── .env                          ← Variables de entorno (NO subir a Git)
├── .gitignore                    ← Ignora node_modules y .env
├── package.json                  ← Dependencias del proyecto
├── test-api.js                   ← Script de prueba: login + CRUD de tareas
├── test-login.js                 ← Script de prueba: obtiene el token JWT
└── src/
    ├── index.js                  ← Punto de entrada del servidor Express
    ├── config/
    │   └── supabase.js           ← Cliente de Supabase (usa cross-fetch)
    ├── controllers/
    │   └── tareas.controller.js  ← Lógica: obtenerTodas, crearTarea
    ├── middlewares/
    │   └── auth.js               ← Verifica JWT y adjunta req.user y req.supabase
    └── routes/
        └── tareas.js             ← Rutas: GET / y POST / (ambas protegidas)
```

---

## ⚙️ Variables de Entorno (.env)

```env
PORT=3000
SUPABASE_URL=https://pwtqbuaqefhrrpjtpvjg.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📦 Dependencias

### Producción
```json
"express"           → Framework del servidor web
"cors"              → Permite peticiones de otros orígenes (frontend)
"helmet"            → Protege cabeceras HTTP
"dotenv"            → Carga variables de entorno desde .env
"@supabase/supabase-js" → Cliente oficial de Supabase
"cross-fetch"       → Reemplazo de fetch para evitar bug de timeout en Node v24 + Windows
```

### Desarrollo
```json
"nodemon"           → Reinicia el servidor automáticamente al guardar cambios
```

### Scripts
```json
"start": "node src/index.js"     → Producción
"dev":   "nodemon src/index.js"  → Desarrollo (activo ahora)
```

---

## 🗄️ Base de Datos — Supabase

### Tabla: `tareas`
| Columna | Tipo | Restricción |
|---|---|---|
| `id` | BIGINT | PRIMARY KEY, autoincrement |
| `titulo` | TEXT | NOT NULL |
| `completada` | BOOLEAN | DEFAULT false |
| `usuario_id` | UUID | NOT NULL, FK → auth.users(id) ON DELETE CASCADE |

### Seguridad RLS (Row Level Security)
- ✅ RLS habilitado en la tabla `tareas`
- ✅ Políticas creadas: SELECT, INSERT, UPDATE, DELETE (solo propias tareas)
- ✅ GRANT de permisos al rol `authenticated` y `anon`

### Usuario de Prueba
- **Email:** usuariodeprueba@gmail.com
- **Password:** 1234567890
- **User ID:** `03bc4468-bb98-4e1f-8782-17d8a1875b59`

---

## 🔐 Flujo de Autenticación (JWT)

```
[Cliente] → POST /api/tareas
         → Header: Authorization: Bearer <JWT_TOKEN>
         ↓
[Middleware auth.js]
  1. Extrae el token del header
  2. Llama a supabase.auth.getUser(token) para validarlo
  3. Adjunta el usuario a req.user
  4. Crea un cliente Supabase autenticado → req.supabase
         ↓
[Controlador]
  - Usa req.supabase (no el cliente global) para respetar RLS
  - Usa req.user.id como usuario_id
```

> ⚠️ **CRÍTICO:** Siempre usar `req.supabase` en los controladores (NO el cliente global importado desde config/supabase.js). El cliente global es anónimo; `req.supabase` lleva el JWT del usuario y respeta las políticas de seguridad RLS de Supabase.

---

## 🌐 Endpoints de la API

| Método | Ruta | Protegida | Descripción |
|---|---|---|---|
| GET | `/` | ❌ No | Ruta de prueba — devuelve `{ mensaje: 'API funcionando 🚀' }` |
| GET | `/api/tareas` | ✅ Sí | Obtiene todas las tareas del usuario autenticado |
| POST | `/api/tareas` | ✅ Sí | Crea una nueva tarea (requiere `{ titulo }` en el body) |

### Pendientes (a implementar)
| Método | Ruta | Descripción |
|---|---|---|
| PUT | `/api/tareas/:id` | Actualizar tarea (ej: marcar como completada) |
| DELETE | `/api/tareas/:id` | Eliminar una tarea |

---

## 🧪 Cómo Probar la API

```bash
# Iniciar el servidor en modo desarrollo
npm run dev

# Ejecutar el script de prueba completo (login + crear + listar)
node test-api.js

# Solo obtener el token JWT
node test-login.js usuariodeprueba@gmail.com 1234567890
```

---

## ⚠️ Problemas Conocidos y Soluciones

| Problema | Causa | Solución Aplicada |
|---|---|---|
| `ConnectTimeoutError` en Supabase | Bug de `undici` (fetch nativo) en Node v24 + Windows | Usar `cross-fetch` en `createClient()` |
| `curl` falla en PowerShell | Sintaxis de Linux (`\`, comillas simples) no compatible | Usar `node test-api.js` o `curl.exe` en una sola línea con comillas dobles |
| `permission denied for table tareas` | Faltaban permisos `GRANT` en PostgreSQL | Ejecutar `GRANT ALL ON public.tareas TO authenticated` en Supabase SQL Editor |

---

## 📍 Estado Actual del Proyecto

### ✅ Completado — Backend (Fase 1, Paso 2)
- [x] Estructura de carpetas (`src/routes`, `src/controllers`, `src/middlewares`, `src/config`)
- [x] Servidor Express con Helmet y CORS
- [x] Conexión a Supabase con `cross-fetch`
- [x] Middleware de autenticación JWT (`src/middlewares/auth.js`)
- [x] Controlador de tareas con `obtenerTodas` y `crearTarea`
- [x] Rutas protegidas para tareas
- [x] API probada y funcionando al 100%

### ✅ Completado — Completar el CRUD del Backend
- [x] `PUT /api/tareas/:id` → Actualizar tarea (marcar como completada)
- [x] `DELETE /api/tareas/:id` → Eliminar tarea

### ✅ Completado — Frontend (Fase 1, Paso 3)
- [x] Crear proyecto con React + Tailwind CSS
- [x] Pantalla de Login/Registro
- [x] Pantalla de Lista de Tareas (CRUD completo)

### ⏳ Pendiente — Despliegue
- [ ] Deploy del Backend en Render o Railway
- [ ] Deploy del Frontend en Vercel

---

## 📌 Notas Importantes para el Código

1. **`req.supabase` vs `supabase` global:** Siempre usar `req.supabase` en controladores para que las políticas RLS funcionen.
2. **Variables de entorno:** Siempre acceder via `process.env.NOMBRE_VARIABLE`.
3. **Manejo de errores:** Todos los controladores usan `try/catch` y devuelven `{ error: mensaje }` en caso de fallo.
4. **`usuario_id`:** NUNCA recibirlo del body. Siempre obtenerlo de `req.user.id` (viene del token JWT validado).
5. **Node.js v24 + Windows:** Necesario usar `cross-fetch` en todos los `createClient()` de Supabase.
