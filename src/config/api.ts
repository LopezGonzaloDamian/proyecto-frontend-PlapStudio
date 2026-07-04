// URL del backend. En local usa el default; en deploy (Render) se define
// mediante la variable de entorno VITE_API_URL en tiempo de build.
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9000'
