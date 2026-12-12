import { buildPageMetadata, PlaceholderPage } from "@/components/public/page-shell";
import { PrayerRequestForm } from "@/components/forms/prayer-request-form";

export const metadata = buildPageMetadata(
  "Pedido de oración",
  "Envíanos tu pedido de oración. Tu mensaje será tratado con cuidado y confidencialidad."
);

export default function PrayerRequestPage() {
  return (
    <PlaceholderPage
      eyebrow="Oración"
      title="Podemos orar por vos"
      description="Dejanos tu pedido de oración. Tu mensaje se recibe de forma privada y solo será visto por el Pastor y las personas autorizadas por la iglesia."
    >
      <div className="max-w-2xl rounded-xl border border-border bg-surface p-6">
        <PrayerRequestForm />
      </div>
    </PlaceholderPage>
  );
}
