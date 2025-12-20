# Database

## Migraciones
Ejecuta el SQL inicial en tu base Postgres:

```bash
psql "$DATABASE_URL" -f db/migrations/001_init.sql
```

## Notas
- accounts.initial_balance es el saldo base. El saldo real se calcula con transacciones.
- transactions.type puede ser income, expense o transfer.
