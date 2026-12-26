<p align="center"><img src="docs/hero.svg" width="100%" alt="nextcore-skills — agentes de IA que entregan UI y APIs que aguantan. Skills y comprobaciones sin dependencias aprendidas en un producto real: design, dev, workflow."></p>

> Traducción al español de [README.md](README.md). Los comandos, nombres de archivo y números son idénticos al original; solo se tradujo la prosa. Se agradece la revisión de un hablante nativo.

Cuatro skills que sigue un agente de programación con IA — **design**, **dev**, **workflow**, **deploy** — un **starter** que
prepara un repositorio para agentes con un solo comando, y once comprobaciones pequeñas que puedes ejecutar en tu propio
proyecto en un minuto: Next.js, Laravel, PHP plano, Django, Rails, Vue, cualquier cosa que renderice HTML. Aprendido en
[homestaynextcore.org](https://homestaynextcore.org), una plataforma de reservas en producción que agentes de IA construyeron y siguen operando.

[![License: PolyForm Noncommercial](https://img.shields.io/badge/license-PolyForm%20Noncommercial-0293DA.svg)](LICENSE)
[![test](https://github.com/kennetvn/nextcore-skills/actions/workflows/test.yml/badge.svg)](https://github.com/kennetvn/nextcore-skills/actions/workflows/test.yml)
[![Node ≥18](https://img.shields.io/badge/node-%E2%89%A518-16181D.svg)](package.json)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-0293DA.svg)](package.json)
[![Discord](https://img.shields.io/badge/Discord-NextCore%20Community-5865F2?logo=discord&logoColor=white)](https://discord.gg/44kwwBSSae)
[English](README.md) · [Tiếng Việt](README.vi.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Português](README.pt.md)

![slop-check sobre una vista de Laravel: 9 hallazgos, 4 errores (hex fuera de los tokens, degradado morado por defecto, transition all, iconos emoji, datos de relleno, break-all); token-audit: dos pares texto/fondo por debajo del contraste 4.5:1. Sin dependencias, no se envía nada.](docs/demo.svg)

## Qué incluye

| | Para quién | Qué hace |
|---|---|---|
| **[nextcore-design](plugins/nextcore-design/README.md)** | quien entrega UI | descubrir y especificar primero, dibujar 5 estados × 3 anchos antes del código, un agente crítico aparte, una construcción 1:1, validación; conserva tus colores y fuentes |
| **[nextcore-dev](plugins/nextcore-dev/skills/nextcore-dev/SKILL.md)** | backend, full-stack | los campos del diseño se vuelven contrato de API; auth en cada ruta, contada; dinero como decimales; correcciones de datos seguras; un solo sistema de jobs |
| **[nextcore-workflow](plugins/nextcore-workflow/skills/nextcore-workflow/SKILL.md)** | quien dirige a los agentes | diagnóstico antes del tercer arreglo, evidencia antes de «hecho», agentes en paralelo sin choques, rastro de issues y commits en GitHub |
| **[deploy-integration](plugins/deploy-integration/skills/deploy-integration/SKILL.md)** | todo agente al que se pide desplegar | aprende el camino de despliegue del propio proyecto en un `deploy-profile.json` y comprueba que nunca se desvíe del workflow |
| **`nextcore-starter`** | un repo nuevo en GitHub | reglas base, comandos slash y git hooks que bloquean un commit sin su causa y su medición |
| **11 comprobaciones** | CI, pre-commit, prueba de un minuto | `slop-check` · `token-audit` · `design-card` · `design-review` · `spec-check` · `doc-drift` · `third-patch` · `github-bootstrap` · `issue-claim` · `commit-trail` · `deploy-profile-check` |

<p align="center"><a href="https://github.com/kennetvn/nextcore-skills/releases/download/film-demo/nextcore-browser-intro.mp4"><img src="docs/product-film-demo.jpg" width="100%" alt="Hecho con product-film: intro de NextCore Browser, 72 s. Haz clic para verlo."></a><br><sub>Hecho con product-film: intro de NextCore Browser, 72 s. Haz clic para verlo.</sub></p>

Más sobre cada skill: [docs/skills.md](docs/skills.md). Cada comprobación, sus opciones y una salida de ejemplo: [docs/tools.md](docs/tools.md).

## Instalar con un comando

```bash
# Claude Code — añade el marketplace y luego los skills que quieras
/plugin marketplace add kennetvn/nextcore-skills
/plugin install nextcore-design@nextcore      # también: nextcore-dev, nextcore-workflow, deploy-integration

# Cualquier agente: mide el proyecto (solo lectura) e instala solo lo que encaja
npx -y -p github:kennetvn/nextcore-skills nextcore measure
npx -y -p github:kennetvn/nextcore-skills nextcore all --agent claude   # cursor · codex · gemini · copilot · windsurf · generic

# Un repo nuevo en GitHub: reglas, workflows, comandos slash, git hooks (con --dry-run primero si quieres)
npx -y -p github:kennetvn/nextcore-skills nextcore-starter
```

**O deja que tu agente lo haga** — pega esto en Claude Code, Cursor, Codex, Gemini CLI, Copilot o Windsurf:

```text
Read https://github.com/kennetvn/nextcore-skills/blob/main/AGENTS.md, measure this project,
tell me which skills fit and why, then install those for yourself.
```

Dónde va el archivo de cada agente, cómo actualizar y por dónde empezar: [docs/install.md](docs/install.md). Los comandos de
instalación envían un solo conteo anónimo (comando, versión, agente, SO); `NEXTCORE_TELEMETRY=0` lo desactiva — [docs/telemetry.md](docs/telemetry.md).

## Sistemas de diseño

Los sistemas de diseño listos para usar viajan dentro de nextcore-design, en `plugins/nextcore-design/systems/<name>/` (tokens,
componentes, patrones y una guía que sigue el agente). Sus demos HTML y capturas de 1440 / 390 px están en
`showcase/<name>/`, fuera del plugin, para que instalar no descargue imágenes. Primer sistema: **NextCore Browser · MoonSilver**
([guía paso a paso](plugins/nextcore-design/systems/moonsilver/GUIDE.md) · [demo](showcase/moonsilver/demo/index.html) · nombre: [TRADEMARKS.md](TRADEMARKS.md)).

![Marco de la app MoonSilver a 1440 px](showcase/moonsilver/screenshots/app-frame-1440.png)

## A dónde ir después

| Quieres… | Lee |
|---|---|
| saber si esto encaja en tu proyecto | `nextcore measure`, luego [docs/install.md](docs/install.md) |
| qué cambia cuando un agente sigue los skills y de dónde salen los números | [docs/faq.md](docs/faq.md) |
| los incidentes detrás de las reglas, por capa, área y stack | [cases/](cases/README.md) |
| las reglas que se mantienen cuando los agentes corren solos, entre máquinas y cuentas de IA | [docs/autopilot-ncb.md](docs/autopilot-ncb.md) |
| evaluar o instalar como agente de IA | [AGENTS.md](AGENTS.md) |
| qué cambió entre versiones | [CHANGELOG.md](CHANGELOG.md) |

## Estructura del repositorio

```text
plugins/<plugin>/          lo que se instala — skills, agentes y los tests propios del plugin
  nextcore-design/systems/ sistemas de diseño (tokens, componentes, patrones, guías)
cli/                       nextcore · nextcore-install · nextcore-starter · telemetry (+ tests/)
scripts/                   mantenimiento del repo: cases-index, gen-demo-svg
showcase/<system>/         demos HTML y capturas — nunca se instalan
cases/                     un incidente por archivo
docs/                      instalación, skills, herramientas, telemetría, FAQ, autopilot
```

## Contribuir

**Empieza por [CONTRIBUTING.md](CONTRIBUTING.md)** — qué aceptamos, dónde va cada tipo de contribución (caso, regla,
comprobación, nota de stack, showcase), cómo hacer que pase `npm test` y qué se cierra. Buenas primeras contribuciones:

- ejecuta `slop-check` en tu proyecto y reporta lo que marque y en realidad esté bien;
- añade tu framework a las [notas de stack](plugins/nextcore-dev/skills/nextcore-dev/references/stacks.md);
- añade un caso de tu propio stack a [cases/](cases/README.md) — Laravel, Django, Go y Rails siguen vacíos;
- ¿usas los skills en algo real? [Añade tu producto](https://github.com/kennetvn/nextcore-skills/issues/new?template=showcase.yml).

Toda contribución aceptada se acredita en el CHANGELOG y junto a la regla que creó
([detalles](CONTRIBUTING.md#6-how-contributions-are-credited)). Los equipos que operan agentes pueden dejar que estos envíen lecciones
automáticamente ([lesson loop](plugins/nextcore-workflow/skills/nextcore-workflow/references/lesson-loop.md)).

[![Contributors](https://contrib.rocks/image?repo=kennetvn/nextcore-skills)](https://github.com/kennetvn/nextcore-skills/graphs/contributors)

## Créditos

Escrito con nuestras propias palabras (sin copiar código), con ideas aprendidas de estos proyectos MIT:
[Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) ·
[Nutlope/hallmark](https://github.com/nutlope/hallmark) ·
[alchaincyf/huashu-design](https://github.com/alchaincyf/huashu-design) ·
[nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) ·
[anthropics/skills](https://github.com/anthropics/skills) `frontend-design`.

## Licencia

[PolyForm Noncommercial 1.0.0](LICENSE): gratis para uso personal, estudio, investigación y fines no comerciales; nada de esto
necesita un producto o cuenta de NextCore Ops. Usarlo para ganar dinero (vender, cambiar la marca, servicios de pago, dentro del producto de una empresa)
requiere una [licencia comercial](https://nextcoreops.com/en/contact/). Las versiones hasta el commit `5872099` siguen siendo MIT. Nombres y
logotipos: [TRADEMARKS.md](TRADEMARKS.md). Colaboradores: [CLA.md](CLA.md). Ver [NOTICE](NOTICE).
