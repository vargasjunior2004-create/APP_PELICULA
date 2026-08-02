# Vista — Plataforma de Streaming (Prototipo Frontend)

Plataforma de streaming de películas estilo Netflix/Disney+. Este repositorio contiene el **frontend (React + Vite + Tailwind)** como prototipo funcional con datos mock e **imágenes en lugar de videos**. El diseño completo (arquitectura, modelos, endpoints y plan de sprints) está en [`ARQUITECTURA-PLATAFORMA-STREAMING.md`](./ARQUITECTURA-PLATAFORMA-STREAMING.md).

## Stack

- **Frontend:** React 18+ · Vite · Tailwind CSS v4 · React Router v7
- **Diseño:** Material Design 3 (tokens en `src/styles/index.css`) · Mobile-first (640/768/1024/1280)
- **Datos:** mock en el cliente (localStorage) con la misma API contract del futuro backend Django
- **Reproducción:** mock con imágenes (backdrop) — pendiente el proveedor de video (Mux/HLS)

## Cómo ejecutar

```bash
cd frontend
npm install
npm run dev
```

## Credenciales

El login es un mock: **cualquier correo y contraseña funciona**. Luego eliges un perfil y entras al catálogo.

## Funcionalidades del prototipo

- Registro / login / múltiples perfiles por cuenta (incluye perfil infantil)
- Home con hero + filas de carrusel (Continuar viendo, por género, populares)
- Catálogo con filtro por género, búsqueda, detalle y "películas similares"
- Mi Lista (watchlist) persistente en localStorage
- Reproductor mock con controles: play/pausa, calidad (Auto/1080p/720p/480p), subtítulos y pantalla completa; el progreso alimenta "Continuar viendo"

## Estructura

```
frontend/
├── src/
│   ├── components/       # ui (atómicos), cards, carousel, layout, player
│   ├── features/         # páginas por dominio (auth, browse, watch, mylist, account)
│   ├── lib/              # api.ts (mock), auth.ts (sesión), images.ts, utils.ts
│   ├── data/             # mockData.ts (catálogo)
│   └── types/            # tipos compartidos
└── index.html
```

## Despliegue en Vercel

1. Sube el repositorio a GitHub (rama `main`).
2. En Vercel: *Add New Project* → importa el repo.
3. Framework preset: **Vite** (se detecta automático).
4. Build: `npm run build` · Output: `dist`.
5. Deploy. Las imágenes se sirven de `picsum.photos`; no requiere variables de entorno.

## Roadmap

- [x] Frontend mock (imágenes en vez de video)
- [ ] Backend Django + DRF + JWT + PostgreSQL (ver arquitectura)
- [ ] Proveedor de video (Mux) y reproducción HLS real
- [ ] Suscripciones y pagos (Stripe)
- [ ] Motor de recomendaciones
