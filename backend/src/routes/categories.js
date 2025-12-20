import { Router } from "express";
import { query } from "../db.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const result = await query(
      "select id, name, parent_id, created_at from categories order by id desc"
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "failed_to_list_categories" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const result = await query(
      "select id, name, parent_id, created_at from categories where id = $1",
      [req.params.id]
    );
    if (!result.rows[0]) {
      res.status(404).json({ error: "category_not_found" });
      return;
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "failed_to_get_category" });
  }
});

router.post("/", async (req, res) => {
  const { name, parent_id } = req.body || {};
  if (!name) {
    res.status(400).json({ error: "name_required" });
    return;
  }
  try {
    const result = await query(
      "insert into categories (name, parent_id) values ($1, $2) returning id, name, parent_id, created_at",
      [name, parent_id ?? null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "failed_to_create_category" });
  }
});

router.put("/:id", async (req, res) => {
  const { name, parent_id } = req.body || {};
  if (!name) {
    res.status(400).json({ error: "name_required" });
    return;
  }
  try {
    const result = await query(
      "update categories set name = $1, parent_id = $2 where id = $3 returning id, name, parent_id, created_at",
      [name, parent_id ?? null, req.params.id]
    );
    if (!result.rows[0]) {
      res.status(404).json({ error: "category_not_found" });
      return;
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "failed_to_update_category" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const result = await query("delete from categories where id = $1 returning id", [
      req.params.id
    ]);
    if (!result.rows[0]) {
      res.status(404).json({ error: "category_not_found" });
      return;
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "failed_to_delete_category" });
  }
});

export default router;
