// Dados fictícios usados até existir o backend. Valores em centavos.
// Só contém dados públicos: sem placa e sem endereço exato.

export type OpportunityStatus = "novo" | "interesse_recebido" | "visto";

export type MockVehicle = {
  marca: string;
  modelo: string;
  versao: string;
  ano: string;
  quilometragem: number;
  cidade: string;
  estado: string;
  valorFipe: number;
  /** Mesmos valores das opções do onboarding. */
  cambio: string;
  combustivel: string;
  cor: string;
  conservacao: string;
  descricao: string;
};

export type MockOpportunity = {
  id: string;
  vehicle: MockVehicle;
  distanciaKm: number;
  compatibilidade: number;
  status: OpportunityStatus;
  /** Quando o anúncio foi publicado ou demonstrou interesse em você (ISO 8601). */
  atualizadaEm: string;
};

export const mockOpportunities: MockOpportunity[] = [
  {
    id: "op-1",
    vehicle: { marca: "Volkswagen", modelo: "Polo", versao: "Highline 1.0 TSI", ano: "2021/2022", quilometragem: 38000, cidade: "Campinas", estado: "SP", valorFipe: 8950000, cambio: "automatico", combustivel: "flex", cor: "Branco", conservacao: "excelente", descricao: "Único dono, todas as revisões feitas na concessionária. Pneus novos e manual completo." },
    distanciaKm: 12,
    compatibilidade: 94,
    status: "interesse_recebido",
    atualizadaEm: "2026-12-16T18:30:00-03:00",
  },
  {
    id: "op-2",
    vehicle: { marca: "Chevrolet", modelo: "Onix", versao: "Premier 1.0 Turbo", ano: "2022/2023", quilometragem: 27000, cidade: "Jundiaí", estado: "SP", valorFipe: 9230000, cambio: "automatico", combustivel: "flex", cor: "Cinza", conservacao: "excelente", descricao: "Carro de garagem, com garantia de fábrica até o fim do ano. Central multimídia e câmera de ré." },
    distanciaKm: 34,
    compatibilidade: 89,
    status: "novo",
    atualizadaEm: "2026-12-17T08:15:00-03:00",
  },
  {
    id: "op-3",
    vehicle: { marca: "Hyundai", modelo: "HB20", versao: "Comfort 1.0", ano: "2020/2020", quilometragem: 54000, cidade: "Sumaré", estado: "SP", valorFipe: 6480000, cambio: "manual", combustivel: "flex", cor: "Prata", conservacao: "bom", descricao: "Econômico e bem conservado. Pequeno risco no para-choque traseiro, sem outros detalhes." },
    distanciaKm: 21,
    compatibilidade: 86,
    status: "novo",
    atualizadaEm: "2026-12-16T11:20:00-03:00",
  },
  {
    id: "op-4",
    vehicle: { marca: "Fiat", modelo: "Argo", versao: "Drive 1.3", ano: "2019/2020", quilometragem: 61000, cidade: "Valinhos", estado: "SP", valorFipe: 5820000, cambio: "manual", combustivel: "flex", cor: "Vermelho", conservacao: "bom", descricao: "Uso diário na cidade, manutenção em dia. Ar-condicionado e direção elétrica funcionando perfeitamente." },
    distanciaKm: 9,
    compatibilidade: 81,
    status: "visto",
    atualizadaEm: "2026-12-12T09:00:00-03:00",
  },
  {
    id: "op-5",
    vehicle: { marca: "Toyota", modelo: "Corolla", versao: "XEi 2.0", ano: "2020/2021", quilometragem: 49000, cidade: "Indaiatuba", estado: "SP", valorFipe: 12400000, cambio: "cvt", combustivel: "flex", cor: "Preto", conservacao: "excelente", descricao: "Revisões em concessionária, bancos de couro e piloto automático. Nunca bateu." },
    distanciaKm: 28,
    compatibilidade: 78,
    status: "novo",
    atualizadaEm: "2026-12-15T16:45:00-03:00",
  },
  {
    id: "op-6",
    vehicle: { marca: "Jeep", modelo: "Compass", versao: "Longitude 1.3 T270", ano: "2022/2022", quilometragem: 42000, cidade: "Piracicaba", estado: "SP", valorFipe: 15600000, cambio: "automatico", combustivel: "flex", cor: "Azul", conservacao: "bom", descricao: "SUV confortável para viagens. Teto solar, sensores de estacionamento e chave presencial." },
    distanciaKm: 47,
    compatibilidade: 74,
    status: "interesse_recebido",
    atualizadaEm: "2026-12-15T09:50:00-03:00",
  },
  {
    id: "op-7",
    vehicle: { marca: "Renault", modelo: "Kwid", versao: "Zen 1.0", ano: "2021/2022", quilometragem: 33000, cidade: "Hortolândia", estado: "SP", valorFipe: 4790000, cambio: "manual", combustivel: "flex", cor: "Laranja", conservacao: "bom", descricao: "Ideal para o dia a dia. Baixo consumo e IPVA pago." },
    distanciaKm: 16,
    compatibilidade: 72,
    status: "novo",
    atualizadaEm: "2026-12-14T20:10:00-03:00",
  },
  {
    id: "op-8",
    vehicle: { marca: "Honda", modelo: "Civic", versao: "Touring 1.5 Turbo", ano: "2019/2019", quilometragem: 71000, cidade: "Americana", estado: "SP", valorFipe: 13800000, cambio: "cvt", combustivel: "gasolina", cor: "Branco", conservacao: "regular", descricao: "Motor e câmbio em ótimo estado. Precisa de polimento e troca dos pneus dianteiros em breve." },
    distanciaKm: 39,
    compatibilidade: 69,
    status: "visto",
    atualizadaEm: "2026-12-10T14:00:00-03:00",
  },
  {
    id: "op-9",
    vehicle: { marca: "Fiat", modelo: "Mobi", versao: "Like 1.0", ano: "2018/2019", quilometragem: 68000, cidade: "Paulínia", estado: "SP", valorFipe: 3650000, cambio: "manual", combustivel: "flex", cor: "Branco", conservacao: "regular", descricao: "Carro simples e econômico. Alguns arranhões na lataria, mecânica revisada recentemente." },
    distanciaKm: 22,
    compatibilidade: 65,
    status: "novo",
    atualizadaEm: "2026-12-13T07:30:00-03:00",
  },
  {
    id: "op-10",
    vehicle: { marca: "Toyota", modelo: "Hilux", versao: "SRV 2.8 4x4", ano: "2021/2021", quilometragem: 64000, cidade: "Limeira", estado: "SP", valorFipe: 23900000, cambio: "automatico", combustivel: "diesel", cor: "Prata", conservacao: "bom", descricao: "Picape 4x4 com capota marítima e engate. Revisões feitas a cada 10 mil km." },
    distanciaKm: 58,
    compatibilidade: 61,
    status: "novo",
    atualizadaEm: "2026-12-11T19:05:00-03:00",
  },
];
