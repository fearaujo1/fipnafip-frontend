"use client";

import { useState } from "react";
import Link from "next/link";
import { Car, Check, ClipboardCheck, Lock, Pencil } from "lucide-react";

import {
  conditions,
  formatCurrency,
  formatKm,
  fuels,
  getInvalidSteps,
  getLabel,
  getPublicListing,
  maskPlate,
  stepNames,
  transmissions,
  type OnboardingData,
} from "@/components/onboarding/onboarding-data";
import { SuccessAnimation } from "@/components/onboarding/success-animation";
import { Button } from "@/components/ui/button";
import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

type ReviewStepProps = {
  data: OnboardingData;
  photoCount: number;
  coverUrl?: string;
  published: boolean;
  onPublish: () => void;
  onEdit: (step: number) => void;
};

const EMPTY = "Não informado";

function formatRange(min: string, max: string) {
  if (min && max) return `${min} a ${max}`;
  if (min) return `A partir de ${min}`;
  if (max) return `Até ${max}`;
  return "Qualquer";
}

function listLabels(options: { value: string; label: string }[], values: string[]) {
  return values.map((value) => getLabel(options, value)).join(", ") || "Qualquer";
}

function amountOrNo(answer: string, amount: string) {
  if (answer === "nao") return "Não";
  return answer === "sim" ? formatCurrency(amount) : "";
}

const yesNo = (value: boolean) => (value ? "Sim" : "Não");

export function ReviewStep({
  data,
  photoCount,
  coverUrl,
  published,
  onPublish,
  onEdit,
}: ReviewStepProps) {
  const [confirmed, setConfirmed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const listing = getPublicListing(data);
  const invalidSteps = getInvalidSteps(data, photoCount);
  const canPublish = invalidSteps.length === 0 && confirmed;

  function publish() {
    onPublish();
    setModalOpen(true);
  }

  return (
    <>
      <CardHeader>
        <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary-light text-primary">
          <ClipboardCheck className="size-5" />
        </div>

        <CardTitle>Revise seu anúncio</CardTitle>

        <CardDescription>
          Confira as informações antes de publicar. Você pode editar qualquer
          etapa.
        </CardDescription>
      </CardHeader>

      <CardContent className="grid gap-6">
        {published && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800"
          >
            <Check className="mt-0.5 size-4 shrink-0" />

            <div>
              <p className="font-medium">Anúncio pronto</p>
              <p>Esta é uma demonstração: seu anúncio ainda não foi enviado.</p>
            </div>
          </div>
        )}

        <section aria-label="Como seu anúncio vai aparecer" className="grid gap-3">
          <h2 className="text-sm font-medium">Como seu anúncio vai aparecer</h2>

          <div className="overflow-hidden rounded-xl border">
            {coverUrl ? (
              <div
                role="img"
                aria-label="Foto de capa"
                className="aspect-video bg-muted bg-cover bg-center"
                style={{ backgroundImage: `url("${coverUrl}")` }}
              />
            ) : (
              <div className="flex aspect-video flex-col items-center justify-center gap-2 bg-muted text-muted-foreground">
                <Car className="size-8" />
                <span className="text-xs">Sem foto</span>
              </div>
            )}

            <div className="grid gap-4 p-4">
              <div>
                <p className="font-semibold break-words">
                  {listing.nome || EMPTY}
                </p>
                <p className="text-sm text-muted-foreground">
                  {listing.local || EMPTY}
                </p>
              </div>

              <Details
                items={[
                  ["Valor pretendido", formatCurrency(listing.valorPretendido)],
                  ["Referência FIPE", formatCurrency(listing.valorFipe)],
                  ["Ano", listing.ano],
                  ["Quilometragem", formatKm(listing.quilometragem)],
                  ["Câmbio", listing.cambio],
                  ["Combustível", listing.combustivel],
                  ["Cor", listing.cor],
                  ["Conservação", listing.conservacao],
                ]}
              />

              <p className="text-sm break-words whitespace-pre-line">
                {listing.descricao || EMPTY}
              </p>
            </div>
          </div>
        </section>

        <section
          aria-label="Só você vê"
          className="grid gap-4 rounded-xl border bg-muted/30 p-4"
        >
          <h2 className="flex items-center gap-2 text-sm font-medium">
            <Lock className="size-4 text-primary" />
            Só você vê
          </h2>

          <Details
            items={[
              ["Placa", maskPlate(data.placa)],
              ["Distância máxima", data.raio && `${data.raio} km`],
              [
                "Financiamento",
                amountOrNo(data.possuiFinanciamento, data.saldoFinanciamento),
              ],
              ["Débitos", amountOrNo(data.possuiDebitos, data.valorDebitos)],
              ["Aceita pagar até", formatCurrency(data.diferencaPagar)],
              ["Aceita receber até", formatCurrency(data.diferencaReceber)],
              [
                "Veículos desejados",
                data.veiculosDesejados
                  .map(({ marca, modelo }) => `${marca} ${modelo || "(qualquer modelo)"}`)
                  .join(", "),
              ],
              ["Ano desejado", formatRange(data.anoMinimo, data.anoMaximo)],
              [
                "Preço desejado",
                formatRange(
                  formatCurrency(data.precoMinimo),
                  formatCurrency(data.precoMaximo)
                ),
              ],
              ["Quilometragem máxima", formatKm(data.kmMaxima) || "Qualquer"],
              ["Câmbio desejado", listLabels(transmissions, data.cambiosAceitos)],
              ["Combustível desejado", listLabels(fuels, data.combustiveisAceitos)],
              ["Conservação mínima", getLabel(conditions, data.conservacaoMinima)],
              ["Aceita semelhantes", yesNo(data.aceitaSemelhantes)],
              ["Aceita com financiamento", yesNo(data.aceitaFinanciamento)],
              ["Aceita com débitos", yesNo(data.aceitaDebitos)],
            ]}
          />
        </section>

        <section aria-label="Editar etapas" className="grid gap-3">
          <h2 className="text-sm font-medium">Precisa mudar algo?</h2>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {stepNames.slice(0, 6).map((name, index) => (
              <Button
                key={name}
                type="button"
                variant="outline"
                onClick={() => onEdit(index + 1)}
                aria-label={`Editar ${name}`}
              >
                <Pencil className="size-3.5" />
                {name}
              </Button>
            ))}
          </div>
        </section>

        {!published && (
          <>
            {invalidSteps.length > 0 && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/5 p-4"
              >
                <p className="text-sm font-medium text-destructive">
                  Falta completar:
                </p>

                <ul className="mt-2 grid gap-2">
                  {invalidSteps.map((step) => (
                    <li key={step} className="text-sm">
                      <button
                        type="button"
                        className="font-medium text-primary underline"
                        onClick={() => onEdit(step)}
                      >
                        Completar {stepNames[step - 1]}
                      </button>

                      {step === 4 && photoCount < 3 && (
                        <p className="text-xs text-muted-foreground">
                          Adicione pelo menos 3 fotos. As fotos não ficam salvas
                          ao recarregar. Adicione-as novamente.
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-start gap-3">
              <Checkbox
                id="confirmacao"
                className="mt-0.5"
                checked={confirmed}
                onCheckedChange={(checked) => setConfirmed(checked === true)}
              />

              <Label htmlFor="confirmacao" className="leading-5 font-normal">
                Confirmo que as informações são verdadeiras.
              </Label>
            </div>

            <Button
              type="button"
              size="lg"
              className="w-full"
              disabled={!canPublish}
              onClick={publish}
            >
              Publicar anúncio
            </Button>
          </>
        )}
      </CardContent>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="text-center">
          <SuccessAnimation />

          <DialogTitle>Anúncio pronto!</DialogTitle>

          <DialogDescription>
            Esta é uma demonstração: seu anúncio ainda não foi enviado.
          </DialogDescription>

          <div className="grid gap-2 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Editar anúncio
            </Button>

            <Button asChild>
              <Link href="/inicio">Ir para o meu painel</Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Details({ items }: { items: [label: string, value: string][] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="text-sm font-medium break-words">{value || EMPTY}</dd>
        </div>
      ))}
    </dl>
  );
}
