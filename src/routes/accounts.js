import { Router } from "express";
import { query } from "../db.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const result = await query(
      "select id, name, type, initial_balance, created_at from accounts order by id desc"
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "failed_to_list_accounts" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const result = await query(
      "select id, name, type, initial_balance, created_at from accounts where id = $1",
      [req.params.id]
    );
    if (!result.rows[0]) {
      res.status(404).json({ error: "account_not_found" });
      return;
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "failed_to_get_account" });
  }
});

router.post("/", async (req, res) => {
  const { name, type, initial_balance } = req.body || {};
  if (!name || !type) {
    res.status(400).json({ error: "name_and_type_required" });
    return;
  }
  try {
    const result = await query(
      "insert into accounts (name, type, initial_balance) values ($1, $2, $3) returning id, name, type, initial_balance, created_at",
      [name, type, initial_balance ?? 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "failed_to_create_account" });
  }
});

router.put("/:id", async (req, res) => {
  const { name, type, initial_balance } = req.body || {};
  if (!name || !type) {
    res.status(400).json({ error: "name_and_type_required" });
    return;
  }
  try {
    const result = await query(
      "update accounts set name = $1, type = $2, initial_balance = $3 where id = $4 returning id, name, type, initial_balance, created_at",
      [name, type, initial_balance ?? 0, req.params.id]
    );
    if (!result.rows[0]) {
      res.status(404).json({ error: "account_not_found" });
      return;
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "failed_to_update_account" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const result = await query("delete from accounts where id = $1 returning id", [
      req.params.id
    ]);
    if (!result.rows[0]) {
      res.status(404).json({ error: "account_not_found" });
      return;
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "failed_to_delete_account" });
  }
});

export default router;
