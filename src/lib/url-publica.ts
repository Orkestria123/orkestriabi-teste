const HOSTS_BLOQUEADOS = new Set(["localhost", "metadata", "metadata.google.internal"]);
const SUFIXOS_BLOQUEADOS = [".local", ".internal", ".lan", ".home", ".localhost"];

export function normalizarUrlPublica(valor: string): string | null {
  const texto = valor.trim();
  if (!texto) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(texto) ? texto : `https://${texto}`);
    const host = url.hostname.toLowerCase();
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (url.username || url.password || !/^[\w-]+(\.[\w-]+)+$/.test(host)) return null;
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return null;
    if (HOSTS_BLOQUEADOS.has(host) || SUFIXOS_BLOQUEADOS.some((s) => host.endsWith(s))) return null;
    if (url.port && url.port !== "80" && url.port !== "443") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function enderecoIpPrivado(ip: string): boolean {
  const v = ip.toLowerCase().split("%")[0] ?? "";
  if (v.includes(":")) {
    return v === "::" || v === "::1" || v.startsWith("fe8") || v.startsWith("fe9") ||
      v.startsWith("fea") || v.startsWith("feb") || v.startsWith("fc") || v.startsWith("fd") ||
      v.startsWith("::ffff:127.") || v.startsWith("::ffff:10.") || v.startsWith("::ffff:192.168.") ||
      v.startsWith("::ffff:169.254.");
  }
  const partes = v.split(".").map(Number);
  if (partes.length !== 4 || partes.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a = 0, b = 0] = partes;
  return a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
    (a === 192 && b === 0) || (a === 198 && (b === 18 || b === 19));
}

async function dnsPublico(hostname: string): Promise<boolean> {
  try {
    const resposta = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(hostname)}&type=A`, {
      headers: { Accept: "application/dns-json" },
      redirect: "manual",
      signal: AbortSignal.timeout(5000),
    });
    if (!resposta.ok) return false;
    const json = await resposta.json() as { Answer?: Array<{ type: number; data: string }> };
    const respostas = (json.Answer ?? []).filter((a) => a.type === 1 || a.type === 28);
    return respostas.length > 0 && respostas.every((a) => !enderecoIpPrivado(a.data));
  } catch {
    return false;
  }
}

/** Falha fechada: todo destino, inclusive imagens descobertas no HTML, é revalidado. */
export async function validarUrlPublica(url: string): Promise<boolean> {
  const normalizada = normalizarUrlPublica(url);
  if (!normalizada) return false;
  return dnsPublico(new URL(normalizada).hostname);
}
