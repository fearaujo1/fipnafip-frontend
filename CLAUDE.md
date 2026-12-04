@AGENTS.md

# FIPnaFIP — Regras do Projeto

Plataforma de troca direta de veículos entre proprietários com foco em compatibilidade (modelo, valor FIPE, diferença/volta e distância).

## Stack e Arquitetura (Frontend Atual)
- Next.js (App Router, sem pasta `src/`), React, TypeScript.
- Tailwind CSS v4 + shadcn/ui (preset Nova, ícones Lucide, fonte Geist).
- Exportação estática configurada para GitHub Pages (`output: "export"`, `basePath`, `assetPrefix`).
- Backend (Java/Spring Boot + PostgreSQL/PostGIS) e Mobile (React Native/Expo) são planos futuros — não criar arquivos de backend neste repositório agora.

## Identidade Visual
- Paleta: `--primary: #6d28d9`, `--primary-hover: #5b21b6`, `--primary-light: #ede9fe`, `--background: #f8f7fc`.
- Visual limpo, compacto, responsivo (mobile-first) e foco em segurança.

## Regras Críticas de Negócio e Código
- **Privacidade:** A placa do veículo e o endereço exato nunca devem ser exibidos publicamente.
- **Persistência temporária:** Dados textuais do onboarding usam `localStorage` na chave `fipnafip:onboarding`. Nunca salvar imagens no `localStorage`.
- **Compatibilidade de rede:** Não usar `crypto.randomUUID()` (quebra em acesso por IP local via HTTP); usar o gerador alternativo já existente no projeto.
- **Comandos:** Use `npm run dev` para rodar e `npm run lint` antes de finalizar alterações.
- **Language:** Always communicate with me in English in the chat, while keeping all application UI text, copy, and domain terms in Brazilian Portuguese.
- **Implementação:** For everything you implement, make sure to write unit tests and test it in the browser as well.
- **Documentação completa:** Para visão de produto, etapas do onboarding e backlog, consulte `@CONTEXTO_PROJETO.md`.
