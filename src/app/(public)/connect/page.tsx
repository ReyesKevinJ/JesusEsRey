import { buildPageMetadata, PlaceholderPage } from "@/components/public/page-shell";
import { ConnectForm } from "@/components/forms/connect-form";

export const metadata = buildPageMetadata(
  "Quiero conocer la iglesia",
  "Dejanos tus datos para conocerte y acompañarte."
);

export default function ConnectPage() {
  return (
    <PlaceholderPage
      eyebrow="Bienvenido"
      title="Quiero conocer la iglesia"
      description="Si es tu primera vez o querés dar un paso más, dejanos tus datos básicos. Vamos a cuidarlos y usarlos solo para contactarte."
    >
      <div className="max-w-2xl rounded-xl border border-border bg-surface p-6">
        <ConnectForm />
      </div>
    </PlaceholderPage>
  );
}
