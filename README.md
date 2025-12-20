# Finanzas Personales

App web moderna de finanzas personales con datos locales y UX tipo fintech. Incluye dashboard, transacciones, presupuestos, metas y ajustes con persistencia en localStorage.

## Stack
- Next.js 14 (App Router) + TypeScript
- TailwindCSS
- shadcn/ui (componentes base custom) + lucide-react
- Recharts
- Zustand + localStorage (migracion simple)
- zod + react-hook-form
- NextAuth + Prisma + Postgres (auth)
- Asistente IA multi-proveedor (OpenAI, Claude, Gemini)

## Requisitos
- Node 18+
- pnpm recomendado

## Instalacion
```bash
pnpm install
```

## Desarrollo
```bash
pnpm dev
```

## Auth (correo + Google + GitHub)
1) Crea el archivo `.env` con base en `.env.example`.
2) Genera un secreto:
```bash
openssl rand -base64 32
```
3) Crea credenciales OAuth:
- Google: https://console.cloud.google.com/apis/credentials
  - Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
- GitHub: https://github.com/settings/developers
  - Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
4) Migra la DB con Prisma:
```bash
pnpm prisma:generate
pnpm prisma:migrate
```

## IA (OpenAI / Claude / Gemini)
Configura una de estas opciones en tu `.env` o EasyPanel:

```
AI_PROVIDER=openai
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-4o-mini
```

```
AI_PROVIDER=claude
ANTHROPIC_API_KEY=...
CLAUDE_MODEL=claude-3-5-sonnet-20240620
```

```
AI_PROVIDER=gemini
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-1.5-flash
```

Si quieres guardar la key desde la UI (Ajustes → Keys), agrega:
```
AI_KEYS_SECRET=una-clave-larga-y-segura
```

## Build
```bash
pnpm build
pnpm start
```

## Estructura
- app: rutas
- components: UI y piezas reutilizables
- lib: store, formatters, analytics, persistencia
- types: modelos

## Notas
- Seed de datos demo al primer load.
- Persistencia local con versionado de schema.
- Atajos: "n" nueva transaccion, "/" foco en busqueda.
