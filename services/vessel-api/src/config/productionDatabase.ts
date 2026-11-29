import { pool } from "./db.js";

// Existing database only. SELECT ... LIMIT 0 checks required columns/permissions
// without returning records. This module never imports migration/seed routines.
const requiredColumns = {
  ports: "id, code",
  users: "id, email, password_hash, full_name, role, is_active",
  port_manager_assignments: "user_id, port_id",
  user_sessions: "sid, sess, expire",
  vessels: "mmsi, name, updated_at",
  vessel_positions: "id, mmsi, latitude, longitude, speed_knots, received_at, region",
  operating_scenarios: "id, revision, document, port_id, relational_ready, updated_at",
  berths: "scenario_id, id, name, sort_order",
  vessel_calls: "scenario_id, id, name, berth_id, arrival_minute, departure_minute, sort_order",
  equipment: "scenario_id, id, name, kind, enabled, available_from_minute, available_until_minute, sort_order",
  cargo_tasks: "scenario_id, id, name, vessel_call_id, start_minute, duration_minutes, priority, required_kind, sort_order",
  task_equipment_assignments: "scenario_id, task_id, equipment_id, sort_order",
  manager_berths: "id, port_id, berth_number, name, status, max_length_m, max_draft_m",
  manager_equipment: "id, port_id, equipment_code, equipment_type, status, capacity_tonnes, energy_type, assigned_berth_id, created_at, updated_at",
  manager_vessel_arrivals: "id, port_id, vessel_name, mmsi, planned_eta, status, preferred_berth_id, estimated_service_hours, cargo_type, workload_quantity, workload_unit, notes, created_at",
};

export async function checkProductionDatabase(db: Pick<typeof pool, "connect"> = pool): Promise<void> {
  const client = await db.connect();
  try {
    await client.query("BEGIN READ ONLY");
    await client.query("SET LOCAL statement_timeout = '10s'");
    for (const [table, columns] of Object.entries(requiredColumns)) {
      await client.query(`SELECT ${columns} FROM public.${table} LIMIT 0`);
    }
    const pending = await client.query("SELECT 1 FROM public.operating_scenarios WHERE NOT relational_ready LIMIT 1");
    if (pending.rows.length) throw new Error("Pending scenario migration");
    await client.query("COMMIT");
  } catch {
    await client.query("ROLLBACK");
    const error = new Error("Existing database schema is not ready. Run the read-only db:check and review deployment instructions; no migrations or seeds were applied.");
    error.name = "ProductionDatabaseError";
    throw error;
  } finally {
    client.release();
  }
}
