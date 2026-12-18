# TRAMA — Guia do projeto

Guia único e básico do repositório. A documentação aprofundada de produto, arquitetura, decisões e histórico vive na base de conhecimento externa (`trama-knowledge`), fora deste repositório.

## 1. O que é

TRAMA é uma plataforma acadêmica que organiza projetos, conecta repositórios públicos do GitHub à literatura científica do OpenAlex e apresenta cada conexão com **explicação revisável e evidências literais rastreáveis** dos dois lados.

O objetivo é transformar informação acadêmica fragmentada em contexto navegável: o usuário vê por que uma sugestão foi feita, confere os trechos originais e confirma ou rejeita a relação.

**Status:** MVP local funcional, em workspace compartilhado e sem autenticação multiusuário.

## 2. O que já funciona

- Cadastro e listagem de projetos acadêmicos em `/`.
- Vínculo de múltiplas fontes GitHub a um projeto, com visualização em mapa e lista.
- Descoberta GitHub → OpenAlex com sugestões de artigos, explicações estruturadas em português e evidências preservadas.
- Avaliação humana das sugestões (relevante / não relevante), mantida entre execuções.
- Monitoramento periódico das fontes, avisos de mudança e reanálise.
- Explicações com LLM via Gemini **opt-in** (`DISCOVERY_LLM_ENABLED=true`); sem isso, o sistema usa fallback textual explicitamente rotulado.
- Interface com temas **claro, escuro e sistema**, salvos em `localStorage["trama.theme"]`; atalho na barra superior e página `/configuracoes`.

## 3. Arquitetura

A fila de análises, os leases, os resultados, as avaliações e os avisos de monitoramento ficam no **PostgreSQL**. Não há Redis, Celery ou outro broker. Os handlers HTTP da API fazem apenas transações curtas de banco; coleta externa, busca e geração rodam no worker.

```
┌─────────────┐      ┌─────────────┐      ┌────────────────────────┐
│  web :3000  │ ───▶ │  api :8000  │ ───▶ │ postgres :5432         │
│ Next.js     │ HTTP │ FastAPI     │ SQL  │ pgvector + migrations  │
└─────────────┘      └─────────────┘      │ (001 → 007)            │
                                          └───────────▲────────────┘
                                                      │ leases / fila
                                          ┌───────────┴────────────┐
                                          │ worker (sem porta)     │
                                          │ GitHub · OpenAlex · IA │
                                          └────────────────────────┘
```

## 4. Estrutura do repositório

| Caminho | Conteúdo |
|---|---|
| `apps/web` | Frontend Next.js 14 + TypeScript + Tailwind CSS. |
| `apps/api` | API FastAPI + SQLAlchemy + Alembic e worker (`scripts/discovery_worker.py`). |
| `packages/shared` | Tipos e contratos compartilhados entre frontend e backend. |
| `packages/domain`, `packages/connectors`, `packages/ai` | Abstrações de domínio, conectores e IA. |
| `database/migrations` | Migrations Alembic (`001` a `007`) para PostgreSQL com `pgvector`. |

## 5. Stack

- **Frontend:** Next.js 14.2, React 18, TypeScript, Tailwind CSS, Lucide.
- **Backend:** Python 3.11, FastAPI, Pydantic, SQLAlchemy 2, Alembic.
- **Banco:** PostgreSQL 16 com `pgvector` (`pgvector/pgvector:pg16`).
- **IA:** Google Gemini via SDK, opcional.
- **Infra local:** Docker Compose.

## 6. Como rodar

Pré-requisitos: Docker Engine e Docker Compose.

```sh
cp .env.example .env
docker compose up --build -d postgres api worker web
docker compose logs -f api worker
```

Endereços padrão:

- **Web:** http://localhost:3000
- **API:** http://localhost:8000
- **Health:** http://localhost:8000/health e http://localhost:8000/api/v1/health
- **pgAdmin (opcional):** http://localhost:5050

A API aplica `alembic upgrade head` antes de iniciar. O worker não publica porta e é obrigatório para processar análises e checagens de monitoramento.

> O frontend roda a partir de uma imagem construída. Depois de alterar o código web, reconstrua o serviço com `docker compose up --build -d web` para que o container passe a servir o novo build.

Para encerrar:

```sh
docker compose down
```

### Variáveis importantes

- `NEXT_PUBLIC_API_URL` é embutido no build do frontend. Se mudar o endereço da API, reconstrua o serviço `web`.
- `DISCOVERY_LLM_ENABLED=false` por padrão. Para usar Gemini, defina `DISCOVERY_LLM_ENABLED=true`, `LLM_PROVIDER=gemini`, `LLM_MODEL` e `GEMINI_API_KEY` no ambiente do worker.
- `GITHUB_TOKEN` e `OPENALEX_API_KEY` são opcionais e ampliam limites de cota.
- Portas alternativas podem ser definidas no `.env` (`POSTGRES_PORT`, `API_PORT`, `WEB_PORT`, `PGADMIN_PORT`) junto com `NEXT_PUBLIC_API_URL` e `BACKEND_CORS_ORIGINS` coerentes.

### Execução sem Docker

Com as dependências de `apps/api/requirements.txt` instaladas e um PostgreSQL acessível:

```sh
cd apps/api
python -m alembic upgrade head
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Em outro terminal, com o mesmo `DATABASE_URL`:

```sh
cd apps/api
python -m scripts.discovery_worker
```

Para processar no máximo um job/checagem: `python -m scripts.discovery_worker --once`.

## 7. Testes

**Frontend**, na raiz:

```sh
node --test apps/web/tests/*.test.cjs
cd apps/web && npx tsc --noEmit
cd apps/web && npm run build
```

**Backend**, com um PostgreSQL descartável (nunca o banco de demonstração):

```sh
cd apps/api
pip install -r requirements.txt
TEST_DATABASE_URL="postgresql+psycopg2://usuario:senha@localhost:5432/banco_teste" pytest -q
```

Os testes de integração e de migrations criam schemas exclusivos e exigem um banco isolado.

## 8. Limites atuais

- Fontes suportadas: apenas repositórios públicos do GitHub (metadados + README) cruzados com OpenAlex. Conectores Moodle e UFC ainda não têm implementação real.
- Não há edição/exclusão de projetos nem remoção de fontes pela interface.
- A triagem é lexical e conservadora; não há busca vetorial ativa em `pgvector` nem detecção de relações entre duas fontes do mesmo projeto.
- Acesso local compartilhado, sem autenticação ou isolamento multiusuário.
- O monitor cobre metadados normalizados e README, não a árvore completa de código ou diff de commits.
