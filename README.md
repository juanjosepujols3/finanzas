# Finanzas personales (local)

App local para administrar ingresos, gastos, presupuestos y metas sin depender de la nube. Pensada para uso offline y con control total de los datos.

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

## Stack propuesto (local first)
- App web local (desktop) con Electron o Tauri
- Frontend: React o Svelte
- DB local: SQLite
- Backup: export a CSV y JSON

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
