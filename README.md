# Finanzas personales (local)

App web para administrar ingresos, gastos, presupuestos y metas. Pensada para una experiencia simple y con datos en tu propia infraestructura.

## Vision
- Simple y rapida de usar
- Datos siempre en tu equipo
- Reportes claros para tomar decisiones

## Problemas que resuelve
- Saber en que se gasta y cuanto queda cada mes
- Evitar pasarse de presupuesto
- Planificar metas de ahorro con fechas realistas
- Tener visibilidad real de todas las cuentas

## Alcance MVP
- Registro de transacciones (ingreso / gasto / transferencia)
- Categorias y subcategorias personalizables
- Presupuestos mensuales por categoria
- Metas de ahorro con progreso y aportes sugeridos
- Resumen mensual y balance general
- Importacion CSV basica desde bancos

## Funcionalidades clave
- Ingresos: salario, extras, recurrentes
- Gastos: fijos y variables con etiquetas
- Cuentas: efectivo, bancos, tarjetas
- Metas: objetivo, fecha, avance, aportes
- Presupuestos: limites y alertas por categoria
- Reportes: tendencia, distribucion, top gastos

## Reglas de negocio
- Toda transaccion tiene categoria y cuenta
- Transferencias afectan dos cuentas
- Presupuestos se comparan contra gastos del mes
- Metas se actualizan con aportes manuales o automaticos

## Pantallas clave
- Dashboard: balance, gastos del mes, alertas de presupuesto
- Transacciones: lista, filtros, edicion rapida
- Cuentas: saldo actual y movimientos
- Presupuestos: topes por categoria y alertas
- Metas: objetivo, aporte mensual sugerido, progreso
- Reportes: distribucion por categoria y tendencia mensual
- Configuracion: moneda, inicio de mes, backup local

## Datos (modelo base)
- Transaction: id, date, type, amount, categoryId, note, accountId, toAccountId?
- Category: id, name, parentId
- Budget: id, month, categoryId, limit
- Goal: id, name, targetAmount, currentAmount, targetDate, monthlyContribution
- Account: id, name, type, balance

## Reportes base
- Balance mensual (ingresos - gastos)
- Gastos por categoria (pie)
- Tendencia 6-12 meses (linea)
- Top 10 gastos del mes

## Stack propuesto
- Frontend: React (Vite)
- Backend: Node.js + Express
- DB: Postgres
- Infra: Docker + EasyPanel
- Backup: export a CSV y JSON

## Wireframes (boceto textual)
- Dashboard: tarjetas de balance, gastos del mes, alertas de presupuesto, metas destacadas
- Transacciones: tabla con filtros por mes, categoria, cuenta, tipo
- Cuentas: lista de cuentas con saldo y acceso a movimientos
- Presupuestos: tabla por categoria, limite, % usado
- Metas: cards con progreso y aporte sugerido
- Reportes: graficas de distribucion y tendencia

## Flujo de pantallas
- Login -> Dashboard
- Dashboard -> Transacciones -> Detalle/Edicion
- Dashboard -> Presupuestos -> Ajustar limite
- Dashboard -> Metas -> Aporte
- Cuentas -> Movimientos -> Nueva transaccion

## Estructura inicial
- frontend: React (Vite)
- backend: Node.js + Express + Postgres

## Comandos locales
Frontend:
- cd frontend
- npm install
- npm run dev

Backend:
- cd backend
- npm install
- cp .env.example .env
- npm run dev

## Endpoints base
- GET /health
- GET /api/accounts
- POST /api/accounts
- GET /api/accounts/:id
- PUT /api/accounts/:id
- DELETE /api/accounts/:id
- GET /api/categories
- POST /api/categories
- GET /api/categories/:id
- PUT /api/categories/:id
- DELETE /api/categories/:id
- GET /api/transactions?account_id=&category_id=&month=YYYY-MM
- POST /api/transactions
- GET /api/transactions/:id
- PUT /api/transactions/:id
- DELETE /api/transactions/:id

## Migraciones DB
- Archivo: backend/db/migrations/001_init.sql
- Ejecutar: psql "$DATABASE_URL" -f backend/db/migrations/001_init.sql

## Docker (EasyPanel)
- backend/Dockerfile
- frontend/Dockerfile

## Roadmap corto
1) CRUD de transacciones y categorias
2) Dashboard y reportes base
3) Presupuestos y alertas
4) Metas de ahorro
5) Importacion/exportacion

## Principios
- Privacidad por defecto
- Sin telemetria
- Datos portables
