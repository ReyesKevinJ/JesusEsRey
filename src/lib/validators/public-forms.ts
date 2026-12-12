import { z } from "zod";

export const prayerRequestSchema = z.object({
  name: z.string().max(120).optional().or(z.literal("")),
  contact: z.string().max(200).optional().or(z.literal("")),
  request: z.string().min(5, "Escribí tu pedido de oración.").max(5000),
  privacy: z.literal(true, { message: "Debés aceptar la confirmación de privacidad." }),
});

export type PrayerRequestInput = z.infer<typeof prayerRequestSchema>;

export const connectSchema = z.object({
  name: z.string().min(2, "Ingresá tu nombre.").max(120),
  contact: z.string().min(3, "Ingresá un WhatsApp o email.").max(200),
  message: z.string().max(1000).optional().or(z.literal("")),
  consent: z.literal(true, { message: "Debés aceptar el consentimiento de contacto." }),
});

export type ConnectInput = z.infer<typeof connectSchema>;
