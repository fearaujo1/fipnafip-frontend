"use client";

import { useEffect, useState, useSyncExternalStore, type ChangeEvent } from "react";
import { Check, ChevronLeft, ChevronRight, MapPin, Car, Gauge, ImagePlus, Star, Trash2, CircleDollarSign } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ReviewStep } from "@/components/onboarding/review-step";
import { PreferencesStep } from "@/components/onboarding/preferences-step";
import {
  LAST_STEP,
  brands,
  formatCurrency,
  generateId,
  getCurrencyDigits,
  getInvalidSteps,
  getStoredOnboarding,
  saveStoredOnboarding,
  stepNames as steps,
  type OnboardingData,
} from "@/components/onboarding/onboarding-data";

type VehiclePhoto = {
  id: string;
  file: File;
  previewUrl: string;
};

function subscribeToClient() {
  return () => {};
}

const states = [
    "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
    "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
    "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

export function OnboardingForm() {
  const isClient = useSyncExternalStore(
      subscribeToClient,
      () => true,
      () => false
  );

  if (!isClient) {
      return (
      <div className="mx-auto max-w-3xl">
          <div className="h-2 animate-pulse rounded-full bg-muted" />

          <div className="mt-6 h-80 animate-pulse rounded-xl border bg-card" />
      </div>
      );
  }

  return <OnboardingFormContent />;
  }


  function OnboardingFormContent() {
  const [storedOnboarding] = useState(getStoredOnboarding);

  // Estado das Fotos
  const [photos, setPhotos] = useState<VehiclePhoto[]>([]);
  const [photoError, setPhotoError] = useState("");

  const [currentStep, setCurrentStep] = useState(
      storedOnboarding.currentStep
  );

  const [data, setData] = useState<OnboardingData>(
      storedOnboarding.data
  );

  const [published, setPublished] = useState(storedOnboarding.published);

  // Abrir o cadastro para editar não reativa um anúncio pausado.
  const [paused, setPaused] = useState(storedOnboarding.paused);

  // A pessoa abriu uma etapa pelo botão "Editar" da revisão.
  const [editingFromReview, setEditingFromReview] = useState(false);

  useEffect(() => {
      saveStoredOnboarding({ currentStep, published, paused, data });
  }, [currentStep, published, paused, data]);

  function updateField<K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) {
      setData((current) => ({
          ...current,
          [field]: value,
      }));

      setPublished(false);
  }

  const stepIsValid = !getInvalidSteps(data, photos.length).includes(currentStep);

  const progress = (currentStep / steps.length) * 100;

  function handlePhotoSelection(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? []);

    if (selectedFiles.length === 0 ) return;

    const availableSlots = 8 - photos.length;

    if (availableSlots <= 0) {
      setPhotoError("Você já adicionou o limite de 8 fotos.");
      event.target.value = "";
      return;
    }

    const validFiles = selectedFiles
    .filter((file) => file.type.startsWith("image/"))
    .filter((file) => file.size <= 8 * 1024 * 1024) // 8MB
    .slice(0, availableSlots);

    if (validFiles.length === 0) {
      setPhotoError("Selecione imagens com no máximo 8 MB cada.");
      event.target.value = "";
      return;
    }

    const newPhotos = validFiles.map((file, index) => ({
      id: `${generateId()}-${index}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setPhotos((current) => [...current, ...newPhotos]);
    setPhotoError("");
    setPublished(false);

    event.target.value = "";
  }

  function removePhoto(id: string) {
    setPhotos((current) => {
      const photoToRemove = current.find((photo) => photo.id === id);

      if (photoToRemove) {
        URL.revokeObjectURL(photoToRemove.previewUrl);
      }

      return current.filter((photo) => photo.id !== id);
    });

    setPublished(false);
  }

  function defineCover(id: string) {
    setPhotos((current) => {
      const selectedPhoto = current.find((photo) => photo.id === id);

      if (!selectedPhoto) return current;

      return [
        selectedPhoto,
        ...current.filter((photo) => photo.id !== id),
      ];
    });
    
    setPublished(false);
  }

  function goToStep(step: number) {
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function editStep(step: number) {
    setEditingFromReview(true);
    goToStep(step);
  }

  function returnToReview() {
    setEditingFromReview(false);
    goToStep(LAST_STEP);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <Badge variant="secondary" className="mb-3 text-primary">
          Configuração inicial
        </Badge>

        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Vamos encontrar boas trocas
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Conte um pouco sobre você e seu veículo.
            </p>
          </div>

          <span className="shrink-0 text-sm font-medium text-muted-foreground">
            {currentStep} de {steps.length}
          </span>
        </div>

        <Progress value={progress} className="mt-5 h-2" />

        <div className="mt-3 hidden grid-cols-7 gap-2 md:grid">
          {steps.map((step, index) => {
              const stepNumber = index + 1;
              const isActive = stepNumber === currentStep;
              const isCompleted = stepNumber < currentStep;

              return (
                <div
                    key={step}
                    className={`text-center text-xs ${
                      isActive
                        ? "font-semibold text-primary"
                        : isCompleted
                          ? "text-muted-foreground"
                          : "text-muted-foreground"
                    }`}
                >
                  <div
                    className={`mx-auto mb-1 flex size-6 h-6 items-center justify-center rounded-full border ${
                      isActive
                        ? "border-primary bg-primary text-primary-foreground"
                        : isCompleted
                          ? "border-primary bg-primary-light text-primary"
                          : "bg-background"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="size-3.5" />
                    ) : (
                      stepNumber
                    )}
                  </div>
                  {step}
                </div>
              );
            })
          }
        </div>
      </div>

      <Card>
        {currentStep === 1 && (
            <>
              <CardHeader>
                <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary-light text-primary">
                  <MapPin className="size-5" />
                </div>

                <CardTitle>Onde você está?</CardTitle>

                <CardDescription>
                  Usaremos sua localização aproximada para encontrar veículos próximos a você. 
                  Seu endereço exato não será exibido.
                </CardDescription>
              </CardHeader>

              <CardContent className="grid gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="cidade">Cidade</Label>

                  <Input
                    id="cidade"
                    value={data.cidade}
                    onChange={(event) =>
                        updateField("cidade", event.target.value)
                    }
                    placeholder="Ex.: São Paulo"
                    autoComplete="address-level2"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="estado">Estado</Label>

                    <Select
                      value={data.estado}
                      onValueChange={(value) => updateField("estado", value)}
                    >
                      <SelectTrigger id="estado" className="w-full">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>

                      <SelectContent
                        position="popper"
                        sideOffset={1}
                        className="max-h-56 min-w-[var(--radix-select-trigger-width)] overflow-y-auto sm:max-h-64"
                      >
                        {states.map((state) => (
                            <SelectItem key={state} value={state}>
                                {state}
                            </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="raio">Distância máxima</Label>

                    <Select
                      value={data.raio}
                      onValueChange={(value) => updateField("raio", value)}
                    >
                      <SelectTrigger id="raio" className="w-full">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="25">Até 25 km</SelectItem>
                        <SelectItem value="50">Até 50 km</SelectItem>
                        <SelectItem value="100">Até 100 km</SelectItem>
                        <SelectItem value="150">Até 150 km</SelectItem>
                        <SelectItem value="250">Até 250 km</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </>
          )
        }

        {currentStep === 2 && (
            <>
              <CardHeader>
                <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary-light text-primary">
                  <Car className="size-5" />
                </div>

                <CardTitle>Qual veículo você possui?</CardTitle>

                <CardDescription>
                  Essas informações serão usadas para calcular compatibilidade e
                  valor de referência.
                </CardDescription>
              </CardHeader>

              <CardContent className="grid gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="placa">Placa do veículo</Label>

                  <Input
                    id="placa"
                    value={data.placa}
                    onChange={(event) =>
                      updateField(
                        "placa",
                        event.target.value.toUpperCase().replace(/\s/g, "")
                      )
                    }
                    placeholder="ABC1D23"
                    maxLength={7}
                    autoCapitalize="characters"
                  />

                  <p className="text-xs text-muted-foreground">
                    A placa ficará protegida e não será exibida publicamente.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="marca">Marca</Label>

                    <Select
                      value={data.marca}
                      onValueChange={(value) => updateField("marca", value)}
                    >
                      <SelectTrigger id="marca" className="w-full">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>

                      <SelectContent
                        position="popper"
                        sideOffset={1}
                        className="max-h-56 min-w-[var(--radix-select-trigger-width)] overflow-y-auto sm:max-h-64"
                      >
                        {brands.map((brand) => (
                          <SelectItem key={brand} value={brand}>
                            {brand}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="modelo">Modelo</Label>

                    <Input
                      id="modelo"
                      value={data.modelo}
                      onChange={(event) =>
                        updateField("modelo", event.target.value)
                      }
                      placeholder="Ex.: Civic"
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="versao">
                    Versão
                    <span className="ml-1 font-normal text-muted-foreground">
                      (opcional)
                    </span>
                  </Label>

                  <Input
                    id="versao"
                    value={data.versao}
                    onChange={(event) =>
                      updateField("versao", event.target.value)
                    }
                    placeholder="Ex.: EXL 2.0 Automático"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="ano-fabricacao">Ano de fabricação</Label>

                    <Input
                      id="ano-fabricacao"
                      type="number"
                      inputMode="numeric"
                      value={data.anoFabricacao}
                      onChange={(event) =>
                        updateField(
                          "anoFabricacao",
                          event.target.value.slice(0, 4)
                        )
                      }
                      placeholder="Ex.: 2018"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="ano-modelo">Ano do modelo</Label>

                    <Input
                      id="ano-modelo"
                      type="number"
                      inputMode="numeric"
                      value={data.anoModelo}
                      onChange={(event) =>
                        updateField("anoModelo", event.target.value.slice(0, 4))
                      }
                      placeholder="Ex.: 2019"
                    />
                  </div>
                </div>
              </CardContent>
            </>
          )
        }

        {currentStep === 3 && (
            <>
              <CardHeader>
                <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary-light text-primary">
                  <Gauge className="size-5" />
                </div>

                <CardTitle>Características do veículo</CardTitle>

                <CardDescription>
                  Esses dados ajudam a encontrar trocas mais compatíveis e deixam o
                  anúncio mais confiável.
                </CardDescription>
              </CardHeader>

              <CardContent className="grid gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="quilometragem">Quilometragem atual</Label>

                  <div className="relative">
                    <Input
                      id="quilometragem"
                      type="text"
                      inputMode="numeric"
                      value={data.quilometragem}
                      onChange={(event) =>
                        updateField(
                          "quilometragem",
                          event.target.value.replace(/\D/g, "").slice(0, 7)
                        )
                      }
                      placeholder="Ex.: 85000"
                      className="pr-12"
                    />

                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
                      km
                    </span>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="cambio">Câmbio</Label>

                    <Select
                      value={data.cambio}
                      onValueChange={(value) => updateField("cambio", value)}
                    >
                      <SelectTrigger id="cambio" className="w-full">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>

                      <SelectContent position="popper" sideOffset={4}>
                        <SelectItem value="manual">Manual</SelectItem>
                        <SelectItem value="automatico">Automático</SelectItem>
                        <SelectItem value="automatizado">Automatizado</SelectItem>
                        <SelectItem value="cvt">CVT</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="combustivel">Combustível</Label>

                    <Select
                      value={data.combustivel}
                      onValueChange={(value) => updateField("combustivel", value)}
                    >
                      <SelectTrigger id="combustivel" className="w-full">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>

                      <SelectContent
                        position="popper"
                        sideOffset={4}
                        className="max-h-56 overflow-y-auto"
                      >
                        <SelectItem value="flex">Flex</SelectItem>
                        <SelectItem value="gasolina">Gasolina</SelectItem>
                        <SelectItem value="etanol">Etanol</SelectItem>
                        <SelectItem value="diesel">Diesel</SelectItem>
                        <SelectItem value="hibrido">Híbrido</SelectItem>
                        <SelectItem value="eletrico">Elétrico</SelectItem>
                        <SelectItem value="gnv">GNV</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="cor">Cor</Label>

                  <Input
                    id="cor"
                    value={data.cor}
                    onChange={(event) => updateField("cor", event.target.value)}
                    placeholder="Ex.: Prata"
                  />
                </div>

                <div className="grid gap-3">
                  <div>
                    <Label>Estado de conservação</Label>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Escolha a opção que melhor representa o estado atual do veículo.
                    </p>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-3">
                    {[
                      {
                        value: "excelente",
                        label: "Excelente",
                        description: "Sem reparos relevantes",
                      },
                      {
                        value: "bom",
                        label: "Bom",
                        description: "Pequenos sinais de uso",
                      },
                      {
                        value: "regular",
                        label: "Regular",
                        description: "Precisa de alguns reparos",
                      },
                    ].map((option) => {
                      const selected = data.conservacao === option.value;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() =>
                            updateField("conservacao", option.value)
                          }
                          className={`rounded-xl border p-3 text-left transition-colors ${
                            selected
                              ? "border-primary bg-primary-light ring-1 ring-primary"
                              : "bg-background hover:border-primary/50 hover:bg-muted/50"
                          }`}
                        >
                          <span
                            className={`block text-sm font-medium ${
                              selected ? "text-primary" : "text-foreground"
                            }`}
                          >
                            {option.label}
                          </span>

                          <span className="mt-1 block text-xs text-muted-foreground">
                            {option.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </>
          )
        }

        {currentStep === 4 && (
          <>
            <CardHeader>
              <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary-light text-primary">
                <ImagePlus className="size-5" />
              </div>

              <CardTitle>Fotos e Descrição</CardTitle>

              <CardDescription>
                Adicione fotos nítidas do veículo. A primeira imagem será usada como capa do anúncio.
              </CardDescription>
            </CardHeader>

            <CardContent className="grid gap-6">
              <div className="grid gap-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <Label>Fotos do veículo</Label>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Mínimo de 3 e máximo de 8 fotos.
                    </p>
                  </div>

                  <span className="text-xs font-medium text-muted-foreground">
                    {photos.length}/8
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {photos.map((photo, index) => (
                    <div
                      key={photo.id}
                      className="group relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted"
                    >
                      <div
                        role="img"
                        aria-label={`Foto ${index + 1} do veículo`}
                        className="absolute inset-0 bg-cover bg-center"
                        style={{
                          backgroundImage: `url("${photo.previewUrl}")`,
                        }}
                      />  

                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/80 to-transparent p-2 pt-8">
                        {index === 0 ? (
                          <span className="flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-[11px] font-medium text-white">
                            <Star className="size-3 fill-current" />
                            Capa
                          </span>
                        ) : (
                          <Button
                            type="button"
                            onClick={() => defineCover(photo.id)}
                            className="rounded-md bg-black/50 px-2 py-1 text-[11px] font-medium text-white transition-colors hover:bg-primary"
                          >
                            Usar como capa
                          </Button>
                        )}  

                        <Button
                          type="button"
                          onClick={() => removePhoto(photo.id)}
                          className="flex size-7 items-center justify-center rounded-md bg-black/50 text-white transition-colors hover:bg-destructive"
                          aria-label={`Excluir foto ${index + 1}`}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}

                  {photos.length < 8 && (
                    <Label
                      htmlFor="vehicle-photos"
                      className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed bg-muted/30 p-4 text-center transition-colors hover:border-primary hover:bg-primary-light"
                    >
                      <ImagePlus className="mb-2 size-6 text-primary" />

                      <span className="text-sm font-medium">
                        Adicionar fotos
                      </span>

                      <span className="mt-1 text-xs text-muted-foreground">
                        JPG, PNG ou WEBP.
                      </span>

                      <Input
                        id="vehicle-photos"
                        type="file"
                        accept="image/jpeg, image/png, image/webp"
                        multiple
                        className="sr-only"
                        onChange={handlePhotoSelection}
                      />
                    </Label>
                  )}
                </div>

                {photoError && (
                  <p className="text-sm text-destructive">
                    {photoError}
                  </p>
                )}

                {photos.length > 0 && photos.length < 3 && (
                  <p className="text-xs text-muted-foreground">
                    Adicione mais {3 - photos.length}{" "}
                    {3 - photos.length === 1 ? "foto" : "fotos"} para continuar.
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <div className="col-span-full flex w-full flex-col gap-2">
                  <div className="flex w-full items-center justify-between gap-4">
                    <Label htmlFor="descricao">
                      Descrição do veículo
                    </Label>

                    <span className="shrink-0 text-xs text-muted-foreground">
                      {data.descricao.length}/1000
                    </span>
                  </div>

                  <textarea
                    id="descricao"
                    value={data.descricao}
                    onChange={(event) =>
                      updateField(
                        "descricao",
                        event.target.value.slice(0, 1000)
                      )
                    }
                    placeholder="Conte sobre o histórico do veículo, manutenção, características especiais e outros detalhes relevantes."
                    rows={5}
                    className="min-h-32 w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none placeholder:text-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  />

                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    {data.descricao.length < 20 && (
                      <p className="shrink-0 text-xs text-muted-foreground">
                        Mínimo de 20 caracteres
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border bg-muted/30 p-4">
                  <p className="text-sm font-medium">Dicas para boas fotos</p>

                  <ul className="mt-2 grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
                    <li>• Fotografe frente e traseira</li>
                    <li>• Mostre as duas laterais</li>
                    <li>• Inclua painel e interior</li>
                    <li>• Use um ambiente bem iluminado</li>
                  </ul>

                </div>
              </div>
            </CardContent>
          </>
        )}

        {currentStep === 5 && (
          <>
            <CardHeader>
              <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary-light text-primary">
                <CircleDollarSign className="size-5" />
              </div>

              <CardTitle>Valores e situação financeira</CardTitle>

              <CardDescription>
                Informe os valores do veículo e quanto você aceita pagar ou receber de diferença em uma troca.
              </CardDescription>
            </CardHeader>
            
            <CardContent className="grid gap-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="valor-pretendido">
                    Valor pretendido
                  </Label>

                  <Input 
                    id="valor-pretendido"
                    type="text"
                    inputMode="numeric"
                    value={formatCurrency(data.valorPretendido)}
                    onChange={(event) =>
                      updateField(
                        "valorPretendido",
                        getCurrencyDigits(event.target.value)
                      )
                    }
                    placeholder="R$ 0,00"
                  />

                  <p className="text-xs text-muted-foreground">
                    Valor considerado por você para a troca.
                  </p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="valor-fipe">
                    Valor de referência FIPE
                  </Label>

                  <Input 
                    id="valor-fipe"
                    type="text"
                    inputMode="numeric"
                    value={formatCurrency(data.valorFipe)}
                    onChange={(event) =>
                      updateField(
                        "valorFipe",
                        getCurrencyDigits(event.target.value)
                      )
                    }
                    placeholder="R$ 0,00"
                  />

                  <p className="text-xs text-muted-foreground">
                    Futuramente esse valor será consultado automaticamente.
                  </p>
                </div>
              </div>

              <div className="border-t pt-6">
                <div className="grid gap-3">
                  <div>
                    <Label>O veículo possui financiamento?</Label>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Informe se ainda existe o saldo a ser quitado.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      {value: "nao", label: "Não"},
                      {value: "sim", label: "Sim"},
                    ].map((option) => {
                      const selected = data.possuiFinanciamento === option.value;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            updateField("possuiFinanciamento", option.value);

                            if (option.value === "nao") {
                              updateField("saldoFinanciamento", "");
                            }
                          }}
                          className={`rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                            selected
                              ? "border-primary bg-primary-light text-primary ring-1 ring-primary"
                              : "bg-background hover:border-primary/50 hover:bg-muted/50"
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>

                  {data.possuiFinanciamento === "sim" && (
                    <div className="mt-2 grid gap-2">
                      <Label htmlFor="saldo-financiamento">
                        Saldo aproximado do financiamento
                      </Label>

                      <Input
                        id="saldo-financiamento"
                        type="text"
                        inputMode="numeric"
                        value={formatCurrency(data.saldoFinanciamento)}
                        onChange={(event) =>
                          updateField(
                            "saldoFinanciamento",
                            getCurrencyDigits(event.target.value)
                          )
                        }
                        placeholder="R$ 0,00"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t pt-6">
                <div className="grid gap-3">
                  <div>
                    <Label>O veículo possui débitos?</Label>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Considere multas, IPVA, licenciamento e outras pendências.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: "nao", label: "Não" },
                      { value: "sim", label: "Sim" }, 
                    ].map((option) => {
                      const selected = data.possuiDebitos === option.value;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            updateField("possuiDebitos", option.value);

                            if (option.value === "nao") {
                              updateField("valorDebitos", "");
                            }
                          }}
                          className={`rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                            selected
                              ? "border-primary bg-primary-light text-primary ring-1 ring-primary"
                              : "bg-background hover:border-primary/50 hover:bg-muted/50"
                              }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>

                  {data.possuiDebitos === "sim" && (
                    <div className="mt-2 grid gap-2">
                      <Label htmlFor="valor-debitos">
                        Valor aproximado dos débitos
                      </Label>

                      <Input
                        id="valor-debitos"
                        type="text"
                        inputMode="numeric"
                        value={formatCurrency(data.valorDebitos)}
                        onChange={(event) =>
                          updateField(
                            "valorDebitos",
                            getCurrencyDigits(event.target.value)
                          )
                        }
                        placeholder="R$ 0,00"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t pt-6">
                <div>
                  <Label>Diferença em dinheiro</Label>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Esses limites ajudam a evitar propostas incompatíveis.
                  </p>
                </div>

                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="diferenca-pagar">
                      Quanto aceita pagar
                    </Label>

                    <Input
                      id="diferenca-pagar"
                      type="text"
                      inputMode="numeric"
                      value={formatCurrency(data.diferencaPagar)}
                      onChange={(event) =>
                        updateField(
                          "diferencaPagar",
                          getCurrencyDigits(event.target.value)
                        )
                      }
                      placeholder="R$ 0,00"
                    />

                    <p className="text-xs text-muted-foreground">
                      Valor máximo para pegar um veículo mais caro.
                    </p>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="diferenca-receber">
                      Quanto aceita receber
                    </Label>

                    <Input
                      id="diferenca-receber"
                      type="text"
                      inputMode="numeric"
                      value={formatCurrency(data.diferencaReceber)}
                      onChange={(event) =>
                        updateField(
                          "diferencaReceber",
                          getCurrencyDigits(event.target.value)
                        )
                      }
                      placeholder="R$ 0,00"
                    />

                    <p className="text-xs text-muted-foreground">
                      Valor máximo para aceitar um veículo mais barato.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-primary/20 bg-primary-light/50 p-4">
                <p className="text-sm font-medium text-primary">
                  A FIPE será apenas uma referência
                </p>

                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  O valor final continuará sendo negociado entre os proprietários,
                  considerando conservação, quilometragem, acessórios e débitos.
                </p>
              </div>
            </CardContent>
          </>
        )}

        {currentStep === 6 && (
          <PreferencesStep data={data} updateField={updateField} />
        )}

        {currentStep === LAST_STEP && (
          <ReviewStep
            data={data}
            photoCount={photos.length}
            coverUrl={photos[0]?.previewUrl}
            published={published}
            onPublish={() => {
              setPublished(true);
              setPaused(false);
            }}
            onEdit={editStep}
          />
        )}

        <div className="flex items-center justify-between border-t px-6 py-4">
          <Button
            type="button"
            variant="ghost"
            disabled={currentStep === 1}
            onClick={() => goToStep(Math.max(1, currentStep - 1))}
          >
            <ChevronLeft className="size-4" />
            Voltar
          </Button>

          {editingFromReview && currentStep < LAST_STEP ? (
            <Button type="button" onClick={returnToReview}>
              Voltar para a revisão
            </Button>
          ) : (
            currentStep < LAST_STEP && (
              <Button
                type="button"
                disabled={!stepIsValid}
                onClick={() => goToStep(currentStep + 1)}
              >
                Continuar
                <ChevronRight className="size-4" />
              </Button>
            )
          )}
        </div>
      </Card>
    </div>
  );
}