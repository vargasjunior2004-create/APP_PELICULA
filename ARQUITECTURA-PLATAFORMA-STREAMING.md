# Plataforma de Streaming de Películas — Arquitectura y Plan de Implementación

**Rol:** Product Manager Senior + Arquitecto de Software (OTT / VOD)
**Fecha:** Agosto 2026
**Stack objetivo:** React 18+ (Vite) · Tailwind CSS · Material Design 3 · Django 5+ · DRF · JWT · PostgreSQL
**Deploy:** Frontend en Vercel

---

## 1. Resumen ejecutivo

Se diseña una plataforma de streaming VOD (estilo Netflix/Disney+) con **frontend SPA en React/Vite desplegado en Vercel** y **API en Django REST Framework con PostgreSQL**. La arquitectura separa claramente tres planos: **catálogo y navegación** (leído con caché y velocidad), **reproducción** (HLS adaptativo servido desde un proveedor de video/CDN, **no desde nuestro servidor**) y **negocio** (suscripciones, perfiles, historial y recomendaciones).

La decisión más importante que se debe tomar antes de codificar es dónde vive el backend. **Vercel es excelente para el frontend pero no es el lugar ideal para Django en producción** (ver §3.2): se recomienda arquitectura de dos plataformas — Vercel (React) + un host contenedorizado para la API (Railway/Render/Fly.io) — y PostgreSQL serverless (Neon/Supabase) con connection pooling. La buena noticia: todo el flujo de desarrollo, el código y el repositorio es el mismo; solo cambia el destino de deploy del backend.

---

## 2. Investigación comparativa de plataformas OTT

Investigación ejecutada sobre el estado de mercado 2026 (Netflix, Disney+, Prime Video y Max/HBO Max). Se extraen las funcionalidades clave que definen el producto y se aterrizan en decisiones de nuestro diseño.

### 2.1 Tabla comparativa

| Plataforma | Feature clave | Diferenciador |
|---|---|---|
| **Netflix** | Hasta 5 perfiles/cta con locks y niveles de madurez; fila "Continue Watching"; doble pulgar (feedback fino de gusto); recomendaciones por filas personalizadas | Motor de recomendación por atributos (mood, pacing, tono) + ranking por contexto (hora del día, dispositivo). ~80% del consumo viene de recomendación, no de búsqueda |
| **Disney+** | Junior Mode (perfiles kids a prueba de escape), PIN por perfil, hasta 7 perfiles/cta, 4K/HDR/Dolby Atmos solo en plan Premium, downloads en plan sin ads | Control parental líder en la industria + contenido familiar; restricción de creación de perfiles con contraseña |
| **Amazon Prime Video** | Catálogo enorme (~26K títulos) + canales extra (add-ons tipo HBO); descargas offline; hasta 3 streams simultáneos; integración con Prime | Estrategia de "buffet": cantidad sobre curaduría + venta de canales/renta dentro de la misma app (modelo de ingresos mixto) |
| **Max (HBO Max)** | Catálogo curado y prestigioso (HBO, WB, DC); 3 streams simultáneos; premieres con día-fecha | Marca de calidad editorial; biblioteca premium limitada pero de alto engagement; drops semanales |

**Patrones comunes que adoptamos en nuestro diseño:**

1. **Multi-perfil por cuenta** → modelo `User` (cuenta) → `Profile` (perfiles) → `WatchHistory` por perfil.
2. **Control parental por perfil** → `Profile.maturity_level` filtra contenido en el query del catálogo.
3. **Continue Watching / Mi Lista** → `WatchHistory.progress_seconds` + `Watchlist`.
4. **Filas personalizadas en home** → agregador de filas: "Continuar viendo", "Por género", "Populares", "Recomendados para ti".
5. **Calidad adaptativa** → HLS (ABR) con ladder de bitrates (480p→1080p→4K opcional) servido desde CDN.
6. **Planes que difieren en features** (nº de streams, resolución, ads) → modelo `SubscriptionPlan` con atributos.
7. **Feedback explícito del usuario** → modelo `Rating` (gusto 1-5 o like/dislike) alimentando recomendaciones.

---

## 3. Decisiones técnicas clave y justificaciones

### 3.1 ¿Por qué HLS y no MP4/DASH?

**HLS (`.m3u8`)** es el estándar de facto para VOD: reproducción adaptativa (ABR) por segmentos, soporte nativo en iOS/Safari y vía `hls.js` en todo navegador, resumible, y compatible con DRM/FairPlay-Widevine si el negocio lo exige después. MP4 progresivo no escala ni adapta calidad. DASH requiere más trabajo de integración sin aportar nada para un MVP web. **Decisión: HLS con `hls.js` + reproductor HTML5 custom.**

### 3.2 ¿Dónde se despliega el backend? (tema Vercel)

Vercel soporta Python serverless (WSGI/ASGI) y oficialmente documenta Django. Sin embargo, para una app real de streaming, el modelo serverless de Vercel choca con:

| Limitación de Vercel para Django | Impacto en nuestro proyecto |
|---|---|
| Cold starts 300–800ms por request | Latencia alta en API pública (catálogo, login) |
| Sin procesos persistentes / workers (Celery) | Impide transcodificación, envío de correos, facturación asíncrona |
| Límites de ejecución (hasta 60s) y sin WebSockets | OK para REST puro, imposible para features futuras en tiempo real |
| Conexiones a PostgreSQL efímeras | Agota límite de conexiones sin pooler |

**Decisión (pragmática y justificada):**

- **Frontend (React+Vite) → Vercel.** Es su fortaleza: CDN global, previews por PR, SSR opcional después, CORS trivial.
- **API (Django+DRF) → Railway o Render o Fly.io** (host contenedorizado, persistente, un solo `dockerfile`). Costo inicial bajo (~$5–7/mes).
- **PostgreSQL → Neon o Supabase** (serverless Postgres con **pooling automático de conexiones** — crítico para el patrón de deploys).
- **Redis → Upstash (serverless)** para caché de filas del home, sesiones JWT bloqueadas y rate-limiting.

> Si aun así se insistiera en todo-en-Vercel: es viable para el **admin/catálogo** (endpoints sin estado) usando `vercel.json` con `functions` apuntando a `config/wsgi.py`, pero **no** para reproducción, colas ni pagos en segundo plano. No lo recomendamos como ruta principal.

### 3.3 ¿Qué proveedor de video streaming usar?

El dato crítico que faltaba es **quién sirve el video**. No se debe servir video desde Django (no escala y el egress sale carísimo). Comparativa 2026:

| Proveedor | Modelo de precio | Por qué elegirlo |
|---|---|---|
| **Mux** | ~$0.008/min entregado (720p), 100K min gratis/mes, SDK React oficial (`@mux/mux-player-react`) | Mejor DX, player React + `Mux Data` (analytics de buffering/rebuffer), ideal MVP |
| **Cloudflare Stream** | $5/1K min almacenados + $1/1K min entregados | Más barato a volumen bajo, fuerte presencia de CDN en LatAm, sin fees de encoding |
| **Bunny Stream** | ~$0.01/GB entregado | El más barato a alto volumen, VOD puro |
| **Open-source (autohospedado)** | FFmpeg + storage + CDN propio | Máximo control, mínimo costo marginal, **máxima carga operativa** (jobs de transcode, monitoreo, DRM). No recomendado para MVP |

**Decisión recomendada: Mux.** El componente `MuxPlayer` para React cumple de fábrica los requisitos del reproductor (controles, calidad adaptativa, fullscreen, PiP) y `Mux Data` nos da métricas de QoE (startup time, rebuffer) que Netflix usa como señal de negocio. Alternativa budget: Cloudflare Stream. Open-source: `hls.js` + `FFmpeg` + Bunny CDN cuando la operación lo justifique. (Para el MVP dejamos **abstracción `VideoSource`** en el modelo para poder cambiar de proveedor sin tocar el frontend.)

### 3.4 ¿Por qué Django REST Framework y no FastAPI?

El stack obligatorio pide Django. Además, para este dominio es la elección correcta: **ORM maduro + admin autogenerado** (para el catálogo de películas) + **baterías para auth/serializers/paginación/filtros**. FastAPI sería más rápido en perf micro pero perdemos el admin y el ecosistema; el cuello de botella real del streaming no es el framework sino el CDN.

### 3.5 ¿Por qué JWT y no sesiones?

SPA en Vercel + API separada = API stateless. **JWT (`djangorestframework-simplejwt`)** con `access` (15 min) + `refresh` (7 días) rotado, almacenado en memoria (no en localStorage, para evitar XSS) y renovado en silencio por el cliente. El perfil activo viaja en el claim `profile_id`.

---

## 4. Arquitectura de sistema

```
                                  ┌─────────────────────────────────────────────┐
                                  │               USUARIOS (browser)             │
                                  └───────────────┬───────────────┬──────────────┘
                                                  │ HTTPS         │ HTTPS (HLS)
                            ┌─────────────────────┴───────┐       │
                            ▼                             │       ▼
                    ┌──────────────────┐                  │  ┌──────────────────────────┐
                    │   FRONTEND SPA   │   signed URL     │  │  VIDEO PROVIDER / CDN     │
                    │  React 18 + Vite │──────────────────┼─▶│  Mux · HLS ABR · miniaturas│
                    │  Tailwind + MD3  │  (token de video)│  └──────────────────────────┘
                    │  hls.js/MuxPlayer│                  │
                    │  (Vercel, CDN)   │                  │
                    └────────┬─────────┘                  │
                             │  REST JSON + JWT (Bearer)  │
                             ▼                            │
                    ┌─────────────────────────────────────┴─────────────────────────┐
                    │                     API GATEWAY / CORS                          │
                    │                API BACKEND  Django 5 + DRF                     │
                    │              (Railway / Render / Fly.io, contenedor)           │
                    │                                                                 │
                    │   apps:  accounts · catalog · playback · subscriptions ·        │
                    │          recommendations · payments                            │
                    └───┬──────────────┬───────────────┬───────────────┬─────────────┘
                        │              │               │               │
                        ▼              ▼               ▼               ▼
                ┌──────────────┐ ┌────────────┐  ┌────────────┐  ┌──────────────┐
                │  PostgreSQL   │ │   Redis    │  │  Stripe    │  │  Video       │
                │  (Neon/      │ │ (Upstash)  │  │ (pagos +   │  │  (Mux API,   │
                │  Supabase +   │ │ caché de   │  │ webhooks)  │  │  uploads)    │
                │  pooling)     │ │ filas home  │  └────────────┘  └──────────────┘
                └──────────────┘ └────────────┘
```

**Flujo de reproducción (lo más importante del sistema):**

1. El usuario abre `/watch/:id`.
2. El frontend llama `POST /api/v1/playback/{movie_id}/ticket/` con su JWT.
3. Django valida suscripción activa + rating del perfil (control parental) y pide a **Mux** una **URL firmada** con tiempo de expiración (p. ej. 4h) para el HLS del título.
4. Django devuelve `{ playback_url, subtitles[], poster }`.
5. El player (hls.js) reproduce el `.m3u8` con ABR desde el CDN de Mux.
6. El frontend reporta progreso (cada 10s) a `PATCH /api/v1/playback/{id}/progress/`.
7. Django actualiza `WatchHistory` y alimenta el motor de recomendaciones.

**Ventajas:** el backend jamás maneja bytes de video (costo de egress = 0 en nuestra infra), las URLs son revocables/expirables, y el motor de recomendaciones se alimenta de datos reales de consumo.

---

## 5. Estructura de carpetas

### 5.1 Frontend — React (Vite + Tailwind)

```
frontend/
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── .env.development            # VITE_API_URL=http://localhost:8000
├── .env.production             # VITE_API_URL=https://api.tudominio.com
├── src/
│   ├── main.tsx
│   ├── App.tsx                 # Router de alto nivel (Auth / App)
│   ├── styles/
│   │   └── index.css           # Tokens CSS + base Tailwind
│   ├── lib/
│   │   ├── api.ts              # cliente axios con interceptores JWT
│   │   └── auth.ts             # store de sesión (zustand)
│   ├── components/
│   │   ├── ui/                 # ATOMOS (Button, Input, Badge, Spinner…)
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   └── IconButton.tsx
│   │   ├── cards/              # MOLÉCULAS (MovieCard, ProfileCard)
│   │   │   └── MovieCard.tsx
│   │   ├── layout/             # (Navbar, Footer, ProfileSwitcher)
│   │   ├── carousel/           # (RowCarousel, CarouselTrack)
│   │   └── player/             # (VideoPlayer, PlayerControls, QualityMenu)
│   ├── features/               # ORGANISMOS por dominio
│   │   ├── auth/               # (LoginPage, RegisterPage, hooks)
│   │   ├── browse/             # (HomePage, CategoryPage, SearchPage)
│   │   ├── watch/              # (WatchPage)
│   │   ├── mylist/             # (MyListPage)
│   │   └── account/            # (ProfilesPage, BillingPage)
│   ├── routes/                 # definición de rutas (react-router)
│   └── types/                  # tipos TS espejo de la API
```

**Convención:** atómicos → moléculas → organismos (naming de Material Design 3 + atomic design). Nada de CSS por componente fuera de Tailwind.

### 5.2 Backend — Django

```
backend/
├── manage.py
├── requirements.txt
├── Dockerfile
├── vercel.json                  # SOLO si se fuerza Django en Vercel (no recomendado)
├── config/                      # proyecto Django
│   ├── settings/
│   │   ├── base.py              # común
│   │   ├── development.py
│   │   └── production.py
│   ├── urls.py
│   ├── wsgi.py
│   └── asgi.py
├── apps/
│   ├── accounts/                # User, Profile, auth JWT
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   └── urls.py
│   ├── catalog/                 # Movie, Genre, VideoAsset, Watchlist
│   │   ├── models.py
│   │   ├── services.py          # lógica de query de home (filas)
│   │   └── ...
│   ├── playback/                # WatchHistory, tickets de reproducción
│   │   ├── models.py
│   │   └── mux.py               # integración con proveedor de video
│   ├── subscriptions/           # SubscriptionPlan, Subscription, Payment
│   ├── payments/                # Stripe checkout/webhooks
│   └── recommendations/         # servicios de scoring v1
├── core/                        # middleware, paginación, excepciones, cache
└── db/                          # migraciones
```

---

## 6. Modelos de datos (Django)

### 6.1 `accounts/models.py`

```python
from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    """Cuenta que puede facturar. Un User tiene N Profile."""
    email = models.EmailField(unique=True)
    stripe_customer_id = models.CharField(max_length=64, blank=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    def active_subscription(self):
        return self.subscriptions.filter(status="active").first()

class Profile(models.Model):
    KIDS = "kids"
    ADULT = "adult"
    MATURITY_CHOICES = [("0+", "0+"), ("7+", "7+"), ("13+", "13+"),
                        ("16+", "16+"), ("18+", "18+")]

    user = models.ForeignKey(User, on_delete=models.CASCADE,
                             related_name="profiles")
    name = models.CharField(max_length=50)
    avatar = models.URLField(blank=True)
    maturity_level = models.CharField(max_length=4,
                                      choices=MATURITY_CHOICES, default="18+")
    is_kids_mode = models.BooleanField(default=False)
    pin = models.CharField(max_length=4, blank=True)  # hashear en prod
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["user", "name"],
                                    name="unique_profile_per_user"),
        ]
```

> **Por qué User ≠ Profile:** replicamos el modelo de Netflix/Disney+. La **facturación vive en `User`**, el **historial y recomendaciones viven en `Profile`**. Así un hogar paga una vez pero tiene experiencia individual.

### 6.2 `catalog/models.py`

```python
class Genre(models.Model):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(unique=True)

class Movie(models.Model):
    title = models.CharField(max_length=200)
    overview = models.TextField(blank=True)
    release_year = models.PositiveIntegerField()
    runtime_minutes = models.PositiveIntegerField()
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=0)  # 0-10
    genres = models.ManyToManyField(Genre, related_name="movies")
    poster_url = models.URLField()          # 2:3, servida por el CDN
    backdrop_url = models.URLField()        # 16:9 para hero
    maturity_level = models.CharField(max_length=4, default="13+")  # control parental
    is_featured = models.BooleanField(default=False)  # hero del home
    created_at = models.DateTimeField(auto_now_add=True)

    indexes = models.Index(fields=["release_year"])

class VideoAsset(models.Model):
    """Abstracción del proveedor de video (Mux/Bunny/Cloudflare)."""
    movie = models.OneToOneField(Movie, on_delete=models.CASCADE,
                                 related_name="video")
    provider = models.CharField(max_length=20, default="mux")  # cambiar sin tocar front
    playback_id = models.CharField(max_length=64)
    hls_url = models.CharField(max_length=500, blank=True)
    max_resolution = models.CharField(max_length=10, default="1080p")
    subtitles_json = models.JSONField(default=list, blank=True)

class Watchlist(models.Model):
    profile = models.ForeignKey("accounts.Profile", on_delete=models.CASCADE,
                                related_name="watchlist")
    movie = models.ForeignKey(Movie, on_delete=models.CASCADE,
                              related_name="in_watchlists")
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("profile", "movie")
```

### 6.3 `playback/models.py`

```python
class WatchHistory(models.Model):
    profile = models.ForeignKey("accounts.Profile", on_delete=models.CASCADE,
                                related_name="watch_history")
    movie = models.ForeignKey("catalog.Movie", on_delete=models.CASCADE,
                              related_name="watch_history")
    progress_seconds = models.PositiveIntegerField(default=0)
    duration_seconds = models.PositiveIntegerField(default=0)
    completed = models.BooleanField(default=False)
    last_watched_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("profile", "movie")
        ordering = ["-last_watched_at"]

    @property
    def progress_percent(self):
        if not self.duration_seconds:
            return 0
        return round(self.progress_seconds / self.duration_seconds * 100)
```

### 6.4 `subscriptions/models.py`

```python
class SubscriptionPlan(models.Model):
    name = models.CharField(max_length=40)          # "Básico", "Estándar", "Premium"
    price_cents = models.PositiveIntegerField()
    currency = models.CharField(max_length=3, default="USD")
    max_screens = models.PositiveIntegerField(default=1)
    max_profiles = models.PositiveIntegerField(default=5)
    max_resolution = models.CharField(max_length=10, default="1080p")
    has_downloads = models.BooleanField(default=False)
    stripe_price_id = models.CharField(max_length=64, blank=True)

class Subscription(models.Model):
    STATUS = [("active", "active"), ("canceled", "canceled"),
              ("past_due", "past_due"), ("trialing", "trialing")]
    user = models.ForeignKey("accounts.User", on_delete=models.CASCADE,
                             related_name="subscriptions")
    plan = models.ForeignKey(SubscriptionPlan, on_delete=models.PROTECT)
    status = models.CharField(max_length=20, choices=STATUS, default="active")
    current_period_end = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

class Payment(models.Model):
    subscription = models.ForeignKey(Subscription, on_delete=models.CASCADE,
                                     related_name="payments")
    stripe_payment_intent_id = models.CharField(max_length=64, unique=True)
    amount_cents = models.PositiveIntegerField()
    status = models.CharField(max_length=20)      # succeeded / failed / refunded
    paid_at = models.DateTimeField(auto_now_add=True)
```

> **Nota sobre pagos:** el flujo de checkout se hace **en el cliente de Stripe** (Stripe Checkout), y Django solo recibe **webhooks firmados** para marcar `Subscription.status` y registrar `Payment`. Nunca se maneja el número de tarjeta en nuestra infra.

---

## 7. Endpoints principales (DRF, versión `/api/v1/`)

| Método | Ruta | Autenticación | Descripción |
|---|---|---|---|
| POST | `/auth/register/` | pública | Registro + creación del `Profile` principal |
| POST | `/auth/login/` | pública | Devuelve `access` + `refresh` (JWT) |
| POST | `/auth/refresh/` | pública | Rota el refresh token |
| GET | `/profiles/` · POST `/profiles/` · PATCH `/profiles/{id}/` | JWT | CRUD de perfiles (máx. según plan) |
| GET | `/home/` | JWT | Agregado de filas personalizadas (Continue Watching, por género, populares, recomendados) — **cacheado 5 min en Redis** |
| GET | `/movies/?genre=&search=&year=&sort=&page=` | JWT | Listado/filtro con paginación cursor |
| GET | `/movies/{id}/` | JWT | Detalle + `VideoAsset` (sin URL firmada aún) |
| GET | `/movies/{id}/similar/` | JWT | Recomendación por contenido (mismo género + rating) |
| GET | `/search/?q=pel&page=` | JWT | Búsqueda full-text (PostgreSQL `SearchVector`) |
| GET/POST/DELETE | `/watchlist/` | JWT+profile | Mi lista |
| POST | `/playback/{id}/ticket/` | JWT+profile | Valida suscripción/rating → **URL firmada** del HLS |
| PATCH | `/playback/{id}/progress/` | JWT+profile | `{progress_seconds}` — actualiza `WatchHistory` (rate-limit) |
| GET | `/subscriptions/plans/` | pública | Planes disponibles |
| POST | `/subscriptions/checkout/` | JWT | Crea sesión de Stripe Checkout |
| POST | `/webhooks/stripe/` | firma Stripe | `invoice.paid`, `customer.subscription.deleted`, etc. |

### 7.1 Ejemplo — Serializer del detalle de película

```python
# apps/catalog/serializers.py
from rest_framework import serializers
from .models import Movie, VideoAsset

class MovieSerializer(serializers.ModelSerializer):
    genres = serializers.SlugRelatedField(many=True, read_only=True, slug_field="slug")

    class Meta:
        model = Movie
        fields = ["id", "title", "overview", "release_year", "runtime_minutes",
                  "rating", "genres", "poster_url", "backdrop_url",
                  "maturity_level"]

class MovieDetailSerializer(MovieSerializer):
    video = serializers.SerializerMethodField()

    class Meta(MovieSerializer.Meta):
        fields = MovieSerializer.Meta.fields + ["video"]

    def get_video(self, obj):
        asset = getattr(obj, "video", None)
        if not asset:
            return None
        return {"provider": asset.provider,
                "max_resolution": asset.max_resolution}
```

### 7.2 Ejemplo — Vista del ticket de reproducción

```python
# apps/playback/views.py
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from .mux import mux
from .models import WatchHistory
from ..catalog.models import Movie
from ..accounts.mixins import CurrentProfileMixin  # lee profile_id del JWT

class PlaybackTicketView(CurrentProfileMixin, APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, movie_id):
        profile = self.get_current_profile(request)     # JWT -> Profile
        movie = Movie.objects.get(pk=movie_id)
        self.enforce_maturity(profile, movie)           # control parental
        self.enforce_active_subscription(request.user)  # plan vigente

        signed = mux.create_signed_url(movie.video.playback_id,
                                       ttl_seconds=4 * 3600)

        WatchHistory.objects.update_or_create(
            profile=profile, movie=movie,
            defaults={"duration_seconds": movie.runtime_minutes * 60},
        )
        return Response({"playback_url": signed,
                         "subtitles": movie.video.subtitles_json})
```

---

## 8. Guía de estilos (Tailwind + Material Design 3)

### 8.1 Tokens de diseño — `tailwind.config.ts`

```ts
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Paleta del producto
        primary:   { DEFAULT: "#0A2463", hover: "#132C6B" }, // azul primario
        secondary: { DEFAULT: "#1E3A8A" },                  // azul secundario
        surface:   { DEFAULT: "#0B0B0B", raised: "#1A1A1A" },// fondos
        content:   { primary: "#FFFFFF", secondary: "#B0B0B0" },
        accent:    { DEFAULT: "#3B82F6" },                   // CTA brillante
        // Tokens de estado (MD3)
        "md3-error": "#F87171",
        "md3-outline": "#2A2A2A",
      },
      borderRadius: {
        "md3-sm": "8px",     // MD3 small component
        "md3-md": "12px",    // MD3 medium component (tarjetas)
        "md3-lg": "16px",
      },
      spacing: { "md3-4": "1rem", "md3-8": "2rem" }, // layout grid 4/8
      boxShadow: {
        "md3-elevation1": "0 1px 2px rgba(0,0,0,.3), 0 1px 3px 1px rgba(0,0,0,.15)",
        "md3-elevation2": "0 1px 2px rgba(0,0,0,.3), 0 2px 6px 2px rgba(0,0,0,.15)",
      },
    },
    screens: { sm: "640px", md: "768px", lg: "1024px", xl: "1280px" },
  },
};
```

### 8.2 Atomo — `Button.tsx` (variante CTA vs tonal)

```tsx
import { cn } from "@/lib/utils";

type Variant = "cta" | "tonal" | "ghost";
const styles: Record<Variant, string> = {
  cta:    "bg-accent text-white hover:bg-accent/90",
  tonal:  "bg-primary hover:bg-primary-hover text-white",
  ghost:  "bg-transparent text-content-secondary border border-md3-outline",
};

export function Button({ variant = "cta", className, ...props }:
                        React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md3-md",
        "px-md3-4 py-2 text-sm font-semibold transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        styles[variant], className,
      )}
      {...props}
    />
  );
}
```

### 8.3 Molécula — `MovieCard.tsx`

```tsx
export function MovieCard({ movie, onPlay }: { movie: Movie; onPlay: (id: number) => void }) {
  return (
    <button
      onClick={() => onPlay(movie.id)}
      className="group relative w-full overflow-hidden rounded-md3-md bg-surface-raised
                 transition-transform hover:scale-[1.03] focus-visible:outline-2
                 focus-visible:outline-accent text-left"
    >
      <img src={movie.poster_url} alt={movie.title} loading="lazy"
           className="aspect-[2/3] w-full object-cover" />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent
                      p-3 opacity-0 transition-opacity group-hover:opacity-100">
        <h3 className="text-sm font-semibold text-content-primary line-clamp-2">{movie.title}</h3>
        <p className="text-xs text-content-secondary">{movie.release_year} · ★ {movie.rating}</p>
      </div>
    </button>
  );
}
```

### 8.4 Fila del home con carrusel horizontal (scroll-snap, sin librerías)

```tsx
export function RowCarousel({ title, movies }: { title: string; movies: Movie[] }) {
  return (
    <section className="space-y-3">
      <h2 className="px-4 text-lg font-bold text-content-primary md:px-0">{title}</h2>
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:px-0">
        {movies.map((m) => (
          <div key={m.id} className="w-32 snap-start shrink-0 sm:w-40 md:w-44 lg:w-48">
            <MovieCard movie={m} />
          </div>
        ))}
      </div>
    </section>
  );
}
```

### 8.5 Reglas de oro del estilo

1. **Mobile-first**: 1 columna móvil, 2–3 en `sm`/`md`, hasta 6 en `xl` usando los breakpoints 640/768/1024/1280.
2. **Contraste AA**: texto secundario `#B0B0B0` sobre `#1A1A1A` cumple WCAG AA (4.6:1). Nunca azul primario como texto sobre fondo oscuro.
3. **1 solo CTA por pantalla** en `accent`; el resto `tonal`/`ghost`.
4. **Tarjetas siempre** `bg-surface-raised` (#1A1A1A) sobre fondo `#0B0B0B`.
5. **Estados** de MD3: `focus-visible` siempre visible, `hover` solo en puntero.

---

## 9. Mockup de baja fidelidad (texto)

### 9.1 Home (después de elegir perfil)

```
┌────────────────────────────────────────────────────────────────┐
│ [☰]  Logo  [Inicio][Series][Películas][Mi Lista]   [🔍]  [👤▾]│  ← Navbar
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │   HERO  (backdrop 16:9, is_featured)                      │  │
│  │                                                          │  │
│  │   "Duna: Parte Dos"         ★ 8.2  2024   2h 46m  13+    │  │
│  │   [▶ Reproducir]  [＋ Mi Lista]  [ℹ Más información]      │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                │
│  "Continuar viendo"  ────────────────────────────────────────  │
│  [▓▓▓▓▓░░ 62%] [▓▓▓░░ 31%] [▓▓░░░░ 12%]  (barra de progreso)   │
│                                                                │
│  "Acción"          ◀  [▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢] ▶  │
│  "Comedia"         ◀  [▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢] ▶  │
│  "Populares"       ◀  [▢][▢][▢][▢][▢][▢][▢][▢][▢][▢][▢] ▶  │
│  "Recomendados para ti"  ◀  [▢][▢][▢][▢][▢][▢][▢][▢]      ▶  │
└────────────────────────────────────────────────────────────────┘
```

- **Móvil:** el hero colapsa a poster con overlay, navbar se vuelve bottom-nav (Inicio/Series/Películas/Mi Lista/Perfil), carruseles con `snap-x` de 2–3 tarjetas.
- **Cada `[▢]` es una `MovieCard`** con poster 2:3.

### 9.2 Reproductor (`/watch/:id`)

```
┌────────────────────────────────────────────────────────────────┐
│ [←]  Título                         [⛶ 4K] [⚙ Calidad] [🎥 1x]  │  ← top bar (auto-oculta)
├────────────────────────────────────────────────────────────────┤
│                                                                │
│                    ┌─ VÍDEO (16:9, HLS) ─┐                     │
│                    │                      │                     │
│                    │        ▶             │                     │
│                    │                      │                     │
│                    └──────────────────────┘                     │
│                                                                │
│  [10:42] ━━━━━━━━━━━●━━━━━━━━━━━━━  [1:58:31]                 │  ← barra progreso
│  [⏮][▶/⏸][⏭]  [🔊━━━]  [Subtítulos ⌄]   [Fullscreen]         │  ← controles
└────────────────────────────────────────────────────────────────┘
```

**Comportamiento:** controles visibles 3s y auto-ocultan (cursor también); `▶/⏸` con barra espaciadora; selección de calidad (Auto/480p/720p/1080p); el progreso se envía cada 10s; al salir se guarda posición para "Continuar viendo".

---

## 10. Plan de implementación — 4 sprints × 2 semanas (8 semanas)

### Sprint 1 — Fundaciones y autenticación
- Scaffold Vite + Tailwind + router + `lib/api.ts` con interceptores JWT.
- Proyecto Django: settings por entorno, DRF, `simplejwt`, PostgreSQL (Neon) + pooling, Redis (Upstash).
- Modelos `User` + `Profile` + migraciones + admin.
- Registro, login, refresh, CRUD de perfiles, selección de perfil.
- **DoD:** usuario se registra, entra y gestiona perfiles en Vercel (frontend) ↔ API.

### Sprint 2 — Catálogo y navegación
- Modelos `Genre`, `Movie`, `VideoAsset`, `Watchlist` + admin + seeder (TMDB o datos fake).
- Endpoints: home (filas cacheadas), listado con filtros, detalle, búsqueda full-text.
- UI: Navbar, Hero, `RowCarousel`, `MovieCard`, página de detalle, página de categoría, buscador.
- Diseño tokens (paleta) + componentes atómicos.
- **DoD:** se navega el catálogo completo responsive, con caché en Redis y control parental filtrando por `maturity_level`.

### Sprint 3 — Reproducción e historial
- Integración **Mux**: subida/ingest, transcodificación, URLs firmadas.
- `PlaybackTicketView` (validación suscripción + parental) y `WatchHistory` con progreso.
- Reproductor custom (hls.js) con controles, calidad ABR, subtítulos.
- "Continuar viendo" alimentado por `WatchHistory`.
- **DoD:** se reproduce un título end-to-end con control de calidad y se reanuda la sesión.

### Sprint 4 — Suscripciones, recomendaciones y lanzamiento
- `SubscriptionPlan` + Stripe Checkout + webhooks (facturación, renovación).
- Motor de recomendaciones v1 (score = género de `WatchHistory` + `Rating` + populares).
- Rate-limiting, hardening (CORS, cabeceras), pruebas e2e críticas.
- CI/CD: GitHub Actions → Vercel (frontend) + Railway/Render (backend); monitoreo (sentry).
- **DoD:** MVP desplegado en producción, se paga por Stripe, se personaliza el home.

---

## 11. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|---|---|---|
| **Costo del CDN/video** (egress por hora vista) | Alto | Nunca servir video desde Django; firmar URLs con TTL; límite de resolución por plan; monitorear con Mux Data; volumen bajo = ~$0 en free tier de Mux |
| **Manejo de sesiones** (JWT robado / expiración) | Alto | Access corto (15m) + refresh rotado en memoria; revocación por `jti` en Redis al cerrar sesión; nunca guardar tokens en localStorage |
| **Cache desactualizada del home** | Medio | TTL 5 min en Redis + invalidation key por perfil; stale-while-revalidate |
| **Conexiones PostgreSQL agotadas** | Alto | Pooler del proveedor (Neon/Supabase) + `CONN_MAX_AGE` bajo en serverless |
| **Violación de control parental** | Crítico | Validación **en backend** (`enforce_maturity`) y no solo en UI; PIN por perfil |
| **Renovaciones fallidas / churn** | Medio | Webhooks de Stripe (`past_due`, `canceled`) + emails transaccionales; dunning automático |
| **Cold starts del backend** | Medio | Host contenedorizado (siempre caliente) en vez de serverless para la API |
| **Carga inicial de imágenes** | Medio | `loading="lazy"`, WebP/AVIF, CDN de Vercel para estáticos; posters en el CDN del proveedor de video |

---

## 12. Próximos pasos recomendados

1. **Confirmar proveedor de video** (recomendado: **Mux**; alternativa: Cloudflare Stream) y crear cuenta de staging.
2. **Confirmar host del backend** (recomendado: Railway/Render/Fly.io) y proveedor Postgres (Neon/Supabase).
3. Crear el repo con la estructura del §5 y arrancar el Sprint 1.
4. Definir el **catálogo inicial** (semilla de datos): ¿TMDB como fuente de metadatos y posters? ¿Licencias propias? — esto define el modelo de negocio del contenido.

> **Dato crítico pendiente:** el **proveedor de video streaming** era el único dato que faltaba en la especificación. Propuesta (justificada en §3.3): **Mux** como opción comercial recomendada por su SDK React y analytics de QoE; **Cloudflare Stream** como opción budget; y **FFmpeg + hls.js + Bunny CDN** como alternativa open-source viable cuando la operación lo justifique.
