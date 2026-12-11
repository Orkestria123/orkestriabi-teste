import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { BLOCOS_PERMISSAO, type MapaPermissoes, type PermissaoKey } from "@/lib/permissoes";
import { descendentes, resolverPermissao, type FuncaoAcesso } from "@/lib/permissoes-funcoes";

interface ClienteGrade { id: string; nome: string; funcaoId: string | null; permissoes: MapaPermissoes }

export function PermissoesGrade() {
  const { tenant } = useAuth();
  const qc = useQueryClient();
  const [busca, setBusca] = useState("");
  const [editando, setEditando] = useState<FuncaoAcesso | "nova" | null>(null);
  const [salvando, setSalvando] = useState(false);
  const tenantId = tenant?.id;
  const consulta = useQuery({
    queryKey: ["grade-permissoes", tenantId], enabled: !!tenantId,
    queryFn: async () => {
      if (!tenantId) throw new Error("Selecione um escritório.");
      const [f, u, a, p] = await Promise.all([
        supabase.from("funcoes_acesso").select("*").eq("tenant_id", tenantId).order("nome").limit(500),
        supabase.from("tenant_usuarios").select("user_id, profiles(full_name,email)").eq("tenant_id", tenantId).eq("role", "client").order("user_id").limit(500),
        supabase.from("usuario_funcoes").select("user_id,funcao_id").eq("tenant_id", tenantId).order("user_id").limit(500),
        supabase.from("usuario_permissoes").select("user_id,permissao,habilitado").eq("tenant_id", tenantId).order("user_id").order("permissao").range(0, 999),
      ]);
      for (const r of [f, u, a, p]) if (r.error) throw new Error(r.error.message);
      // The Data API may cap range requests; page every individual permission.
      const todas = [...(p.data ?? [])];
      for (let inicio = todas.length; inicio > 0 && inicio % 1000 === 0; inicio += 1000) {
        const pagina = await supabase.from("usuario_permissoes").select("user_id,permissao,habilitado").eq("tenant_id", tenantId).order("user_id").order("permissao").range(inicio, inicio + 999);
        if (pagina.error) throw new Error(pagina.error.message);
        todas.push(...(pagina.data ?? []));
        if ((pagina.data?.length ?? 0) < 1000) break;
      }
      const funcoes = (f.data ?? []).map((r): FuncaoAcesso => ({ ...r, permissoes: r.permissoes as MapaPermissoes }));
      const clientes = (u.data ?? []).map((r): ClienteGrade => ({
        id: r.user_id, nome: r.profiles?.full_name ?? r.profiles?.email ?? "Cliente",
        funcaoId: a.data?.find((v) => v.user_id === r.user_id)?.funcao_id ?? null,
        permissoes: Object.fromEntries(todas.filter((v) => v.user_id === r.user_id).map((v) => [v.permissao, v.habilitado])),
      })).sort((a, b) => a.nome.localeCompare(b.nome));
      return { funcoes, clientes };
    },
  });
  const funcoes = consulta.data?.funcoes ?? [];
  const clientes = (consulta.data?.clientes ?? []).filter((c) => c.nome.toLowerCase().includes(busca.toLowerCase()));
  const atualizar = async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["grade-permissoes"] }),
      qc.invalidateQueries({ queryKey: ["usuario-permissoes"] }),
      qc.invalidateQueries({ queryKey: ["minhas-permissoes"] }),
    ]);
  };
  const executar = async (acao: () => PromiseLike<{ error: { message: string } | null }>) => {
    setSalvando(true);
    try {
      const r = await acao(); if (r.error) throw new Error(r.error.message);
      await atualizar(); toast.success("Permissões atualizadas");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Não foi possível salvar"); }
    finally { setSalvando(false); }
  };
  const atribuir = (cliente: ClienteGrade, id: string) => {
    if (!tenantId) return;
    void executar(() => id === "nenhuma"
      ? supabase.from("usuario_funcoes").delete().eq("tenant_id", tenantId).eq("user_id", cliente.id)
      : supabase.from("usuario_funcoes").upsert({ tenant_id: tenantId, user_id: cliente.id, funcao_id: id }, { onConflict: "tenant_id,user_id" }));
  };
  const mudarIndividual = (cliente: ClienteGrade, key: PermissaoKey, valor: string) => {
    if (!tenantId) return;
    void executar(() => valor === "herdar"
      ? supabase.from("usuario_permissoes").delete().eq("tenant_id", tenantId).eq("user_id", cliente.id).eq("permissao", key)
      : supabase.from("usuario_permissoes").upsert({ tenant_id: tenantId, user_id: cliente.id, permissao: key, habilitado: valor === "sim", updated_at: new Date().toISOString() }, { onConflict: "tenant_id,user_id,permissao" }));
  };
  const mudarFuncao = (funcao: FuncaoAcesso, key: PermissaoKey, valor: string) => {
    const permissoes = { ...funcao.permissoes };
    if (valor === "herdar") delete permissoes[key]; else permissoes[key] = valor === "sim";
    if (!tenantId) return;
    void executar(() => supabase.from("funcoes_acesso").update({ permissoes }).eq("tenant_id", tenantId).eq("id", funcao.id));
  };
  if (!tenantId) return <p className="py-8 text-muted-foreground">Selecione um escritório para gerenciar as permissões.</p>;
  if (consulta.isPending) return <p role="status" className="py-8 text-muted-foreground">Carregando permissões…</p>;
  if (consulta.error) return <div role="alert" className="space-y-3 py-4"><p className="text-destructive">Não foi possível carregar a grade: {consulta.error.message}</p><Button variant="outline" onClick={() => void consulta.refetch()}><RefreshCw className="mr-2 size-4" />Tentar novamente</Button></div>;
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-2 border-b pb-3 text-sm">
      <ShieldCheck className="size-4 text-primary" /><span>Master: administração geral</span><span className="text-muted-foreground">→</span><span>Gestor: próprio escritório</span><span className="text-muted-foreground">→</span><span>Cliente: leitura das empresas vinculadas</span>
    </div>
    <Tabs defaultValue="clientes">
      <TabsList><TabsTrigger value="clientes">Grade dos clientes</TabsTrigger><TabsTrigger value="funcoes">Funções e hierarquia</TabsTrigger></TabsList>
      <TabsContent value="clientes" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3"><Input aria-label="Buscar cliente na grade" placeholder="Buscar cliente…" className="max-w-sm" value={busca} onChange={(e) => setBusca(e.target.value)} /><span className="text-xs text-muted-foreground">Individual → função → função superior → padrão</span></div>
        <div className="max-w-full overflow-x-auto border rounded-md">
          <table className="w-full text-sm"><thead className="bg-muted/30"><tr><th className="min-w-52 p-3 text-left">Atividade / finalidade</th>{clientes.map((c) => <th key={c.id} className="min-w-56 max-w-64 p-3 text-left align-top"><div className="mb-2 break-words font-medium">{c.nome}</div><Select value={c.funcaoId ?? "nenhuma"} disabled={salvando} onValueChange={(id) => atribuir(c, id)}><SelectTrigger aria-label={`Função de ${c.nome}`}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="nenhuma">Sem função</SelectItem>{funcoes.map((f) => <SelectItem key={f.id} value={f.id}>{f.nome}</SelectItem>)}</SelectContent></Select></th>)}</tr></thead><tbody>
            {BLOCOS_PERMISSAO.map((b) => <BlocoGrade key={b.titulo} titulo={b.titulo} colunas={clientes.length + 1}>{b.itens.map((i) => <tr key={i.key} className="border-t"><td className="p-3">{i.label}</td>{clientes.map((c) => { const efetiva = resolverPermissao(funcoes, c.funcaoId, c.permissoes, i.key); return <td key={c.id} className="p-2"><CelulaPermissao label={`${i.label} — ${c.nome}`} valor={c.permissoes[i.key]} efetiva={efetiva} disabled={salvando} onChange={(v) => mudarIndividual(c, i.key, v)} /></td>; })}</tr>)}</BlocoGrade>)}
          </tbody></table>
          {clientes.length === 0 && <p className="p-6 text-muted-foreground">Nenhum cliente encontrado neste escritório.</p>}
        </div>
      </TabsContent>
      <TabsContent value="funcoes" className="space-y-3">
        <div className="flex justify-end"><Button onClick={() => setEditando("nova")}><Plus className="mr-2 size-4" />Criar função</Button></div>
        <div className="max-w-full overflow-x-auto border rounded-md"><table className="w-full text-sm"><thead className="bg-muted/30"><tr><th className="min-w-52 p-3 text-left">Atividade / finalidade</th>{funcoes.map((f) => <th key={f.id} className="min-w-56 p-3 text-left"><div className="flex items-center justify-between gap-2"><span>{f.nome}</span><div className="flex"><Button size="icon" variant="ghost" aria-label={`Editar ${f.nome}`} title={`Editar ${f.nome}`} onClick={() => setEditando(f)}><Pencil className="size-4" /></Button><Button size="icon" variant="ghost" disabled={salvando} aria-label={`Excluir ${f.nome}`} title={`Excluir ${f.nome}`} onClick={() => { if (!confirm(`Excluir a função ${f.nome}? Remova antes os vínculos e as funções subordinadas.`)) return; void executar(() => supabase.from("funcoes_acesso").delete().eq("id", f.id).eq("tenant_id", tenantId)); }}><Trash2 className="size-4" /></Button></div></div><p className="text-xs font-normal text-muted-foreground">Superior: {funcoes.find((p) => p.id === f.parent_id)?.nome ?? "Sem superior"}</p></th>)}</tr></thead><tbody>
          {BLOCOS_PERMISSAO.map((b) => <BlocoGrade key={b.titulo} titulo={b.titulo} colunas={funcoes.length + 1}>{b.itens.map((i) => <tr key={i.key} className="border-t"><td className="p-3">{i.label}</td>{funcoes.map((f) => <td key={f.id} className="p-2"><CelulaPermissao label={`${i.label} — ${f.nome}`} valor={f.permissoes[i.key]} efetiva={resolverPermissao(funcoes, f.id, {}, i.key)} disabled={salvando} onChange={(v) => mudarFuncao(f, i.key, v)} /></td>)}</tr>)}</BlocoGrade>)}
        </tbody></table>{funcoes.length === 0 && <p className="p-6 text-muted-foreground">Nenhuma função cadastrada.</p>}</div>
      </TabsContent>
    </Tabs>
    {editando && <FuncaoDialog funcao={editando === "nova" ? null : editando} funcoes={funcoes} tenantId={tenantId} onClose={() => setEditando(null)} onSaved={atualizar} />}
  </div>;
}

function BlocoGrade({ titulo, colunas, children }: { titulo: string; colunas: number; children: React.ReactNode }) {
  return <><tr className="border-t bg-muted/30"><th colSpan={colunas} className="px-3 py-2 text-left font-medium">{titulo}</th></tr>{children}</>;
}
function CelulaPermissao({ label, valor, efetiva, disabled, onChange }: { label: string; valor: boolean | undefined; efetiva: { habilitado: boolean; origem: string }; disabled: boolean; onChange: (v: string) => void }) {
  return <div className="space-y-1"><Select value={valor === undefined ? "herdar" : valor ? "sim" : "nao"} disabled={disabled} onValueChange={onChange}><SelectTrigger aria-label={label}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="herdar">Herdar</SelectItem><SelectItem value="sim">Habilitado</SelectItem><SelectItem value="nao">Não habilitado</SelectItem></SelectContent></Select><p className={`text-xs ${efetiva.habilitado ? "text-muted-foreground" : "text-destructive"}`}>{efetiva.habilitado ? "Habilitado" : "Não habilitado"} · {efetiva.origem}</p></div>;
}
function FuncaoDialog({ funcao, funcoes, tenantId, onClose, onSaved }: { funcao: FuncaoAcesso | null; funcoes: FuncaoAcesso[]; tenantId: string; onClose: () => void; onSaved: () => Promise<void> }) {
  const [nome, setNome] = useState(funcao?.nome ?? "");
  const [parent, setParent] = useState(funcao?.parent_id ?? "nenhuma");
  const [salvando, setSalvando] = useState(false);
  const bloqueadas = funcao ? descendentes(funcoes, funcao.id) : new Set<string>();
  const salvar = async () => {
    if (!nome.trim()) return;
    setSalvando(true);
    try {
      const valores = { tenant_id: tenantId, nome: nome.trim(), parent_id: parent === "nenhuma" ? null : parent };
      const r = funcao ? await supabase.from("funcoes_acesso").update(valores).eq("tenant_id", tenantId).eq("id", funcao.id) : await supabase.from("funcoes_acesso").insert(valores);
      if (r.error) throw new Error(r.error.message);
      await onSaved(); toast.success("Função salva"); onClose();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Não foi possível salvar a função"); }
    finally { setSalvando(false); }
  };
  return <Dialog open onOpenChange={(o) => { if (!o && !salvando) onClose(); }}><DialogContent><DialogHeader><DialogTitle>{funcao ? "Editar função" : "Criar função"}</DialogTitle></DialogHeader><div className="space-y-3"><div><Label htmlFor="nome-funcao">Nome da função</Label><Input id="nome-funcao" value={nome} maxLength={80} onChange={(e) => setNome(e.target.value)} /></div><div><Label>Função superior</Label><Select value={parent} onValueChange={setParent}><SelectTrigger aria-label="Função superior"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="nenhuma">Sem superior</SelectItem>{funcoes.filter((f) => !bloqueadas.has(f.id)).map((f) => <SelectItem key={f.id} value={f.id}>{f.nome}</SelectItem>)}</SelectContent></Select></div></div><DialogFooter><Button variant="outline" onClick={onClose} disabled={salvando}>Cancelar</Button><Button onClick={() => void salvar()} disabled={salvando || !nome.trim()}>{salvando ? "Salvando…" : "Salvar função"}</Button></DialogFooter></DialogContent></Dialog>;
}