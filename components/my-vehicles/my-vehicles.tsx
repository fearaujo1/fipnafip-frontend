"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Car,
  EyeOff,
  FileClock,
  Lock,
  MapPin,
  Pause,
  Pencil,
  Play,
  Plus,
  Trash2,
} from "lucide-react";

import { clearStoredDecisions } from "@/components/matches/matches-data";
import { clearStoredConversations } from "@/components/messages/messages-data";
import { clearStoredNotifications } from "@/components/notifications/notifications-data";
import {
  getListingStatus,
  setListingPaused,
  statusLabels,
  type ListingStatus,
} from "@/components/my-vehicles/my-vehicles-data";
import {
  clearStoredOnboarding,
  formatCurrency,
  formatKm,
  getPublicListing,
  getStoredOnboarding,
  maskPlate,
  saveStoredOnboarding,
  type StoredOnboarding,
} from "@/components/onboarding/onboarding-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

function subscribeToClient() {
  return () => {};
}

export function MyVehicles() {
  // O localStorage só existe no navegador: evita diferença com o HTML estático.
  const isClient = useSyncExternalStore(
    subscribeToClient,
    () => true,
    () => false
  );

  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight lg:sr-only">Meus veículos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Gerencie os veículos que você anunciou para troca.
        </p>
      </header>

      {isClient ? (
        <MyVehiclesContent />
      ) : (
        <div className="h-96 animate-pulse rounded-xl bg-muted" aria-busy="true" />
      )}
    </div>
  );
}

function MyVehiclesContent() {
  const [stored, setStored] = useState<StoredOnboarding>(getStoredOnboarding);
  const status = getListingStatus(stored);

  function updatePaused(paused: boolean) {
    const next = setListingPaused(stored, paused);
    saveStoredOnboarding(next);
    setStored(next);
  }

  function deleteListing() {
    // Matches e conversas dependem do anúncio.
    clearStoredOnboarding();
    clearStoredDecisions();
    clearStoredConversations();
    clearStoredNotifications();
    setStored(getStoredOnboarding());
  }

  if (status === "sem_anuncio") return <EmptyState />;

  return (
    <>
      <VehicleCard
        stored={stored}
        status={status}
        onPause={() => updatePaused(true)}
        onResume={() => updatePaused(false)}
        onDelete={deleteListing}
      />
      <AddVehicleCard />
    </>
  );
}

function EmptyState() {
  return (
    <section className="flex flex-col items-center rounded-2xl border bg-card px-6 py-10 text-center">
      <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-light text-primary">
        <Car className="size-7" aria-hidden="true" />
      </span>
      <p className="text-base font-semibold">Você ainda não anunciou nenhum veículo</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        Cadastre seu veículo para encontrar trocas compatíveis com o que você tem e com o
        que você procura.
      </p>
      <Button className="mt-6" asChild>
        <Link href="/onboarding">
          Anunciar meu veículo
          <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </section>
  );
}

const statusNotices: Partial<Record<ListingStatus, { icon: typeof EyeOff; text: string }>> = {
  pausado: {
    icon: EyeOff,
    text: "Seu anúncio está pausado: ele não aparece para outras pessoas e você não recebe novos matches.",
  },
  rascunho: {
    icon: FileClock,
    text: "Seu anúncio ainda não foi publicado. Termine o cadastro para começar a receber oportunidades.",
  },
};

type VehicleCardProps = {
  stored: StoredOnboarding;
  status: Exclude<ListingStatus, "sem_anuncio">;
  onPause: () => void;
  onResume: () => void;
  onDelete: () => void;
};

function VehicleCard({ stored, status, onPause, onResume, onDelete }: VehicleCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // Dados públicos do anúncio; a placa aparece só mascarada.
  const listing = getPublicListing(stored.data);
  const { data } = stored;
  const details = [listing.ano, formatKm(listing.quilometragem)].filter(Boolean).join(" · ");
  const notice = statusNotices[status];

  const values = [
    { label: "Referência FIPE", value: formatCurrency(listing.valorFipe) },
    { label: "Valor pretendido", value: formatCurrency(listing.valorPretendido) },
    { label: "Aceita pagar até", value: formatCurrency(data.diferencaPagar) },
    { label: "Aceita receber até", value: formatCurrency(data.diferencaReceber) },
  ];

  return (
    <section aria-labelledby="veiculo-nome" className="overflow-hidden rounded-xl border bg-card">
      <div className="grid sm:grid-cols-[14rem_1fr]">
        <div className="flex aspect-[16/7] flex-col items-center justify-center gap-1 bg-muted text-muted-foreground sm:aspect-auto">
          <Car className="size-8" aria-hidden="true" />
          <span className="text-xs">As fotos ainda não ficam salvas</span>
        </div>

        <div className="grid gap-4 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="veiculo-nome" className="font-semibold break-words">
                {listing.nome || "Veículo sem nome"}
              </h2>
              {details && <p className="text-sm text-muted-foreground">{details}</p>}
            </div>
            <Badge
              variant={status === "publicado" ? "default" : "outline"}
              className="shrink-0"
            >
              {statusLabels[status]}
            </Badge>
          </div>

          <div className="grid gap-1.5 text-sm text-muted-foreground">
            {listing.local && (
              <p className="flex items-center gap-1.5">
                <MapPin className="size-4 shrink-0" aria-hidden="true" />
                {listing.local}
                {data.raio && ` · trocas até ${data.raio} km`}
              </p>
            )}
            {data.placa && (
              <p className="flex items-center gap-1.5">
                <Lock className="size-4 shrink-0" aria-hidden="true" />
                <span>
                  Placa {maskPlate(data.placa)}{" "}
                  <span className="text-xs">(nunca aparece no anúncio)</span>
                </span>
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 border-t p-4">
        {notice && (
          <p className="flex items-start gap-2 rounded-lg bg-primary-light p-3 text-sm text-primary-hover">
            <notice.icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {notice.text}
          </p>
        )}

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {values.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-sm font-semibold">{value || "—"}</dd>
            </div>
          ))}
        </dl>

        {data.veiculosDesejados.length > 0 && (
          <div>
            <h3 className="text-xs text-muted-foreground">Procura trocar por</h3>
            <ul className="mt-1.5 flex flex-wrap gap-1.5" aria-label="Veículos desejados">
              {data.veiculosDesejados.map((vehicle) => (
                <li key={vehicle.id}>
                  <Badge variant="secondary">
                    {[vehicle.marca, vehicle.modelo.trim() || "qualquer modelo"].join(" ")}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-t p-4">
        <Button variant={status === "rascunho" ? "default" : "outline"} asChild>
          <Link href="/onboarding">
            <Pencil aria-hidden="true" />
            {status === "rascunho" ? "Continuar cadastro" : "Editar"}
          </Link>
        </Button>
        {status === "publicado" && (
          <Button variant="outline" onClick={onPause}>
            <Pause aria-hidden="true" />
            Pausar anúncio
          </Button>
        )}
        {status === "pausado" && (
          <Button onClick={onResume}>
            <Play aria-hidden="true" />
            Reativar anúncio
          </Button>
        )}
        <Button
          variant="destructive"
          className="sm:ml-auto"
          onClick={() => setConfirmingDelete(true)}
        >
          <Trash2 aria-hidden="true" />
          Excluir
        </Button>
      </div>

      <Dialog open={confirmingDelete} onOpenChange={setConfirmingDelete}>
        <DialogContent>
          <DialogTitle>Excluir anúncio?</DialogTitle>
          <DialogDescription>
            Os dados de {listing.nome || "seu veículo"}, seus matches e suas mensagens serão
            apagados deste dispositivo. Essa ação não pode ser desfeita.
          </DialogDescription>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setConfirmingDelete(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setConfirmingDelete(false);
                onDelete();
              }}
            >
              Excluir anúncio
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function AddVehicleCard() {
  return (
    <section className="flex items-center gap-3 rounded-xl border border-dashed p-4 text-sm">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Plus className="size-5" aria-hidden="true" />
      </span>
      <div className="flex-1">
        <p className="font-medium">Anunciar outro veículo</p>
        <p className="text-muted-foreground">
          Em breve você poderá anunciar mais de um veículo ao mesmo tempo.
        </p>
      </div>
    </section>
  );
}
