import { describe, expect, it } from "vitest";
import { enderecoIpPrivado, normalizarUrlPublica } from "./url-publica";

describe("destinos permitidos para buscas externas", () => {
  it("aceita um endereço público comum sem credenciais", () => {
    expect(normalizarUrlPublica("exemplo.com.br/sobre")).toBe("https://exemplo.com.br/sobre");
  });

  it.each(["http://127.0.0.1", "http://169.254.169.254/latest", "https://localhost", "https://painel.internal", "https://user:senha@exemplo.com", "https://exemplo.com:8443"])(
    "recusa destino inseguro: %s",
    (url) => expect(normalizarUrlPublica(url)).toBeNull(),
  );

  it.each(["127.0.0.1", "10.0.0.8", "172.16.0.1", "192.168.1.10", "169.254.169.254", "100.64.0.1", "::1", "fd00::1", "fe80::1"])(
    "identifica IP interno ou reservado: %s",
    (ip) => expect(enderecoIpPrivado(ip)).toBe(true),
  );

  it.each(["8.8.8.8", "1.1.1.1", "2001:4860:4860::8888"])(
    "não bloqueia IP público: %s",
    (ip) => expect(enderecoIpPrivado(ip)).toBe(false),
  );
});
