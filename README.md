# Acordes Chat App

Aplicacion web en React + Vite con backend Express para pedir acordes de guitarra en formato chatbot y ver variaciones con diagramas.

## Requisitos

- Node 18+ (probado con Node 19 en este entorno)
- npm

## Arranque rapido

```bash
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`

## Variables de entorno del backend

Crea `backend/.env` si quieres activar interpretacion por IA:

```bash
OPENAI_API_KEY=tu_api_key
PORT=3001
```

Sin `OPENAI_API_KEY`, el backend usa parser local seguro.

## Scripts

```bash
npm test
npm run build
```

## Cobertura v1

- Chat en nomenclatura anglosajona (`A`, `Bm`, `C7`, etc.)
- Al menos 3 variaciones por acorde para `major`, `minor`, `dominant7`
- Diagramas visuales y analisis por cuerda (`nota` y `grado`)
- Soporte parcial de acordes abiertos con presets locales
- Manejo de solicitudes fuera de alcance sin inventar digitaciones

