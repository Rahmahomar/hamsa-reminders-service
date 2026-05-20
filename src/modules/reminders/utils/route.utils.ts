import type { Request } from "express";

export function getRouteParam(
  params: Request["params"],
  key: string
): string | undefined {
  const value = params[key];
  return typeof value === "string" ? value : undefined;
}
