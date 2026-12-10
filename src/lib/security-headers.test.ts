import { describe, expect, it } from "vitest";
import { createSecurityHeaders, isEditorPreview, secureResponse } from "./security-headers";

describe("BI security headers", () => {
  it("blocks third-party framing on the published BI", () => {
    const headers = createSecurityHeaders("https://bi.orkestria.app.br/auth", "request123");
    expect(headers.get("X-Frame-Options")).toBe("SAMEORIGIN");
    expect(headers.get("Content-Security-Policy")).toContain("frame-ancestors 'self';");
    expect(headers.get("Content-Security-Policy")).not.toContain("lovable.dev");
  });
  it("requires authorized scripts without inline or eval exceptions in production", () => {
    const policy = createSecurityHeaders("https://orkestriabi-teste.lovable.app/auth", "unique123").get("Content-Security-Policy");
    expect(policy).toContain("script-src 'self' 'nonce-unique123';");
    expect(policy).not.toContain("unsafe-eval");
    expect(policy).toContain("object-src 'none'");
  });
  it("allows only trusted editor ancestors for this project's preview", () => {
    const headers = createSecurityHeaders("https://id-preview--199593f4-42c7-4ebd-988b-312c02f8120f.lovable.app/auth", "preview123");
    expect(headers.get("Content-Security-Policy")).toContain("frame-ancestors 'self' https://lovable.dev https://*.lovable.dev;");
    expect(headers.has("X-Frame-Options")).toBe(false);
    expect(isEditorPreview(new URL("https://id-preview--attacker.lovable.app"))).toBe(false);
  });
  it("disables unnecessary device permissions", () => {
    expect(createSecurityHeaders("https://bi.orkestria.app.br", "n").get("Permissions-Policy"))
      .toBe("camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  });
  it("protects errors while preserving status, cookies and body", async () => {
    const result = await secureResponse(new Response("error", { status: 500, headers: { "Set-Cookie": "test=value", "Content-Type": "text/html" } }), "https://bi.orkestria.app.br", "n");
    expect(result.status).toBe(500);
    expect(result.headers.get("Set-Cookie")).toBe("test=value");
    expect(result.headers.has("Content-Security-Policy")).toBe(true);
    expect(await result.text()).toBe("error");
  });
  it("authorizes exact generated bootstrap scripts rather than all inline code", async () => {
    const result = await secureResponse(new Response('<script>console.log("BI")</script>', { headers: { "Content-Type": "text/html" } }), "https://bi.orkestria.app.br", "n");
    const policy = result.headers.get("Content-Security-Policy");
    expect(policy).toContain("'sha256-");
    expect(policy?.split(";")[1]).not.toContain("unsafe-inline");
    expect(result.headers.get("Cache-Control")).toBe("no-store");
  });
  it("hashes bootstrap text exactly as the HTML parser sees it", async () => {
    const headerFor = async (script: string) => (await secureResponse(new Response(`<script>${script}</script>`, { headers: { "Content-Type": "text/html" } }), "https://bi.orkestria.app.br", "n")).headers.get("Content-Security-Policy");
    expect(await headerFor('var route="root\u0000";\r\n')).toBe(await headerFor('var route="root\uFFFD";\n'));
  });
});