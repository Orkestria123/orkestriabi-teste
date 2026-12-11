import { usePermissoes } from "@/hooks/use-permissoes";
import { permissaoDaRota } from "@/lib/permissoes";
import { useRouterState } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { PortalShell } from "@/components/portal-shell";
import { FilterProvider, FilterBar, useFilters } from "@/components/filter-bar";
import { useAuth } from "@/hooks/use-auth";
import { useMyCompanies, useAvailablePeriods } from "@/hooks/use-financial-data";
import { DashboardCompanyContext } from "@/components/dashboard-context";
import { VisaoGerencialProvider } from "@/hooks/use-visao-gerencial";
import { VisaoToggle } from "@/components/visao-toggle";
import { registrarAcessoEmpresa } from "@/lib/api/auditoria.functions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/dashboard")({
  validateSearch: (s: Record<string, unknown>) => ({
    company: typeof s.company === "string" ? s.company : undefined,
  }),
  component: () => (
    <VisaoGerencialProvider>
      <FilterProvider>
        <DashboardLayout />
      </FilterProvider>
    </VisaoGerencialProvider>
  ),
});

function hexToOklchVar(hex?: string | null): string | undefined {
  if (!hex) return undefined;
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return undefined;
  const r = parseInt(m[1].slice(0, 2), 16) / 255;
  const g = parseInt(m[1].slice(2, 4), 16) / 255;
  const b = parseInt(m[1].slice(4, 6), 16) / 255;
  // Use sRGB directly via Tailwind variable (the design tokens are oklch but a hex works)
  return `${r * 255} ${g * 255} ${b * 255}`;
  // not used — we set raw CSS color below
}

/** Empresa escolhida por último, por usuário — sobrevive ao F5. */
function chaveEmpresa(userId: string | null) {
  return `bi:empresa:${userId ?? "anon"}`;
}

function lerEmpresaLembrada(userId: string | null): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(chaveEmpresa(userId));
  } catch {
    return null;
  }
}

function lembrarEmpresa(userId: string | null, id: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(chaveEmpresa(userId), id);
  } catch {
    /* modo privado / storage cheio: apenas não lembra */
  }
}

function DashboardLayout() {
  const { role, profile, tenant, isCliente, userId } = useAuth();
  const { data: companies, isLoading: companiesLoading } = useMyCompanies();
  const { company: companyParam } = Route.useSearch();
  // `useNavigate` global (e não Route.useNavigate) para preservar a tela
  // aberta: navegar pela rota-mãe voltava sempre para /dashboard.
  const navigate = useNavigate();
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);

  // O ?company= da URL só vale na primeira montagem. Se ele continuasse
  // tendo prioridade, trocar de empresa no seletor entrava em loop: o
  // efeito voltava para a empresa da URL antiga e a URL voltava para a
  // escolhida, sem parar.
  const paramAplicado = useRef(false);

  useEffect(() => {
    if (selectedCompany) return;
    // Deep-link via ?company= tem prioridade na abertura da tela
    if (
      !paramAplicado.current &&
      companyParam &&
      companies?.some((c) => c.id === companyParam)
    ) {
      paramAplicado.current = true;
      setSelectedCompany(companyParam);
      lembrarEmpresa(userId, companyParam);
      return;
    }
    // Empresa aberta por último: atualizar a página ou trocar de tela
    // volta para ela, e não para a primeira da lista (que pode nem ter dados).
    const lembrada = lerEmpresaLembrada(userId);
    if (lembrada && companies?.some((c) => c.id === lembrada)) {
      paramAplicado.current = true;
      setSelectedCompany(lembrada);
      return;
    }
    // Usuário vinculado a uma empresa (cliente) — independe de role já ter carregado
    if (profile?.company_id) {
      paramAplicado.current = true;
      setSelectedCompany(profile.company_id);
      return;
    }
    if (!companies || companies.length === 0) return;
    // Cliente com várias empresas escolhe na tela inicial; com uma só, entra direto.
    if (isCliente && companies.length > 1) return;
    paramAplicado.current = true;
    setSelectedCompany(companies[0].id);
  }, [role, profile, companies, selectedCompany, companyParam, isCliente, userId]);


  // Mantém a empresa na URL (útil para compartilhar e para o F5).
  useEffect(() => {
    if (!selectedCompany || companyParam === selectedCompany) return;
    navigate({ to: ".", search: (prev: any) => ({ ...prev, company: selectedCompany }), replace: true });
  }, [selectedCompany, companyParam, navigate]);

  const setCompany = (id: string) => {
    setSelectedCompany(id);
    lembrarEmpresa(userId, id);
    navigate({ to: ".", search: (prev: any) => ({ ...prev, company: id }), replace: true });
  };



  const company = useMemo(
    () => companies?.find((c) => c.id === selectedCompany) ?? null,
    [companies, selectedCompany],
  );

  // Registra em auditoria qual empresa o usuário abriu.
  useEffect(() => {
    if (!company) return;
    void registrarAcessoEmpresa({
      data: { company_id: company.id, company_nome: company.name },
    }).catch(() => {});
  }, [company?.id]);

  const brandStyle = tenant?.primary_color
    ? ({ "--primary": tenant.primary_color, "--ring": tenant.primary_color, "--sidebar-primary": tenant.primary_color } as React.CSSProperties)
    : undefined;

  const semEmpresas = !companiesLoading && (companies?.length ?? 0) === 0;
  const precisaEscolher = !semEmpresas && !selectedCompany && (companies?.length ?? 0) > 1;

  return (
    <DashboardCompanyContext.Provider value={{ companyId: selectedCompany, company }}>
      <div style={brandStyle}>
      <PortalShell
        variant="client"
        unstyled
        title={company?.name ?? "Dashboard"}
        actions={
          <div className="flex items-center gap-2">
            <VisaoToggle />
            {!isCliente && selectedCompany ? (
              <Button size="sm" onClick={() => navigate({ to: "/admin/relatorios", search: { company: selectedCompany } })}>
                <FileText className="h-4 w-4 mr-1" />Relatório Executivo
              </Button>
            ) : null}
            {companies && companies.length > 1 ? (
              <Select
                value={selectedCompany ?? ""}
                onValueChange={(v) => setCompany(v)}
              >
                <SelectTrigger className="w-[280px]">
                  <SelectValue placeholder="Selecione uma empresa" />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}
          </div>
        }
      >
        {semEmpresas ? (
          <div className="flex min-h-[60vh] items-center justify-center p-6">
            <div className="max-w-md rounded-lg border border-border bg-card p-8 text-center">
              <h2 className="text-lg font-semibold tracking-tight">
                Nenhuma empresa disponível
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Contate seu escritório contábil.
              </p>
            </div>
          </div>
        ) : precisaEscolher ? (
          <div className="mx-auto max-w-3xl p-6">
            <h2 className="text-xl font-semibold tracking-tight">Escolha a empresa</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Você tem acesso às empresas abaixo.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {companies!.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCompany(c.id)}
                  className="rounded-lg border border-border bg-card p-4 text-left transition-colors hover:border-primary hover:bg-accent/50"
                >
                  <div className="text-sm font-semibold">{c.name}</div>
                  {c.cnpj && (
                    <div className="mt-0.5 text-xs text-muted-foreground">CNPJ {c.cnpj}</div>
                  )}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <PeriodSync companyId={selectedCompany} />
            <FilterBar />
            <div className="p-3 sm:p-4">
              <PaginaPermitida />
            </div>
          </>
        )}
      </PortalShell>
      </div>
    </DashboardCompanyContext.Provider>
  );
}

function PeriodSync({ companyId }: { companyId: string | null }) {
  const { data } = useAvailablePeriods(companyId);
  const {
    setAvailableYears,
    setAvailablePeriods,
    years,
    setYears,
    months,
    setMonths,
  } = useFilters();
  useEffect(() => {
    if (!data) return;
    setAvailablePeriods(data);
    const ys = Array.from(
      new Set(data.map((p) => new Date(p).getUTCFullYear())),
    ).sort();
    if (ys.length === 0) return;
    setAvailableYears(ys);

    // Se o ano selecionado não tem dados, cai para o ano mais recente disponível
    const overlap = years.filter((y) => ys.includes(y));
    const targetYear = overlap.length === 0 ? ys[ys.length - 1] : overlap[overlap.length - 1];
    if (overlap.length === 0) setYears([targetYear]);

    // Garante que os meses selecionados existam dentro do ano alvo;
    // caso contrário, marca todos os meses disponíveis nesse ano.
    const monthsDoAno = Array.from(
      new Set(
        data
          .filter((p) => new Date(p).getUTCFullYear() === targetYear)
          .map((p) => new Date(p).getUTCMonth() + 1),
      ),
    ).sort((a, b) => a - b);
    // A seleção segue os meses realmente carregados: meses sem dados saem
    // da marcação (evita período "quebrado", ex.: ECD de jan a jun e o
    // filtro marcando jan a set).
    const overlapMonths = months.filter((m) => monthsDoAno.includes(m));
    if (overlapMonths.length === 0) {
      if (monthsDoAno.length > 0) setMonths(monthsDoAno);
    } else if (overlapMonths.length !== months.length) {
      setMonths(overlapMonths);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);
  return null;
}

function PaginaPermitida() {
  const pathname = useRouterState({ select: (st) => st.location.pathname });
  const pode = usePermissoes();
  const chave = permissaoDaRota(pathname);
  if (chave && !pode(chave)) {
    return (
      <div className="py-16 text-center text-sm text-muted-foreground">
        Esta consulta não está habilitada para o seu usuário. Fale com o escritório para liberar o acesso.
      </div>
    );
  }
  return <Outlet />;
}
