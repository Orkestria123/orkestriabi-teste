export type AppRole = "orkestria_admin" | "tenant_admin" | "client";

export interface PapelTenant {
  role: AppRole;
  tenant_id: string | null;
}

/** O papel mais privilegiado define a experiência; a ordem do banco não importa. */
export function papelPrincipal(roles: readonly AppRole[]): AppRole | null {
  if (roles.includes("orkestria_admin")) return "orkestria_admin";
  if (roles.includes("tenant_admin")) return "tenant_admin";
  if (roles.includes("client")) return "client";
  return null;
}

/** O vínculo do escritório tem precedência sobre um papel legado de outro escritório. */
export function papelNoTenant(
  roles: readonly PapelTenant[],
  vinculos: readonly PapelTenant[],
  tenantId: string | null,
): AppRole | null {
  if (roles.some((r) => r.role === "orkestria_admin")) return "orkestria_admin";
  if (!tenantId) return null;
  const vinculo = vinculos.find((v) => v.tenant_id === tenantId);
  if (vinculo) return vinculo.role;
  return roles.find((r) => r.tenant_id === tenantId)?.role ?? null;
}
