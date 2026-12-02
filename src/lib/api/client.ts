/**
 * The ONLY way the frontend talks to the FastAPI backend.
 * Types come from schema.d.ts, generated from contract/openapi.json (npm run gen:api).
 * If the backend renames or removes a field this app reads, `npm run typecheck` fails.
 */
import createClient from "openapi-fetch";
import type { components, paths } from "./schema";

export type Schemas = components["schemas"];

const baseUrl =
  typeof window === "undefined"
    ? process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
    : process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const api = createClient<paths>({ baseUrl });

/** FastAPI errors: HTTPException -> { detail: string }; 422 -> { detail: [{ loc, msg, type }] } */
export function errorMessage(error: unknown): string {
  const detail = (error as { detail?: unknown } | undefined)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => (d as { msg?: string }).msg ?? "Invalid input").join("; ");
  }
  return "Request failed";
}
