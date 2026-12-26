<p align="center"><img src="docs/hero.svg" width="100%" alt="nextcore-skills — agentes de IA que entregam UI e APIs que se sustentam. Skills e verificações sem dependências aprendidas em um produto real: design, dev, workflow."></p>

> Tradução para português de [README.md](README.md). Comandos, nomes de arquivo e números são idênticos ao original; só a prosa foi traduzida. Revisão por falante nativo é bem-vinda.

Quatro skills que um agente de programação com IA segue — **design**, **dev**, **workflow**, **deploy** — um **starter** que prepara um
repositório para agentes com um único comando, e onze verificações pequenas que você roda no seu projeto em um minuto: Next.js,
Laravel, PHP puro, Django, Rails, Vue, qualquer coisa que renderize HTML. Aprendido em [homestaynextcore.org](https://homestaynextcore.org),
uma plataforma de reservas em produção que agentes de IA construíram e continuam operando.

[![License: PolyForm Noncommercial](https://img.shields.io/badge/license-PolyForm%20Noncommercial-0293DA.svg)](LICENSE)
[![test](https://github.com/kennetvn/nextcore-skills/actions/workflows/test.yml/badge.svg)](https://github.com/kennetvn/nextcore-skills/actions/workflows/test.yml)
[![Node ≥18](https://img.shields.io/badge/node-%E2%89%A518-16181D.svg)](package.json)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-0293DA.svg)](package.json)
[![Discord](https://img.shields.io/badge/Discord-NextCore%20Community-5865F2?logo=discord&logoColor=white)](https://discord.gg/44kwwBSSae)
[English](README.md) · [Tiếng Việt](README.vi.md) · [Español](README.es.md) · [中文](README.zh.md) · [日本語](README.ja.md)

![slop-check em uma view Laravel: 9 achados, 4 erros (hex fora dos tokens, gradiente roxo padrão, transition all, ícones emoji, dados de exemplo, break-all); token-audit: dois pares texto/fundo abaixo do contraste 4.5:1. Zero dependências, nada é enviado.](docs/demo.svg)

## O que há dentro

| | Para quem | O que faz |
|---|---|---|
| **[nextcore-design](plugins/nextcore-design/README.md)** | quem entrega UI | descobrir e especificar primeiro, desenhar 5 estados × 3 larguras antes do código, um agente crítico separado, construção 1:1, validação; mantém suas cores e fontes |
| **[nextcore-dev](plugins/nextcore-dev/skills/nextcore-dev/SKILL.md)** | backend, full-stack | os campos do design viram contrato de API; auth em toda rota, contada; dinheiro como decimal; correções de dados seguras; um único sistema de jobs |
| **[nextcore-workflow](plugins/nextcore-workflow/skills/nextcore-workflow/SKILL.md)** | quem opera os agentes | diagnóstico antes da terceira correção, evidência antes de «feito», agentes em paralelo sem colisões, trilha de issues e commits no GitHub |
| **[deploy-integration](plugins/deploy-integration/skills/deploy-integration/SKILL.md)** | qualquer agente pedido para fazer deploy | aprende o caminho de deploy do próprio projeto em um `deploy-profile.json` e verifica que ele nunca se afasta do workflow |
| **`nextcore-starter`** | um repo novo no GitHub | regras básicas, comandos slash e git hooks que bloqueiam um commit sem causa e sem medição |
| **11 verificações** | CI, pre-commit, teste de um minuto | `slop-check` · `token-audit` · `design-card` · `design-review` · `spec-check` · `doc-drift` · `third-patch` · `github-bootstrap` · `issue-claim` · `commit-trail` · `deploy-profile-check` |

<p align="center"><a href="https://github.com/kennetvn/nextcore-skills/releases/download/film-demo/nextcore-browser-intro.mp4"><img src="docs/product-film-demo.jpg" width="100%" alt="Feito com product-film: intro do NextCore Browser, 72 s. Clique para assistir."></a><br><sub>Feito com product-film: intro do NextCore Browser, 72 s. Clique para assistir.</sub></p>

Mais sobre cada skill: [docs/skills.md](docs/skills.md). Cada verificação, suas opções e uma saída de exemplo: [docs/tools.md](docs/tools.md).

## Instale com um comando

```bash
# Claude Code — adicione o marketplace e depois os skills que quiser
/plugin marketplace add kennetvn/nextcore-skills
/plugin install nextcore-design@nextcore      # também: nextcore-dev, nextcore-workflow, deploy-integration

# Qualquer agente: meça o projeto (somente leitura) e instale só o que serve
npx -y -p github:kennetvn/nextcore-skills nextcore measure
npx -y -p github:kennetvn/nextcore-skills nextcore all --agent claude   # cursor · codex · gemini · copilot · windsurf · generic

# Um repo novo no GitHub: regras, workflows, comandos slash, git hooks (com --dry-run antes, se quiser)
npx -y -p github:kennetvn/nextcore-skills nextcore-starter
```

**Ou deixe seu agente fazer** — cole isto no Claude Code, Cursor, Codex, Gemini CLI, Copilot ou Windsurf:

```text
Read https://github.com/kennetvn/nextcore-skills/blob/main/AGENTS.md, measure this project,
tell me which skills fit and why, then install those for yourself.
```

Onde ficam os arquivos de cada agente, como atualizar e por onde cada um deve começar: [docs/install.md](docs/install.md). Os comandos de instalação
enviam uma contagem anônima (comando, versão, agente, SO); `NEXTCORE_TELEMETRY=0` desativa — [docs/telemetry.md](docs/telemetry.md).

## Sistemas de design

Sistemas de design prontos vêm dentro do nextcore-design, em `plugins/nextcore-design/systems/<name>/` (tokens, componentes, padrões e um guia
que o agente segue). Suas demos HTML e capturas de 1440 / 390 px ficam em `showcase/<name>/`, fora do plugin, para que a instalação não baixe imagens.
Primeiro sistema: **NextCore Browser · MoonSilver**
([guia passo a passo](plugins/nextcore-design/systems/moonsilver/GUIDE.md) · [demo](showcase/moonsilver/demo/index.html) · nome: [TRADEMARKS.md](TRADEMARKS.md)).

![Moldura do app MoonSilver em 1440 px](showcase/moonsilver/screenshots/app-frame-1440.png)

## Para onde ir depois

| Você quer… | Leia |
|---|---|
| saber se isto serve para o seu projeto | `nextcore measure`, depois [docs/install.md](docs/install.md) |
| o que muda quando um agente segue os skills e de onde vêm os números | [docs/faq.md](docs/faq.md) |
| os incidentes por trás das regras, por camada, área e stack | [cases/](cases/README.md) |
| as regras mantidas quando os agentes rodam sozinhos, entre máquinas e contas de IA | [docs/autopilot-ncb.md](docs/autopilot-ncb.md) |
| avaliar ou instalar como agente de IA | [AGENTS.md](AGENTS.md) |
| o que mudou entre versões | [CHANGELOG.md](CHANGELOG.md) |

## Estrutura do repositório

```text
plugins/<plugin>/          o que é instalado — skills, agentes e os testes do próprio plugin
  nextcore-design/systems/ sistemas de design (tokens, componentes, padrões, guias)
cli/                       nextcore · nextcore-install · nextcore-starter · telemetry (+ tests/)
scripts/                   manutenção do repo: cases-index, gen-demo-svg
showcase/<system>/         demos HTML e capturas — nunca instalados
cases/                     um incidente por arquivo
docs/                      instalação, skills, ferramentas, telemetria, FAQ, autopilot
```

## Contribuir

**Comece por [CONTRIBUTING.md](CONTRIBUTING.md)** — o que aceitamos, onde vai cada tipo de contribuição (caso, regra,
verificação, nota de stack, showcase), como fazê-la passar em `npm test` e o que é fechado. Boas primeiras contribuições:

- rode `slop-check` no seu projeto e reporte o que ele marcar e na verdade estiver certo;
- adicione seu framework às [notas de stack](plugins/nextcore-dev/skills/nextcore-dev/references/stacks.md);
- adicione um caso da sua própria stack em [cases/](cases/README.md) — Laravel, Django, Go e Rails ainda estão vazios;
- usando os skills em algo real? [Adicione seu produto](https://github.com/kennetvn/nextcore-skills/issues/new?template=showcase.yml).

Toda contribuição aceita é creditada no CHANGELOG e ao lado da regra que ela criou
([detalhes](CONTRIBUTING.md#6-how-contributions-are-credited)). Equipes que operam agentes podem deixá-los enviar lições
automaticamente ([lesson loop](plugins/nextcore-workflow/skills/nextcore-workflow/references/lesson-loop.md)).

[![Contributors](https://contrib.rocks/image?repo=kennetvn/nextcore-skills)](https://github.com/kennetvn/nextcore-skills/graphs/contributors)

## Créditos

Escrito com nossas próprias palavras (sem copiar código), com ideias aprendidas destes projetos MIT:
[Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) ·
[Nutlope/hallmark](https://github.com/nutlope/hallmark) ·
[alchaincyf/huashu-design](https://github.com/alchaincyf/huashu-design) ·
[nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) ·
[anthropics/skills](https://github.com/anthropics/skills) `frontend-design`.

## Licença

[PolyForm Noncommercial 1.0.0](LICENSE): grátis para uso pessoal, estudo, pesquisa e fins não comerciais; nada disto precisa de um produto
ou conta da NextCore Ops. Usar para ganhar dinheiro (vender, trocar a marca, serviços pagos, dentro do produto de uma empresa) exige uma
[licença comercial](https://nextcoreops.com/en/contact/). As versões até o commit `5872099` continuam MIT. Nomes e logotipos:
[TRADEMARKS.md](TRADEMARKS.md). Contribuidores: [CLA.md](CLA.md). Veja [NOTICE](NOTICE).
