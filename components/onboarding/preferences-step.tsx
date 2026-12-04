"use client";

import { useState, type ReactNode } from "react";
import { ListChecks, Plus, Trash2 } from "lucide-react";

import {
  MAX_DESIRED_VEHICLES,
  brands,
  conditions,
  formatCurrency,
  fuels,
  generateId,
  getCurrencyDigits,
  getPreferenceErrors,
  isSameVehicle,
  transmissions,
  type OnboardingData,
  type UpdateField,
} from "@/components/onboarding/onboarding-data";
import { Button } from "@/components/ui/button";
import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type PreferencesStepProps = {
  data: OnboardingData;
  updateField: UpdateField;
};

const yearFields = [
  { field: "anoMinimo", label: "Ano mínimo", placeholder: "Ex.: 2016" },
  { field: "anoMaximo", label: "Ano máximo", placeholder: "Ex.: 2022" },
] as const;

const priceFields = [
  { field: "precoMinimo", label: "Preço mínimo" },
  { field: "precoMaximo", label: "Preço máximo" },
] as const;

const extras = [
  { field: "aceitaSemelhantes", label: "Aceito sugestões de veículos semelhantes" },
  { field: "aceitaFinanciamento", label: "Aceito veículos com financiamento" },
  { field: "aceitaDebitos", label: "Aceito veículos com débitos" },
] as const;

export function PreferencesStep({ data, updateField }: PreferencesStepProps) {
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [vehicleError, setVehicleError] = useState("");

  const vehicles = data.veiculosDesejados;
  const errors = getPreferenceErrors(data);

  function addVehicle() {
    const vehicle = {
      id: generateId(),
      marca,
      modelo: modelo.trim().replace(/\s+/g, " "),
    };

    if (vehicles.some((current) => isSameVehicle(current, vehicle))) {
      setVehicleError("Este veículo já está na sua lista.");
      return;
    }

    updateField("veiculosDesejados", [...vehicles, vehicle]);
    setMarca("");
    setModelo("");
    setVehicleError("");
  }

  function toggle(field: "cambiosAceitos" | "combustiveisAceitos", value: string) {
    const current = data[field];

    updateField(
      field,
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );
  }

  return (
    <>
      <CardHeader>
        <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary-light text-primary">
          <ListChecks className="size-5" />
        </div>

        <CardTitle>Quais veículos você aceitaria?</CardTitle>

        <CardDescription>
          Adicione de 1 a {MAX_DESIRED_VEHICLES} veículos. Os outros filtros são
          opcionais: quanto menos filtros, mais oportunidades.
        </CardDescription>
      </CardHeader>

      <CardContent className="grid gap-6">
        <div className="grid gap-4">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-medium">Veículos desejados</p>

            <span className="text-xs font-medium text-muted-foreground">
              {vehicles.length}/{MAX_DESIRED_VEHICLES}
            </span>
          </div>

          {vehicles.length > 0 && (
            <ul className="grid gap-2" aria-label="Veículos desejados">
              {vehicles.map((vehicle) => {
                const modelName = vehicle.modelo || "Qualquer modelo";

                return (
                  <li
                    key={vehicle.id}
                    className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 px-3 py-2"
                  >
                    <span className="min-w-0 break-words text-sm">
                      <span className="font-medium">{vehicle.marca}</span>{" "}
                      <span>{modelName}</span>
                    </span>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remover ${vehicle.marca} ${modelName}`}
                      onClick={() => {
                        updateField(
                          "veiculosDesejados",
                          vehicles.filter((item) => item.id !== vehicle.id)
                        );
                        setVehicleError("");
                      }}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}

          {vehicles.length < MAX_DESIRED_VEHICLES ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="marca-desejada">Marca</Label>

                  <Select
                    value={marca}
                    onValueChange={(value) => {
                      setMarca(value);
                      setVehicleError("");
                    }}
                  >
                    <SelectTrigger id="marca-desejada" className="w-full">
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
                  <Label htmlFor="modelo-desejado">Modelo (opcional)</Label>

                  <Input
                    id="modelo-desejado"
                    value={modelo}
                    maxLength={60}
                    onChange={(event) => {
                      setModelo(event.target.value);
                      setVehicleError("");
                    }}
                    placeholder="Qualquer modelo"
                  />
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-fit"
                disabled={!marca}
                onClick={addVehicle}
              >
                <Plus className="size-4" />
                Adicionar veículo
              </Button>
            </>
          ) : (
            <p className="text-xs text-muted-foreground">
              Você atingiu o limite de {MAX_DESIRED_VEHICLES} veículos.
            </p>
          )}

          {vehicleError ? (
            <ErrorMessage>{vehicleError}</ErrorMessage>
          ) : (
            errors.veiculos && (
              <p className="text-xs text-muted-foreground">{errors.veiculos}</p>
            )
          )}
        </div>

        <div className="grid gap-5 border-t pt-6 sm:grid-cols-2">
          {yearFields.map(({ field, label, placeholder }) => (
            <div key={field} className="grid gap-2">
              <Label htmlFor={field}>{label}</Label>

              <Input
                id={field}
                type="text"
                inputMode="numeric"
                value={data[field]}
                onChange={(event) =>
                  updateField(
                    field,
                    event.target.value.replace(/\D/g, "").slice(0, 4)
                  )
                }
                placeholder={placeholder}
                aria-invalid={Boolean(errors.ano)}
              />
            </div>
          ))}

          {errors.ano && <ErrorMessage>{errors.ano}</ErrorMessage>}

          {priceFields.map(({ field, label }) => (
            <div key={field} className="grid gap-2">
              <Label htmlFor={field}>{label}</Label>

              <Input
                id={field}
                type="text"
                inputMode="numeric"
                value={formatCurrency(data[field])}
                onChange={(event) =>
                  updateField(field, getCurrencyDigits(event.target.value))
                }
                placeholder="R$ 0,00"
                aria-invalid={Boolean(errors.preco)}
              />
            </div>
          ))}

          {errors.preco && <ErrorMessage>{errors.preco}</ErrorMessage>}

          <div className="grid gap-2">
            <Label htmlFor="kmMaxima">Quilometragem máxima (km)</Label>

            <Input
              id="kmMaxima"
              type="text"
              inputMode="numeric"
              value={data.kmMaxima}
              onChange={(event) =>
                updateField(
                  "kmMaxima",
                  event.target.value.replace(/\D/g, "").slice(0, 7)
                )
              }
              placeholder="Ex.: 100000"
            />
          </div>
        </div>

        <div className="grid gap-6 border-t pt-6">
          <ChoiceGroup
            label="Câmbio"
            hint="Nenhum selecionado significa qualquer câmbio."
            options={transmissions}
            selected={data.cambiosAceitos}
            onSelect={(value) => toggle("cambiosAceitos", value)}
          />

          <ChoiceGroup
            label="Combustível"
            hint="Nenhum selecionado significa qualquer combustível."
            options={fuels}
            selected={data.combustiveisAceitos}
            onSelect={(value) => toggle("combustiveisAceitos", value)}
          />

          <ChoiceGroup
            label="Conservação mínima"
            hint="Veículos em estado melhor também serão aceitos."
            options={conditions}
            selected={[data.conservacaoMinima]}
            onSelect={(value) => updateField("conservacaoMinima", value)}
          />
        </div>

        <div className="grid gap-4 border-t pt-6">
          {extras.map(({ field, label }) => (
            <div key={field} className="flex items-center gap-3">
              <Checkbox
                id={field}
                checked={data[field]}
                onCheckedChange={(checked) =>
                  updateField(field, checked === true)
                }
              />

              <Label htmlFor={field} className="font-normal">
                {label}
              </Label>
            </div>
          ))}
        </div>

      </CardContent>
    </>
  );
}

function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-sm text-destructive sm:col-span-full">
      {children}
    </p>
  );
}

type ChoiceGroupProps = {
  label: string;
  hint: string;
  options: { value: string; label: string }[];
  selected: string[];
  onSelect: (value: string) => void;
};

function ChoiceGroup({ label, hint, options, selected, onSelect }: ChoiceGroupProps) {
  return (
    <div role="group" aria-label={label} className="grid gap-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = selected.includes(option.value);

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(option.value)}
              className={`rounded-xl border px-3 py-2 text-sm transition-colors ${
                isSelected
                  ? "border-primary bg-primary-light font-medium text-primary ring-1 ring-primary"
                  : "bg-background hover:border-primary/50 hover:bg-muted/50"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
