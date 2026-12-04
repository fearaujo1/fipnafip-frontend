# Guia de contribuição — FIPnaFIP

## Fluxo de trabalho (GitHub Flow)

- `main` é produção: todo push em `main` publica o site no GitHub Pages. Ninguém faz commit direto em `main`.
- Cada mudança nasce em uma branch curta a partir de `main` e volta por Pull Request.
- Depois do merge, a branch é apagada.

```bash
git switch main
git pull
git switch -c feat/meus-veiculos
# ... commits ...
git push -u origin feat/meus-veiculos
# abrir o Pull Request no GitHub
```

### Nomes de branch

`tipo/assunto-em-kebab-case`

| Tipo        | Uso                                         | Exemplo                      |
| ----------- | ------------------------------------------- | ---------------------------- |
| `feat/`     | Nova funcionalidade                         | `feat/meus-veiculos`         |
| `fix/`      | Correção de bug                             | `fix/overflow-painel-mobile` |
| `refactor/` | Mudança de código sem alterar comportamento | `refactor/dados-onboarding`  |
| `test/`     | Somente testes                              | `test/fluxo-cadastro`        |
| `docs/`     | Documentação                                | `docs/readme`                |
| `chore/`    | Dependências, configuração, ferramentas     | `chore/atualiza-next`        |
| `ci/`       | GitHub Actions                              | `ci/cache-build`             |

## Mensagens de commit (Conventional Commits)

```
tipo(escopo): descrição no imperativo, em minúsculas e sem ponto final
```

Exemplos:

```
feat(dashboard): adiciona painel inicial com oportunidades compatíveis
fix(onboarding): mantém a etapa atual ao recarregar a página
chore(deps): atualiza Next.js para 16.5
```

- **Tipos:** `feat`, `fix`, `refactor`, `test`, `docs`, `style`, `chore`, `ci`, `perf`.
- **Escopos comuns:** `onboarding`, `auth`, `public`, `app-shell`, `dashboard`, `ui`, `deps`.
- Cada commit deve ser pequeno, coerente e passar no lint e nos testes.
- Mudança que quebra compatibilidade: use `!` (`feat(api)!: ...`) e explique no corpo.

## Pull Requests

- Título no mesmo formato dos commits.
- Preencha o checklist do modelo de PR.
- O CI (lint, tipos, testes e build) precisa passar antes do merge.
- Merge padrão: **Squash and merge** (um commit por funcionalidade em `main`).
  Use **Rebase and merge** apenas quando os commits da branch forem propositalmente separados por tema.

## Antes de abrir o PR

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Teste também no navegador, em largura de celular e de desktop.

## Versões

Tags SemVer em `main` (`v0.2.0`, `v0.3.0`, ...). Enquanto o produto estiver em protótipo, a versão fica em `0.x`.

## Regras do produto que não podem ser quebradas

- A placa do veículo e o endereço exato nunca aparecem publicamente.
- Imagens nunca são salvas no `localStorage`.
- Não usar `crypto.randomUUID()`; usar `generateId()` de `components/onboarding/onboarding-data.ts`.
- Textos da interface em português do Brasil.
