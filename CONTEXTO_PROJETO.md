# FIPnaFIP — Resumo do Projeto

> Documento de retomada do projeto, consolidando a proposta do produto, decisões técnicas, funcionalidades prototipadas, estrutura esperada e próximos passos.

## 1. Visão geral

O **FIPnaFIP** é uma plataforma de troca de veículos entre proprietários. Diferentemente de classificados tradicionais, como Webmotors e OLX, o objetivo central não é apenas anunciar ou vender um carro, mas encontrar pessoas que possuam veículos compatíveis e que tenham interesse recíproco em uma troca.

### Exemplo de funcionamento

- Felipe possui um Honda Civic 2018.
- Felipe procura Corolla, Jetta ou Compass.
- João possui um Jetta 2019.
- João procura um Civic.
- O sistema identifica o interesse recíproco.
- Ambos recebem uma notificação de match.
- O chat é liberado depois da aceitação mútua.

O mecanismo de compatibilidade deverá considerar:

- veículo que cada pessoa possui;
- modelos desejados;
- valor FIPE e valor pretendido;
- diferença máxima em dinheiro;
- localização e distância máxima;
- ano e faixa de preço;
- quilometragem;
- câmbio e combustível;
- estado de conservação;
- existência de financiamento ou débitos.

## 2. Tipos de oportunidades

Foram definidos os seguintes tipos de oportunidade:

### Match perfeito

Os dois usuários querem exatamente o veículo um do outro.

### Match compatível

Os veículos não correspondem necessariamente a um modelo exato, mas atendem aos filtros de ano, preço, características, distância e diferença em dinheiro.

### Interesse unilateral

Apenas um usuário demonstrou interesse. A outra pessoa pode ser notificada e decidir se deseja avaliar a proposta.

### Troca com diferença

Os veículos são compatíveis, mas uma das partes precisa pagar uma diferença em dinheiro, conhecida como “volta”.

### Troca triangular — evolução futura

Uma sequência como:

- João quer o carro de Pedro;
- Pedro quer o carro de Thiago;
- Thiago quer o carro de João.

O sistema identifica que os três interesses podem formar uma troca circular.

## 3. Principal desafio do produto

O maior desafio do FIPnaFIP é gerar **liquidez**.

Uma troca exige compatibilidade entre duas ou mais pessoas ao mesmo tempo. Se houver poucos veículos cadastrados, haverá poucos matches. Se os usuários não receberem oportunidades, podem abandonar a plataforma.

Por isso, o produto não deve depender apenas de matches perfeitos. O algoritmo deverá trabalhar com:

- faixas de preço;
- modelos alternativos;
- diferença máxima em dinheiro;
- distância configurável;
- interesses aproximados;
- sugestões semelhantes ao desejo original;
- novos veículos cadastrados;
- trocas triangulares;
- notificações de oportunidades.

## 4. Público e proposta de valor

O público inicial inclui:

- proprietários que desejam trocar de carro sem depender de uma loja;
- pessoas que aceitam pagar ou receber diferença;
- usuários que ainda não decidiram por um único modelo;
- lojistas interessados em captar veículos ou oportunidades futuras.

A proposta de valor é reduzir o trabalho de procurar manualmente anúncios e perguntar individualmente se cada proprietário aceita uma troca.

## 5. Stack definida

### Frontend web

- Next.js com App Router;
- React;
- TypeScript;
- Tailwind CSS v4;
- shadcn/ui;
- Radix UI;
- Lucide Icons;
- preset Nova;
- fonte Geist;
- exportação estática para GitHub Pages.

### Backend planejado

- Java;
- Spring Boot;
- Spring Security;
- API REST;
- OpenAPI/Swagger;
- WebSocket para chat e notificações;
- arquitetura inicial de monólito modular.

### Banco e infraestrutura planejados

- PostgreSQL;
- PostGIS para localização e busca por distância;
- Flyway para versionamento do banco;
- armazenamento compatível com S3 para fotos;
- autenticação por token/JWT.

### Aplicativo mobile futuro

O aplicativo mobile deverá ser construído com:

- React Native;
- Expo;
- TypeScript.

O frontend Next.js não será convertido diretamente em aplicativo, mas tipos, validações, contratos da API e parte das regras poderão ser compartilhados.

## 6. Identidade visual

A identidade visual utiliza principalmente branco e roxo.

```css
--primary: #6d28d9;
--primary-hover: #5b21b6;
--primary-light: #ede9fe;
--background: #f8f7fc;
```

Características visuais definidas:

- aparência limpa e moderna;
- sensação de confiança e segurança;
- responsividade;
- cards e fontes compactos;
- componentes consistentes com shadcn/ui;
- ícones Lucide;
- tipografia Geist.

O preset escolhido no shadcn/ui foi:

```text
Nova — Lucide / Geist
```

## 7. Funcionalidades prototipadas

### Base do projeto

- projeto Next.js criado;
- TypeScript configurado;
- Tailwind CSS v4 configurado;
- tema branco e roxo configurado;
- shadcn/ui instalado;
- Radix UI configurado;
- componentes básicos adicionados.

Componentes utilizados:

- Button;
- Card;
- Input;
- Label;
- Badge;
- Separator;
- Sheet;
- Select;
- Progress.

### Landing page

A landing page foi prototipada com:

- header público;
- logo;
- hero principal;
- explicação de como funciona;
- diferenciais competitivos;
- seção de segurança;
- chamadas para cadastro;
- footer;
- navegação por âncoras.

Também foi corrigido um link da navbar que apontava para a seção de diferenciais, mas aparecia com o nome “Oportunidades”.

### Responsividade

Foram trabalhados:

- menu hambúrguer;
- menu lateral com `Sheet`;
- header responsivo;
- checkbox dos termos no cadastro;
- tamanho dos placeholders;
- espaçamentos dos formulários;
- selects com rolagem vertical;
- comportamento em dispositivos móveis.

O menu mobile inicialmente funcionava no `localhost`, mas não ao acessar pelo IP da rede. O problema foi investigado e corrigido.

### Autenticação visual

Foram prototipadas as rotas:

- `/login`;
- `/cadastro`;
- `/recuperar-senha`.

Ainda não existe autenticação real. O cadastro prototipado direciona o usuário ao onboarding.

```text
Cadastro → Onboarding → Publicação → Dashboard
```

### Publicação

O frontend foi preparado para exportação estática e publicado no GitHub Pages. O investidor acessou o protótipo e aprovou a direção visual e funcional.

A configuração envolveu aproximadamente:

- `output: "export"`;
- `trailingSlash`;
- `basePath`;
- `assetPrefix`;
- imagens sem otimização de servidor;
- compatibilidade com GitHub Pages.

## 8. Onboarding

O onboarding foi planejado com sete etapas:

| Etapa | Conteúdo | Estado conhecido |
|---|---|---|
| 1 | Localização | Prototipada |
| 2 | Meu veículo | Prototipada |
| 3 | Características | Prototipada |
| 4 | Fotos e descrição | Prototipada e testada |
| 5 | Valores | Implementação orientada; confirmar no repositório |
| 6 | Veículos desejados | Pendente |
| 7 | Revisão e publicação | Pendente |

### Etapa 1 — Localização

- cidade;
- estado;
- distância máxima;
- aviso de que o endereço exato não será divulgado.

O select dos estados recebeu altura máxima e rolagem vertical.

### Etapa 2 — Meu veículo

- placa;
- marca;
- modelo;
- versão;
- ano de fabricação;
- ano do modelo.

A placa é tratada como informação protegida e não deve ser exibida publicamente.

### Etapa 3 — Características

- quilometragem;
- câmbio;
- combustível;
- cor;
- estado de conservação.

As opções de conservação foram modeladas como cards selecionáveis:

- Excelente;
- Bom;
- Regular.

### Etapa 4 — Fotos e descrição

- mínimo de 3 fotos;
- máximo de 8 fotos;
- pré-visualização;
- exclusão;
- definição da capa;
- descrição de até 1.000 caracteres;
- orientações para produzir boas fotos.

Problemas encontrados e corrigidos:

- `crypto.randomUUID()` não funcionava no acesso por IP usando HTTP;
- foi criado um gerador alternativo de identificadores;
- o layout da descrição estava distribuído incorretamente em colunas;
- uma classe `shrink-0` estava fora do `className`;
- foi esclarecido que as imagens são temporárias no protótipo.

As fotos não devem ser gravadas no `localStorage`, pois excederiam rapidamente o limite do navegador. Futuramente, serão enviadas para o backend e armazenadas em um serviço compatível com S3.

### Etapa 5 — Valores

A implementação orientada contém:

- valor pretendido;
- valor de referência FIPE;
- existência de financiamento;
- saldo do financiamento;
- existência de débitos;
- valor dos débitos;
- quanto o usuário aceita pagar de diferença;
- quanto aceita receber de diferença;
- formatação monetária em reais.

Não houve confirmação posterior de teste e commit dessa etapa. Seu estado deve ser conferido no repositório.

### Persistência provisória

Os dados textuais do onboarding são armazenados temporariamente no navegador:

```text
localStorage
```

Chave utilizada:

```text
fipnafip:onboarding
```

Isso mantém os campos textuais após uma atualização da página. Ainda não existe persistência real em banco.

## 9. Estrutura de pastas esperada

O projeto foi criado sem uma pasta `src`. A estrutura reconstruída é aproximadamente:

```text
fipnafip-frontend/
├── app/
│   ├── (public)/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── (auth)/
│   │   ├── layout.tsx
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── cadastro/
│   │   │   └── page.tsx
│   │   └── recuperar-senha/
│   │       └── page.tsx
│   ├── (onboarding)/
│   │   ├── layout.tsx
│   │   └── onboarding/
│   │       └── page.tsx
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── auth/
│   │   └── password-input.tsx
│   ├── landing/
│   │   ├── hero-section.tsx
│   │   ├── how-it-works-section.tsx
│   │   ├── differentials-section.tsx
│   │   ├── security-section.tsx
│   │   └── ...
│   ├── layout/
│   │   ├── logo.tsx
│   │   ├── public-header.tsx
│   │   └── public-footer.tsx
│   ├── onboarding/
│   │   └── onboarding-form.tsx
│   └── ui/
│       ├── badge.tsx
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── progress.tsx
│       ├── select.tsx
│       ├── separator.tsx
│       └── sheet.tsx
├── lib/
│   └── utils.ts
├── public/
├── components.json
├── next.config.ts
├── package.json
├── tsconfig.json
└── eslint.config.mjs
```

> Esta é uma reconstrução baseada no histórico. Os nomes e arquivos atuais devem ser confirmados executando `tree /f` no repositório.

## 10. Áreas internas planejadas

Rotas e módulos internos considerados para o produto:

- `/inicio` — dashboard;
- `/explorar` — busca e descoberta de veículos;
- `/matches` — oportunidades compatíveis;
- `/mensagens` — conversas liberadas após interesse mútuo;
- `/meus-veiculos` — gerenciamento dos veículos anunciados;
- perfil e configurações;
- notificações;
- detalhes do veículo;
- área futura para lojas.

Essas áreas ainda precisam ser confirmadas ou implementadas no repositório atual.

## 11. Funcionalidades pendentes

### Frontend

- etapa 6 do onboarding: veículos desejados;
- etapa 7: revisão e publicação;
- dashboard interno;
- meus veículos;
- explorar veículos;
- oportunidades e matches;
- detalhes do veículo;
- demonstrar interesse ou recusar;
- chat;
- notificações;
- perfil e configurações;
- área para lojas.

### Backend

- criação do projeto Spring Boot;
- autenticação real;
- modelagem do banco;
- CRUD de usuários;
- CRUD de veículos;
- upload de fotos;
- consulta FIPE;
- geolocalização;
- algoritmo de compatibilidade;
- matches e propostas;
- chat;
- notificações;
- moderação e denúncias;
- contrato digital de permuta.

## 12. Segurança planejada

- validação de identidade;
- ocultação da placa nas fotos;
- uso apenas de localização aproximada;
- consulta de débitos, restrições e histórico;
- vistoria dos veículos;
- indicação clara de que a FIPE é apenas referência;
- denúncias e bloqueio;
- proteção contra anúncios falsos e roubo de conta;
- contrato digital de permuta;
- integração futura com despachantes.

## 13. Possibilidades de monetização

- anúncio destacado;
- mais fotos e maior alcance;
- notificações antecipadas;
- consulta de histórico veicular;
- comissão por vistoria;
- comissão por despachante;
- geração de contrato;
- planos para lojas;
- publicidade de seguradoras e oficinas;
- leads para financiamento da diferença.

Esses itens são hipóteses de negócio e ainda não foram implementados.

## 14. Roteiro de retomada

1. Conferir a estrutura atual do repositório.
2. Executar `npm install`.
3. Executar `npm run dev`.
4. Executar `npm run lint`.
5. Confirmar o funcionamento das etapas 1 a 4.
6. Verificar se a etapa 5 foi implementada e commitada.
7. Implementar a etapa 6 — veículos desejados.
8. Implementar a etapa 7 — revisão e publicação.
9. Criar o layout interno e o dashboard.
10. Planejar a modelagem do banco e o início do backend.

### Comandos para inventário

Na raiz do projeto, executar:

```powershell
tree /f app
tree /f components
tree /f lib
git status
```

## 15. Estado resumido

```text
Ideia e proposta de valor      ✅ Definidas
Identidade visual              ✅ Definida
Stack                          ✅ Definida
Landing page                   ✅ Prototipada
Login e cadastro               ✅ Prototipados
Responsividade                 ✅ Trabalhada
GitHub Pages                   ✅ Publicado e aprovado
Onboarding 1 a 4               ✅ Prototipado
Onboarding 5                   🟡 Confirmar no repositório
Onboarding 6 e 7               ⏳ Pendente
Dashboard e área interna       ⏳ Pendente
Backend                        ⏳ Não iniciado
Banco de dados                 ⏳ Não iniciado
Algoritmo de matches           ⏳ Não iniciado
Aplicativo mobile              ⏳ Futuro
```

---

**Projeto:** FIPnaFIP  
**Objetivo:** conectar proprietários de veículos com interesses compatíveis para facilitar trocas diretas, seguras e inteligentes.  
**Estado do documento:** reconstruído a partir do histórico do projeto em 2 de dezembro de 2026.
