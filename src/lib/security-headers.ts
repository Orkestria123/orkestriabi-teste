const projectId = "199593f4-42c7-4ebd-988b-312c02f8120f";

export function isEditorPreview(url: URL): boolean {
  const host = url.hostname.toLowerCase();
  return host === "localhost" || host === "127.0.0.1" ||
    new RegExp(`^id-preview(?:-[a-z0-9]+)?--${projectId}\\.lovable\\.app$`).test(host) ||
    host === `project--${projectId}-dev.lovable.app`;
}

export function createSecurityHeaders(requestUrl: string, nonce: string, scriptHashes: readonly string[] = []): Headers {
  const url = new URL(requestUrl);
  const preview = isEditorPreview(url);
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  const policy = [
    "default-src 'self'",
    // Hashes cover Start's generated bootstrap scripts when the renderer omits nonces.
    `script-src 'self' ${local ? "'unsafe-inline' 'unsafe-eval'" : [`'nonce-${nonce}'`, ...scriptHashes].join(" ")}`,
    // Radix, Recharts and the existing UI require style attributes.
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    `connect-src 'self' https://uaebzngcblnxxbkygxft.supabase.co wss://uaebzngcblnxxbkygxft.supabase.co${preview ? " https://lovable.dev https://*.lovable.dev" : ""}${local ? " ws://localhost:8080 ws://127.0.0.1:8080" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-src 'self' blob:",
    `frame-ancestors 'self'${preview ? " https://lovable.dev https://*.lovable.dev" : ""}`,
    "worker-src 'self' blob:",
    ...(url.protocol === "https:" ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
  const headers = new Headers({
    "Content-Security-Policy": policy,
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  });
  // SAMEORIGIN would block the trusted editor iframe in legacy browsers.
  if (!preview) headers.set("X-Frame-Options", "SAMEORIGIN");
  return headers;
}

export async function secureResponse(response: Response, requestUrl: string, nonce: string): Promise<Response> {
  const headers = new Headers(response.headers);
  let body: BodyInit | null = response.body;
  const scriptHashes: string[] = [];
  if (headers.get("content-type")?.includes("text/html")) {
    const html = await response.text();
    body = html;
    for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
      const attributes = match[1] ?? "";
      const script = match[2] ?? "";
      if (!script || /\bsrc\s*=/i.test(attributes)) continue;
      // HTML parsing replaces NUL and normalizes line endings before CSP checks.
      const parsedScript = script.replace(/\r\n?/g, "\n").replace(/\u0000/g, "\uFFFD");
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(parsedScript));
      const hash = btoa(String.fromCharCode(...new Uint8Array(digest)));
      scriptHashes.push(`'sha256-${hash}'`);
    }
    // Each HTML response has its own policy; shared caches must not reuse it.
    headers.set("Cache-Control", "no-store");
    headers.delete("Content-Length");
  }
  createSecurityHeaders(requestUrl, nonce, scriptHashes).forEach((value, key) => headers.set(key, value));
  return new Response(body, { status: response.status, statusText: response.statusText, headers });
}