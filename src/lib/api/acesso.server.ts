import { papelNoTenant, type AppRole, type PapelTenant } from "@/lib/acesso";

interface ContextoAutenticado {
  supabase: any;
  userId: string;
}

export async function carregarPapelTenant(context: ContextoAutenticado, tenantSolicitado?: string) {
  let tenantId = tenantSolicitado ?? null;
  const [rolesRes, vinculosRes, profileRes] = await Promise.all([
    context.supabase.from("user_roles").select("role, tenant_id").eq("user_id", context.userId),
    context.supabase.from("tenant_usuarios").select("role, tenant_id").eq("user_id", context.userId),
    tenantId
      ? Promise.resolve({ data: null, error: null })
      : context.supabase.from("profiles").select("tenant_id").eq("id", context.userId).maybeSingle(),
  ]);
  if (rolesRes.error) throw new Error("Não foi possível validar seu acesso.");
  if (vinculosRes.error) throw new Error("Não foi possível validar seus escritórios.");
  if (profileRes.error) throw new Error("Não foi possível validar seu perfil.");
  tenantId ??= profileRes.data?.tenant_id ?? null;
  const role = papelNoTenant(
    (rolesRes.data ?? []) as PapelTenant[],
    (vinculosRes.data ?? []) as PapelTenant[],
    tenantId,
  );
  return { tenantId, role };
}

export async function assertGestor(context: ContextoAutenticado, tenantSolicitado?: string) {
  const acesso = await carregarPapelTenant(context, tenantSolicitado);
  if (acesso.role !== "orkestria_admin" && acesso.role !== "tenant_admin") {
    throw new Error("Acesso restrito à gestão do escritório.");
  }
  return acesso as { tenantId: string | null; role: AppRole };
}

export async function assertPodeLerEmpresa(context: ContextoAutenticado, companyId: string) {
  const { data, error } = await context.supabase
    .from("companies")
    .select("id")
    .eq("id", companyId)
    .maybeSingle();
  if (error) throw new Error("Não foi possível validar o acesso à empresa.");
  if (!data) throw new Error("Empresa não encontrada ou sem acesso.");
}
