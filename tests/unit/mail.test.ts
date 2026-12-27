import { afterEach, expect, it, vi } from "vitest";
import { sendPasswordEmail } from "../../src/server/mail";

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it("envía el enlace por Resend y no lo registra si falla", async () => {
  vi.stubEnv("EMAIL_API_KEY", "clave-sintetica");
  const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 403 }));
  vi.stubGlobal("fetch", fetch);
  const log = vi.spyOn(console, "log");
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  await sendPasswordEmail("cliente@example.test", "http://localhost:3000/crear-clave?token=secreto");
  const [url, request] = fetch.mock.calls[0];
  expect(url).toBe("https://api.resend.com/emails");
  expect(JSON.parse(request.body)).toMatchObject({ to: "cliente@example.test", from: "onboarding@resend.dev" });
  expect(JSON.parse(request.body).text).toContain("token=secreto");
  expect(log).not.toHaveBeenCalled();
  expect(error.mock.calls.flat().join()).not.toContain("secreto");
});
