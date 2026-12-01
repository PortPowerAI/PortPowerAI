import { Router } from "express";
import type { Pool } from "pg";
import { pool } from "../config/db.js";
import { SchedulingInputValidationError } from "../../../../packages/core/dist/index.js";
import { loadPublicSchedulingInputs } from "../services/schedulingInputService.js";

export function createPublicPortRouter(db: Pick<Pool, "query" | "connect"> = pool) {
  const router = Router();
  router.use("/:port", (req, res, next) => {
    if (req.params.port !== "gulfport" && req.params.port !== "miami") {
      res.status(404).json({ error: "Unknown port" }); return;
    }
    if (Object.keys(req.query).length) {
      res.status(400).json({ error: "Port is selected by the URL; query overrides are not supported" }); return;
    }
    next();
  });
  router.get("/:port/berths", async (req, res) => {
    try {
      const port = await db.query("SELECT id::text AS id FROM ports WHERE code = $1", [req.params.port]);
      if (!port.rows.length) { res.status(404).json({ error: "Port not found" }); return; }
      const result = await db.query(`
        SELECT id, berth_number, name, status, max_length_m, max_draft_m
        FROM manager_berths WHERE port_id = $1 ORDER BY berth_number ASC`, [port.rows[0].id]);
      res.json({ berths: result.rows });
    } catch { res.status(503).json({ error: "Unable to load berths" }); }
  });
  router.get("/:port/equipment", async (req, res) => {
    try {
      const port = await db.query("SELECT id::text AS id FROM ports WHERE code = $1", [req.params.port]);
      if (!port.rows.length) { res.status(404).json({ error: "Port not found" }); return; }
      const result = await db.query(`
      SELECT
        id,
        equipment_code,
        equipment_type,
        capacity_tonnes,
        energy_type,
        status,
        assigned_berth_id,
        created_at,
        updated_at
      FROM manager_equipment
      WHERE port_id = $1
      ORDER BY equipment_code
      `, [port.rows[0].id]);
      res.json({ equipment: result.rows });
    } catch { res.status(503).json({ error: "Unable to load equipment" }); }
  });
  router.get("/:port/arrivals", async (req, res) => {
    try {
      const port = await db.query("SELECT id::text AS id FROM ports WHERE code = $1", [req.params.port]);
      if (!port.rows.length) { res.status(404).json({ error: "Port not found" }); return; }
      const result = await db.query(`
      SELECT
        a.id,
        a.mmsi,
        a.vessel_name,
        a.planned_eta,
        a.cargo_type,
        a.workload_quantity,
        a.workload_unit,
        a.estimated_service_hours,
        a.preferred_berth_id,
        b.name AS preferred_berth_name,
        a.status,
        a.notes,
        a.created_at
      FROM manager_vessel_arrivals AS a
      LEFT JOIN manager_berths AS b
        ON b.id = a.preferred_berth_id
       AND b.port_id = a.port_id
      WHERE a.port_id = $1
      ORDER BY a.planned_eta ASC
      `, [port.rows[0].id]);
      res.json({ arrivals: result.rows });
    } catch { res.status(503).json({ error: "Unable to load arrivals" }); }
  });
  router.get("/:port/planning", async (req, res) => {
    try {
      res.json(await loadPublicSchedulingInputs(req.params.port as "gulfport" | "miami", db));
    } catch (error) {
      if (error instanceof SchedulingInputValidationError) {
        res.status(422).json({ error: { message: "Planning records need correction" }, issues: error.issues });
      } else res.status(503).json({ error: { message: "Unable to load planning inputs" } });
    }
  });
  return router;
}
export default createPublicPortRouter();
