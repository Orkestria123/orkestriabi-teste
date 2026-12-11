import { createFileRoute } from "@tanstack/react-router";
import { PortalShell } from "@/components/portal-shell";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, Pencil, Building2, Search, ShieldCheck } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { BLOCOS_PERMISSAO, permitido, type MapaPermissoes, type PermissaoKey } from "@/lib/permissoes";
import { toast } from "sonner";
import { createUsuario, updateUsuario, deleteUserAccount } from "@/lib/api/orkestria.functions";
import { useAuth } from "@/hooks/use-auth";
import { PermissoesGrade } from "@/components/permissoes-grade";
import { resolverPermissao, type FuncaoAcesso } from "@/lib/permissoes-funcoes";

export const Route = createFileRoute("/admin/usuarios")({ head: () => ({ meta: [
    { title: "Usuários do escritório — Orkestria BI" },
    { name: "description", content: "Gerencie os usuários e os acessos às empresas do escritório." },
    { property: "og:title", content: "Usuários do escritório — Orkestria BI" },
    { property: "og:description", content: "Gerencie os usuários e os acessos às empresas do escritório." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: Page });

type Tipo = "admin_escritorio" | "cliente";

interface UsuarioRow {
  id: string;
  full_name: string | null;
  email: string | null;
  telefone: string | null;
  tipo_usuario: Tipo | null;
  empresas: { id: string; name: string }[];
}

function Page() {
  const qc = useQueryClient();
  const { userId, tenant } = useAuth();
  const [deleting, setDeleting] = useState<string | null>(null);
  const [editing, setEditing] = useState<UsuarioRow | null>(null);
  const [creating, setCreating] = useState<Tipo | null>(null);
  const [permissoesDe, setPermissoesDe] = useState<UsuarioRow | null>(null);

  const { data: companies } = useQuery({
    queryKey: ["companies", tenant?.id],
    enabled: !!tenant,
    queryFn: async () =>
      tenant ? (await supabase.from("companies").select("id,name").eq("tenant_id", tenant.id).order("name")).data ?? [] : [],
  });

  const { data: users } = useQuery({
    queryKey: ["tenant-users", tenant?.id],
    enabled: !!tenant,
    queryFn: async (): Promise<UsuarioRow[]> => {
      if (!tenant) return [];
      const [{ data: profs }, { data: vinculos }] = await Promise.all([
        supabase
          .from("tenant_usuarios")
          .select("role, profiles(id, full_name, email, telefone)")
          .eq("tenant_id", tenant.id).order("user_id"),
        supabase.from("usuario_empresas").select("user_id, company_id, companies(name)").eq("tenant_id", tenant.id),
      ]);
      return (profs ?? []).filter((v) => v.profiles).map((v) => ({
        ...v.profiles,
        id: v.profiles?.id ?? "",
        full_name: v.profiles?.full_name ?? null,
        email: v.profiles?.email ?? null,
        telefone: v.profiles?.telefone ?? null,
        tipo_usuario: v.role === "client" ? "cliente" : "admin_escritorio",
        empresas: (vinculos ?? [])
          .filter((vinculo: any) => vinculo.user_id === v.profiles?.id)
          .map((v: any) => ({ id: v.company_id, name: v.companies?.name ?? "—" })),
      }));
    },
  });

  const colaboradores = useMemo(
    () => (users ?? []).filter((u) => u.tipo_usuario !== "cliente"),
    [users],
  );
  const clientes = useMemo(
    () => (users ?? []).filter((u) => u.tipo_usuario === "cliente"),
    [users],
  );

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Excluir o usuário "${name}"? Esta ação não pode ser desfeita.`)) return;
    setDeleting(id);
    try {
      await deleteUserAccount({ data: { user_id: id } });
      toast.success("Usuário excluído");
      qc.invalidateQueries({ queryKey: ["tenant-users"] });
    } catch (e: any) { toast.error(e.message); }
    finally { setDeleting(null); }
  };

  const refetch = () => qc.invalidateQueries({ queryKey: ["tenant-users"] });

  return (
    <PortalShell variant="admin" title="Usuários">
      <Tabs defaultValue="colaboradores" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TabsList className="h-auto flex-wrap">
            <TabsTrigger value="colaboradores">
              Colaboradores <Badge variant="secondary" className="ml-2">{colaboradores.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="clientes">
              Clientes <Badge variant="secondary" className="ml-2">{clientes.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="permissoes"><ShieldCheck className="mr-2 size-4" />Permissões</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="colaboradores" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              Equipe do escritório — acesso a todas as empresas do tenant.
            </p>
            <div className="flex gap-2">
              <VincularExistente />
              <Button size="sm" onClick={() => setCreating("admin_escritorio")}>
                <Plus className="h-4 w-4 mr-1" />Novo colaborador
              </Button>
            </div>
          </div>
          <UserTable
            rows={colaboradores}
            selfId={userId}
            showEmpresas={false}
            deleting={deleting}
            onEdit={setEditing}
            onDelete={handleDelete}
          />
          <VinculadosOutros />
        </TabsContent>

        <TabsContent value="clientes" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              Clientes finais — veem somente as empresas vinculadas, em modo leitura.
            </p>
            <Button size="sm" onClick={() => setCreating("cliente")}>
              <Plus className="h-4 w-4 mr-1" />Novo cliente
            </Button>
          </div>
          <UserTable
            rows={clientes}
            selfId={userId}
            showEmpresas
            deleting={deleting}
            onEdit={setEditing}
            onPermissoes={setPermissoesDe}
            onDelete={handleDelete}
          />
        </TabsContent>
        <TabsContent value="permissoes"><PermissoesGrade /></TabsContent>
      </Tabs>

      <PermissoesDialog user={permissoesDe} onClose={() => setPermissoesDe(null)} />
      <UsuarioDialog
        open={!!creating || !!editing}
        user={editing}
        tipoInicial={creating ?? "cliente"}
        companies={(companies ?? []) as any}
        onClose={() => { setCreating(null); setEditing(null); }}
        onSaved={() => { setCreating(null); setEditing(null); refetch(); }}
      />
    </PortalShell>
  );
}

function UserTable({
  rows, selfId, showEmpresas, deleting, onEdit, onDelete, onPermissoes,
}: {
  onPermissoes?: (u: UsuarioRow) => void;
  rows: UsuarioRow[];
  selfId: string | null;
  showEmpresas: boolean;
  deleting: string | null;
  onEdit: (u: UsuarioRow) => void;
  onDelete: (id: string, name: string) => void;
}) {
  return (
    <Card className="overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-muted/30">
          <tr>
            <Th>Nome</Th>
            <Th>E-mail</Th>
            <Th>Telefone</Th>
            {showEmpresas && <Th>Empresas vinculadas</Th>}
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((u) => (
            <tr key={u.id} className="border-t align-top">
              <td className="px-4 py-3 font-medium">{u.full_name ?? "—"}</td>
              <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
              <td className="px-4 py-3 text-muted-foreground">{u.telefone || "—"}</td>
              {showEmpresas && (
                <td className="px-4 py-3">
                  {u.empresas.length === 0 ? (
                    <span className="text-xs text-destructive">Sem empresa vinculada</span>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {u.empresas.map((e) => (
                        <Badge key={e.id} variant="outline" className="text-xs font-normal">
                          <Building2 className="h-3 w-3 mr-1" />{e.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                </td>
              )}
              <td className="px-4 py-3 text-right whitespace-nowrap">
                {onPermissoes && (
                  <Button variant="ghost" size="icon" className="h-8 w-8" title="Permissões" aria-label="Permissões" onClick={() => onPermissoes(u)}>
                    <ShieldCheck className="h-4 w-4" />
                  </Button>
                )}
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(u)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                {u.id !== selfId && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    disabled={deleting === u.id}
                    onClick={() => onDelete(u.id, u.full_name ?? u.email ?? "")}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={showEmpresas ? 5 : 4} className="px-4 py-10 text-center text-muted-foreground">
                Nenhum usuário nesta seção.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </Card>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
      {children}
    </th>
  );
}

function UsuarioDialog({
  open, user, tipoInicial, companies, onClose, onSaved,
}: {
  open: boolean;
  user: UsuarioRow | null;
  tipoInicial: Tipo;
  companies: { id: string; name: string }[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [tipo, setTipo] = useState<Tipo>(tipoInicial);
  const [form, setForm] = useState({ full_name: "", email: "", telefone: "", password: "" });
  const [vinculos, setVinculos] = useState<string[]>([]);
  const [busca, setBusca] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (user) {
      setTipo((user.tipo_usuario as Tipo) ?? "cliente");
      setForm({
        full_name: user.full_name ?? "",
        email: user.email ?? "",
        telefone: user.telefone ?? "",
        password: "",
      });
      setVinculos(user.empresas.map((e) => e.id));
    } else {
      setTipo(tipoInicial);
      setForm({ full_name: "", email: "", telefone: "", password: "" });
      setVinculos([]);
    }
    setBusca("");
  }, [open, user, tipoInicial]);

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return q ? companies.filter((c) => c.name.toLowerCase().includes(q)) : companies;
  }, [companies, busca]);

  const toggle = (id: string) =>
    setVinculos((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        full_name: form.full_name,
        telefone: form.telefone || null,
        tipo_usuario: tipo,
        company_ids: tipo === "cliente" ? vinculos : [],
      };
      if (user) {
        await updateUsuario({ data: { ...payload, user_id: user.id } });
        toast.success("Usuário atualizado");
      } else {
        await createUsuario({ data: { ...payload, email: form.email, password: form.password } });
        toast.success("Usuário criado");
      }
      onSaved();
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{user ? "Editar usuário" : "Novo usuário"}</DialogTitle>
          <DialogDescription>
            Defina o tipo de acesso e, para clientes, as empresas que ele poderá visualizar.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <Label>Tipo de usuário</Label>
            <Select value={tipo} onValueChange={(v) => setTipo(v as Tipo)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="admin_escritorio">Colaborador (admin do escritório)</SelectItem>
                <SelectItem value="cliente">Cliente (acesso ao BI)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">
              {tipo === "cliente"
                ? "Acesso somente leitura, restrito às empresas vinculadas."
                : "Acesso a todas as empresas do escritório."}
            </p>
          </div>

          <div>
            <Label>Nome</Label>
            <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>E-mail</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                disabled={!!user}
              />
            </div>
            <div>
              <Label>Telefone</Label>
              <Input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} placeholder="(11) 90000-0000" />
            </div>
          </div>
          {!user && (
            <div>
              <Label>Senha de acesso</Label>
              <Input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={8}
              />
            </div>
          )}

          {tipo === "cliente" && (
            <div className="rounded-md border p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label>Empresas vinculadas</Label>
                <Badge variant="secondary">{vinculos.length} selecionada(s)</Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Este cliente só verá as empresas marcadas. Sem vínculo, não vê nenhuma empresa.
              </p>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input className="pl-7 h-8" placeholder="Buscar empresa…" value={busca} onChange={(e) => setBusca(e.target.value)} />
              </div>
              <div className="max-h-52 overflow-y-auto space-y-1">
                {filtradas.map((c) => (
                  <label key={c.id} className="flex items-center gap-2 rounded px-2 py-1.5 hover:bg-accent cursor-pointer text-sm">
                    <Checkbox checked={vinculos.includes(c.id)} onCheckedChange={() => toggle(c.id)} />
                    {c.name}
                  </label>
                ))}
                {filtradas.length === 0 && (
                  <p className="text-xs text-muted-foreground px-2 py-3">Nenhuma empresa encontrada.</p>
                )}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={loading}>{loading ? "Salvando…" : "Salvar"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Vincula ao escritório atual um colaborador que já tem login em outro escritório. */
function VincularExistente() {
  const { tenant } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [salvando, setSalvando] = useState(false);
  const salvar = async () => {
    if (!tenant) return;
    setSalvando(true);
    const { error } = await supabase.rpc("vincular_colaborador_tenant", { _email: email, _tenant_id: tenant.id });
    setSalvando(false);
    if (error) return toast.error(error.message);
    toast.success("Colaborador vinculado. Ele escolhe o escritório ao entrar.");
    setOpen(false);
    setEmail("");
    qc.invalidateQueries({ queryKey: ["tenant-vinculos-outros"] });
  };
  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>Vincular existente</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Vincular colaborador de outro escritório</DialogTitle>
            <DialogDescription>
              Use o e-mail de login que a pessoa já tem. Ela continua com a mesma senha e passa a escolher o escritório ao entrar.
            </DialogDescription>
          </DialogHeader>
          <Label>E-mail</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@escritorio.com.br" />
          <DialogFooter>
            <Button onClick={salvar} disabled={salvando || !email.includes("@")}>Vincular</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Colaboradores vinculados que estão com outro escritório ativo no momento. */
function VinculadosOutros() {
  const { tenant } = useAuth();
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["tenant-vinculos-outros", tenant?.id],
    enabled: !!tenant,
    queryFn: async () => {
      const { data } = await supabase.rpc("listar_vinculos_tenant", { _tenant_id: tenant!.id });
      return (data ?? []).filter((v) => !v.ativo_aqui);
    },
  });
  if (!data?.length) return null;
  const remover = async (uid: string) => {
    const { error } = await supabase.rpc("desvincular_colaborador_tenant", { _user_id: uid, _tenant_id: tenant!.id });
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["tenant-vinculos-outros"] });
  };
  return (
    <Card className="p-3">
      <p className="text-sm font-medium mb-2">Também têm acesso (no momento usando outro escritório)</p>
      {data.map((v: any) => (
        <div key={v.user_id} className="flex items-center justify-between text-sm py-1">
          <span>{v.full_name ?? v.email} <span className="text-muted-foreground">{v.email}</span></span>
          <Button size="sm" variant="ghost" onClick={() => remover(v.user_id)}><Trash2 className="h-4 w-4" /></Button>
        </div>
      ))}
    </Card>
  );
}

function PermissoesDialog({ user, onClose }: { user: UsuarioRow | null; onClose: () => void }) {
  const { tenant } = useAuth();
  const qc = useQueryClient();
  const [mapa, setMapa] = useState<MapaPermissoes>({});
  const [salvando, setSalvando] = useState(false);
  const tenantId = tenant?.id;

  const { data, isPending, error: erroPermissoes } = useQuery({
    queryKey: ["usuario-permissoes", user?.id, tenantId],
    enabled: !!user && !!tenantId,
    queryFn: async (): Promise<MapaPermissoes> => {
      if (!user || !tenantId) throw new Error("Selecione o cliente e o escritório.");
      const [individual, atribuicao, funcoes] = await Promise.all([supabase
        .from("usuario_permissoes")
        .select("permissao, habilitado")
        .eq("user_id", user.id)
        .eq("tenant_id", tenantId),
        supabase.from("usuario_funcoes").select("funcao_id").eq("tenant_id", tenantId).eq("user_id", user.id).maybeSingle(),
        supabase.from("funcoes_acesso").select("*").eq("tenant_id", tenantId).order("nome").limit(500),
      ]);
      for (const r of [individual, atribuicao, funcoes]) if (r.error) throw new Error(r.error.message);
      const mapaIndividual = Object.fromEntries((individual.data ?? []).map((r) => [r.permissao, r.habilitado]));
      const lista = (funcoes.data ?? []).map((f): FuncaoAcesso => ({ ...f, permissoes: f.permissoes as MapaPermissoes }));
      return Object.fromEntries(BLOCOS_PERMISSAO.flatMap((b) => b.itens).map((i) => [i.key, resolverPermissao(lista, atribuicao.data?.funcao_id ?? null, mapaIndividual, i.key).habilitado]));
    },
  });
  useEffect(() => { setMapa(data ?? {}); }, [data]);

  const alternar = (key: PermissaoKey, v: boolean) => setMapa((m) => ({ ...m, [key]: v }));
  const bloco = (keys: PermissaoKey[], v: boolean) =>
    setMapa((m) => ({ ...m, ...Object.fromEntries(keys.map((k) => [k, v])) }));

  const salvar = async () => {
    if (!user || !tenantId) return;
    setSalvando(true);
    try {
      const linhas = BLOCOS_PERMISSAO.flatMap((b) => b.itens).map((i) => ({
        tenant_id: tenantId, user_id: user.id, permissao: i.key,
        habilitado: permitido(mapa, i.key), updated_at: new Date().toISOString(),
      }));
      const { error } = await supabase
        .from("usuario_permissoes")
        .upsert(linhas, { onConflict: "tenant_id,user_id,permissao" });
      if (error) throw error;
      toast.success("Permissões salvas");
      qc.invalidateQueries({ queryKey: ["usuario-permissoes"] });
      qc.invalidateQueries({ queryKey: ["grade-permissoes"] });
      qc.invalidateQueries({ queryKey: ["minhas-permissoes"] });
      onClose();
    } catch (e: any) { toast.error(e.message || "Não foi possível salvar as permissões"); }
    finally { setSalvando(false); }
  };

  return (
    <Dialog open={!!user} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Permissões — {user?.full_name ?? user?.email}</DialogTitle>
          <DialogDescription>
            O cliente sempre vê apenas as empresas vinculadas, em modo leitura. Ao salvar aqui, as escolhas passam a ser individuais, acima da função.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {isPending && <p role="status">Carregando permissões…</p>}
          {erroPermissoes && <p role="alert" className="text-destructive">Não foi possível carregar as permissões: {erroPermissoes.message}</p>}
          {BLOCOS_PERMISSAO.map((b) => {
            const keys = b.itens.map((i) => i.key);
            const todos = keys.every((k) => permitido(mapa, k));
            return (
              <div key={b.titulo} className="rounded-md border">
                <div className="flex items-center justify-between gap-2 bg-muted/30 px-3 py-2">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{b.titulo}</div>
                    <div className="text-xs text-muted-foreground">{b.descricao}</div>
                  </div>
                  <Button type="button" variant="ghost" size="sm" onClick={() => bloco(keys, !todos)}>
                    {todos ? "Desabilitar bloco" : "Habilitar bloco"}
                  </Button>
                </div>
                <table className="w-full text-sm">
                  <tbody>
                    {b.itens.map((i) => {
                      const on = permitido(mapa, i.key);
                      return (
                        <tr key={i.key} className="border-t">
                          <td className="px-3 py-2">{i.label}</td>
                          <td className="px-3 py-2 text-right text-xs text-muted-foreground w-32">
                            {on ? "Habilitado" : "Não habilitado"}
                          </td>
                          <td className="px-3 py-2 w-14 text-right">
                            <Switch checked={on} onCheckedChange={(v) => alternar(i.key, v)} aria-label={i.label} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={salvar} disabled={salvando || isPending || !!erroPermissoes || !tenantId}>{salvando ? "Salvando..." : "Salvar permissões"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
