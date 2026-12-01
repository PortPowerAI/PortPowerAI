import type { PortCode } from "./authApi";

export async function getPublicPortRecords<T>(port: PortCode, resource: "berths" | "equipment" | "arrivals", signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api/ports/${port}/${resource}`, { signal, cache: "no-store" });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error ?? `Unable to load ${resource}`);
  return data[resource] as T;
}
