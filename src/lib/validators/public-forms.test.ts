import { describe, expect, it } from "vitest";
import { connectSchema, prayerRequestSchema } from "@/lib/validators/public-forms";

describe("prayerRequestSchema", () => {
  it("acepta un pedido válido con consentimiento", () => {
    const result = prayerRequestSchema.safeParse({
      name: "",
      contact: "",
      request: "Necesito oración por mi familia.",
      privacy: true,
    });
    expect(result.success).toBe(true);
  });

  it("rechaza un pedido demasiado corto", () => {
    const result = prayerRequestSchema.safeParse({ request: "ay", privacy: true });
    expect(result.success).toBe(false);
  });

  it("exige la confirmación de privacidad", () => {
    const result = prayerRequestSchema.safeParse({
      request: "Oren por mi salud, por favor.",
      privacy: false,
    });
    expect(result.success).toBe(false);
  });
});

describe("connectSchema", () => {
  it("acepta nombre y contacto con consentimiento", () => {
    const result = connectSchema.safeParse({
      name: "Ana",
      contact: "ana@example.com",
      message: "Quiero conocer la iglesia.",
      consent: true,
    });
    expect(result.success).toBe(true);
  });

  it("rechaza contacto faltante", () => {
    const result = connectSchema.safeParse({ name: "Ana", contact: "", consent: true });
    expect(result.success).toBe(false);
  });

  it("exige consentimiento de contacto", () => {
    const result = connectSchema.safeParse({
      name: "Ana",
      contact: "3794000000",
      consent: false,
    });
    expect(result.success).toBe(false);
  });
});
