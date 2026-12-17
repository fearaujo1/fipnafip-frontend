import { notifyStorageChange } from "@/lib/storage-events";

export const STORAGE_KEY = "fipnafip:onboarding";

export const LAST_STEP = 7;

export const stepNames = [
  "Localização",
  "Meu veículo",
  "Características",
  "Fotos",
  "Valores",
  "Preferências",
  "Revisão",
];

export const MAX_DESIRED_VEHICLES = 5;

export type DesiredVehicle = {
  id: string;
  marca: string;
  modelo: string;
};

export type OnboardingData = {
  cidade: string; 
  estado: string;
  raio: string;
  placa: string;
  marca: string;
  modelo: string;
  versao: string;
  anoFabricacao: string;
  anoModelo: string;
  quilometragem: string;
  cambio: string;
  combustivel: string;
  cor: string;
  conservacao: string;
  descricao: string;
  valorPretendido: string;
  valorFipe: string;
  possuiFinanciamento: string;
  saldoFinanciamento: string;
  possuiDebitos: string;
  valorDebitos: string;
  diferencaPagar: string;
  diferencaReceber: string;
  veiculosDesejados: DesiredVehicle[];
  anoMinimo: string;
  anoMaximo: string;
  precoMinimo: string;
  precoMaximo: string;
  kmMaxima: string;
  cambiosAceitos: string[];
  combustiveisAceitos: string[];
  conservacaoMinima: string;
  aceitaSemelhantes: boolean;
  aceitaFinanciamento: boolean;
  aceitaDebitos: boolean;
};

export const initialData: OnboardingData = {
  cidade: "",
  estado: "",
  raio: "50",
  placa: "",
  marca: "",
  modelo: "",
  versao: "",
  anoFabricacao: "",
  anoModelo: "",
  quilometragem: "",
  cambio: "",
  combustivel: "",
  cor: "",
  conservacao: "",
  descricao: "",
  valorPretendido: "",
  valorFipe: "",
  possuiFinanciamento: "",
  saldoFinanciamento: "",
  possuiDebitos: "",
  valorDebitos: "",
  diferencaPagar: "",
  diferencaReceber: "",
  veiculosDesejados: [],
  anoMinimo: "",
  anoMaximo: "",
  precoMinimo: "",
  precoMaximo: "",
  kmMaxima: "",
  cambiosAceitos: [],
  combustiveisAceitos: [],
  conservacaoMinima: "qualquer",
  aceitaSemelhantes: true,
  aceitaFinanciamento: false,
  aceitaDebitos: false,
};

export type StoredOnboarding = {
  currentStep: number;
  published: boolean;
  /** Anúncio publicado, mas escondido de outras pessoas. */
  paused: boolean;
  data: OnboardingData;
};

const emptyOnboarding: StoredOnboarding = {
  currentStep: 1,
  published: false,
  paused: false,
  data: initialData,
};

export type UpdateField = <K extends keyof OnboardingData>(
  field: K,
  value: OnboardingData[K]
) => void;

export function formatCurrency(value: string) {
  if (!value) return "";

  const numberValue = Number(value) / 100;

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(numberValue);
}

export function formatKm(value: string | number) {
  return value !== "" ? `${Number(value).toLocaleString("pt-BR")} km` : "";
}

export function getCurrencyDigits(value: string) {
  const digits = value.replace(/\D/g, "");

  if (digits && Number(digits) === 0) {
    // "00" é o que sobra ao apagar o último dígito: o campo fica vazio.
    return digits.length === 2 ? "" : "0";
  }

  return digits.replace(/^0+/, "").slice(0, 12);
}

export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function isDesiredVehicle(value: unknown): value is DesiredVehicle {
  if (typeof value !== "object" || value === null) return false;

  const vehicle = value as Record<string, unknown>;

  return (
    typeof vehicle.id === "string" &&
    typeof vehicle.marca === "string" &&
    typeof vehicle.modelo === "string"
  );
}

// Aproveita só os campos salvos que têm o formato esperado.
function cleanStoredData(stored: unknown): OnboardingData {
  if (typeof stored !== "object" || stored === null) return initialData;

  const values = stored as Record<string, unknown>;

  const entries = Object.entries(initialData).map(([key, initial]) => {
    const value = values[key];

    if (key === "veiculosDesejados") {
      return [
        key,
        Array.isArray(value)
          ? value.filter(isDesiredVehicle).slice(0, MAX_DESIRED_VEHICLES)
          : initial,
      ];
    }

    if (Array.isArray(initial)) {
      return [
        key,
        Array.isArray(value)
          ? value.filter((item) => typeof item === "string")
          : initial,
      ];
    }

    return [key, typeof value === typeof initial ? value : initial];
  });

  return Object.fromEntries(entries) as OnboardingData;
}

export function getStoredOnboarding(): StoredOnboarding {
  if (typeof window === "undefined") return emptyOnboarding;

  const storedData = window.localStorage.getItem(STORAGE_KEY);

  if (!storedData) return emptyOnboarding;

  try {
    const parsed = JSON.parse(storedData);
    const step = parsed.currentStep;

    return {
      currentStep:
        Number.isInteger(step) && step >= 1 && step <= LAST_STEP ? step : 1,
      published: parsed.published === true,
      // Só um anúncio publicado pode estar pausado.
      paused: parsed.published === true && parsed.paused === true,
      data: cleanStoredData(parsed.data),
    };
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);

    return emptyOnboarding;
  }
}

export function saveStoredOnboarding(stored: StoredOnboarding) {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      currentStep: stored.currentStep,
      published: stored.published,
      paused: stored.published && stored.paused,
      data: stored.data,
    })
  );
  notifyStorageChange();
}

export function clearStoredOnboarding() {
  window.localStorage.removeItem(STORAGE_KEY);
  notifyStorageChange();
}

function normalize(value: string) {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function isSameVehicle(
  a: Pick<DesiredVehicle, "marca" | "modelo">,
  b: Pick<DesiredVehicle, "marca" | "modelo">
) {
  return a.marca === b.marca && normalize(a.modelo) === normalize(b.modelo);
}

export function getPreferenceErrors(data: OnboardingData) {
  const errors: { veiculos?: string; ano?: string; preco?: string } = {};

  if (data.veiculosDesejados.length === 0) {
    errors.veiculos = "Adicione pelo menos um veículo para continuar.";
  }

  const years = [data.anoMinimo, data.anoMaximo].filter(Boolean);

  if (years.some((year) => year.length !== 4)) {
    errors.ano = "Informe o ano com 4 dígitos.";
  } else if (
    years.length === 2 &&
    Number(data.anoMinimo) > Number(data.anoMaximo)
  ) {
    errors.ano = "O ano mínimo não pode ser maior que o ano máximo.";
  }

  if (
    data.precoMinimo &&
    data.precoMaximo &&
    Number(data.precoMinimo) > Number(data.precoMaximo)
  ) {
    errors.preco = "O preço mínimo não pode ser maior que o preço máximo.";
  }

  return errors;
}

export const brands = [
  "Acura", "Agrale", "Alfa Romeo", "Aston Martin", "Audi", "Baic", "Bentley", "BMW", "Byd", "Cadillac", "Caoa Chery", "Caterham", "Changan", "Chevrolet", "Chrysler", "Citroën", "Cupra", "Dacia", "Daewoo", "Daihatsu", "Dodge", "Dongfeng", "Effa", "Exeed", "Ferrari", "Fiat", "Fisker", "Ford", "Foton", "Gac", "Geely", "Genesis", "Gmc", "Gwm", "Haval", "Hennessey", "Honda", "Hummer", "Hyundai", "Infiniti", "Isuzu", "Jac", "Jaguar", "Jeep", "Jetour", "Jmc", "Kia", "Koenigsegg", "Lada", "Lamborghini", "Lancia", "Land Rover", "Lexus", "Lifan", "Lincoln", "Lotus", "Lucid", "Lynk & Co", "Mahindra", "Maserati", "Maxus", "Maybach", "Mazda", "Mclaren", "Mercedes-Benz", "Mercury", "Mg", "Mini", "Mitsubishi", "Mitsuoka", "Nio", "Nissan", "Noble", "Omoda", "Opel", "Pagani", "Peugeot", "Platão", "Polestar", "Pontiac", "Porsche", "Puma", "Ram", "Renault", "Rimac", "Rivian", "Rolls-Royce", "Rover", "Saab", "Saturn", "Scion", "Seat", "Seres", "Shelby", "Skoda", "Smart", "Ssangyong", "Subaru", "Suzuki", "Tacark", "Tank", "Tata", "Tesla", "Troller", "Toyota", "Vauxhall", "Volkswagen", "Volvo", "Wuling", "Xpeng", "Zeekr", "Outra"
];

export const conditions = [
  { value: "qualquer", label: "Qualquer" },
  { value: "regular", label: "Regular" },
  { value: "bom", label: "Bom" },
  { value: "excelente", label: "Excelente" },
];

export const transmissions = [
  { value: "manual", label: "Manual" },
  { value: "automatico", label: "Automático" },
  { value: "automatizado", label: "Automatizado" },
  { value: "cvt", label: "CVT" },
];

export const fuels = [
  { value: "flex", label: "Flex" },
  { value: "gasolina", label: "Gasolina" },
  { value: "etanol", label: "Etanol" },
  { value: "diesel", label: "Diesel" },
  { value: "hibrido", label: "Híbrido" },
  { value: "eletrico", label: "Elétrico" },
  { value: "gnv", label: "GNV" },
];

export function getLabel(
  options: { value: string; label: string }[],
  value: string
) {
  return options.find((option) => option.value === value)?.label ?? "";
}

// Números das etapas (1 a 6) que ainda precisam ser completadas.
export function getInvalidSteps(data: OnboardingData, photoCount: number) {
  const valid = [
    data.cidade.trim().length >= 2 &&
      Boolean(data.estado) &&
      Boolean(data.raio),

    data.placa.trim().length >= 7 &&
      Boolean(data.marca) &&
      data.modelo.trim().length >= 2 &&
      data.anoFabricacao.length === 4 &&
      data.anoModelo.length === 4,

    data.quilometragem.trim().length > 0 &&
      Boolean(data.cambio) &&
      Boolean(data.combustivel) &&
      data.cor.trim().length >= 3 &&
      Boolean(data.conservacao),

    photoCount >= 3 && data.descricao.trim().length >= 20,

    Number(data.valorPretendido) > 0 &&
      Number(data.valorFipe) > 0 &&
      Boolean(data.possuiFinanciamento) &&
      Boolean(data.possuiDebitos) &&
      data.diferencaPagar !== "" &&
      data.diferencaReceber !== "" &&
      (data.possuiFinanciamento === "nao" || Boolean(data.saldoFinanciamento)) &&
      (data.possuiDebitos === "nao" || Boolean(data.valorDebitos)),

    Object.keys(getPreferenceErrors(data)).length === 0,
  ];

  return valid.flatMap((isValid, index) => (isValid ? [] : [index + 1]));
}

export function maskPlate(plate: string) {
  return plate.slice(0, 3) + "•".repeat(Math.max(0, plate.length - 3));
}

// Remove a placa do próprio veículo, mesmo escrita com hífen ou espaços.
function hidePlate(text: string, plate: string) {
  const characters = plate.replace(/[^a-z0-9]/gi, "");

  if (characters.length < 7) return text;

  return text.replace(
    new RegExp(characters.split("").join("[\\s.-]*"), "gi"),
    "[placa oculta]"
  );
}

// Somente dados que podem aparecer publicamente.
export function getPublicListing(data: OnboardingData) {
  const hide = (text: string) => hidePlate(text.trim(), data.placa);

  return {
    nome: hide([data.marca, data.modelo, data.versao].filter(Boolean).join(" ")),
    local: hide([data.cidade.trim(), data.estado].filter(Boolean).join(" - ")),
    ano: [data.anoFabricacao, data.anoModelo].filter(Boolean).join("/"),
    quilometragem: data.quilometragem,
    cambio: getLabel(transmissions, data.cambio),
    combustivel: getLabel(fuels, data.combustivel),
    cor: hide(data.cor),
    conservacao: getLabel(conditions, data.conservacao),
    valorPretendido: data.valorPretendido,
    valorFipe: data.valorFipe,
    descricao: hide(data.descricao),
  };
}
