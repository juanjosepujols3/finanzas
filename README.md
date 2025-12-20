# Finanzas Personales

App web moderna de finanzas personales con datos locales y UX tipo fintech. Incluye dashboard, transacciones, presupuestos, metas y ajustes con persistencia en localStorage.

## Stack
- Next.js 14 (App Router) + TypeScript
- TailwindCSS
- shadcn/ui (componentes base custom) + lucide-react
- Recharts
- Zustand + localStorage (migracion simple)
- zod + react-hook-form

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
