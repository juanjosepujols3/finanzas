import { Router } from "express";
import { query } from "../db.js";

const router = Router();

router.get("/", async (req, res) => {
  const { account_id, category_id, month } = req.query;
  const filters = [];
  const params = [];

  if (account_id) {
    params.push(account_id);
    filters.push(`account_id = $${params.length}`);
  }
  if (category_id) {
    params.push(category_id);
    filters.push(`category_id = $${params.length}`);
  }
  if (month) {
    params.push(`${month}-01`);
    filters.push(`date_trunc('month', date) = date_trunc('month', $${params.length}::date)`);
  }

  const where = filters.length ? `where ${filters.join(" and ")}` : "";

  try {
    const result = await query(
      `select id, date, type, amount, category_id, account_id, to_account_id, note, created_at
       from transactions ${where}
       order by date desc, id desc`,
      params
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "failed_to_list_transactions" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const result = await query(
      "select id, date, type, amount, category_id, account_id, to_account_id, note, created_at from transactions where id = $1",
      [req.params.id]
    );
    if (!result.rows[0]) {
      res.status(404).json({ error: "transaction_not_found" });
      return;
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "failed_to_get_transaction" });
  }
});

router.post("/", async (req, res) => {
  const { date, type, amount, category_id, account_id, to_account_id, note } =
    req.body || {};

  if (!date || !type || !amount || !account_id) {
    res.status(400).json({ error: "date_type_amount_account_required" });
    return;
  }
  if (type === "transfer" && !to_account_id) {
    res.status(400).json({ error: "to_account_required_for_transfer" });
    return;
  }

  try {
    const result = await query(
      "insert into transactions (date, type, amount, category_id, account_id, to_account_id, note) values ($1, $2, $3, $4, $5, $6, $7) returning id, date, type, amount, category_id, account_id, to_account_id, note, created_at",
      [
        date,
        type,
        amount,
        category_id ?? null,
        account_id,
        to_account_id ?? null,
        note ?? null
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "failed_to_create_transaction" });
  }
});

router.put("/:id", async (req, res) => {
  const { date, type, amount, category_id, account_id, to_account_id, note } =
    req.body || {};

  if (!date || !type || !amount || !account_id) {
    res.status(400).json({ error: "date_type_amount_account_required" });
    return;
  }
  if (type === "transfer" && !to_account_id) {
    res.status(400).json({ error: "to_account_required_for_transfer" });
    return;
  }

  try {
    const result = await query(
      "update transactions set date = $1, type = $2, amount = $3, category_id = $4, account_id = $5, to_account_id = $6, note = $7 where id = $8 returning id, date, type, amount, category_id, account_id, to_account_id, note, created_at",
      [
        date,
        type,
        amount,
        category_id ?? null,
        account_id,
        to_account_id ?? null,
        note ?? null,
        req.params.id
      ]
    );
    if (!result.rows[0]) {
      res.status(404).json({ error: "transaction_not_found" });
      return;
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "failed_to_update_transaction" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const result = await query("delete from transactions where id = $1 returning id", [
      req.params.id
    ]);
    if (!result.rows[0]) {
      res.status(404).json({ error: "transaction_not_found" });
      return;
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "failed_to_delete_transaction" });
  }
});

export default router;
