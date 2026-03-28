# WS Shop — Mini E-commerce

Mini e-commerce fullstack com catálogo de produtos e carrinho de compras, desenvolvido como teste técnico para a Wise Sales. Aplicação com backend em Python (FastAPI) e frontend em React (Vite), com banco PostgreSQL.

## Funcionalidades implementadas

### Backend
- Catálogo de produtos com filtro por categoria
- Carrinho de compras completo (adicionar, atualizar, remover itens)
- Sistema de cupons de desconto (percentual e valor fixo)
- Validações de estoque, expiração de cupom e regras de negócio
- Documentação automática da API via OpenAPI (Swagger UI + ReDoc)
- Arquitetura N-layered (routes → services → repositories)
- Connection pooling com psycopg2 ThreadedConnectionPool
- Migrações de banco com Alembic

### Frontend
- Catálogo com grid responsivo e filtros por categoria
- Skeleton loading durante carregamento de dados
- Carrinho com controles de quantidade e feedback visual
- Aplicação e remoção de cupons de desconto
- Badge de estoque (fora de estoque, últimas unidades)
- Atualização otimista na interface
- Identidade visual inspirada na Wise Sales

### Diferenciais
- Container + Bundle dinâmico (Vanilla JS carregando bundle React)
- Docker Compose completo (db + backend + frontend)
- CI/CD com GitHub Actions (lint + testes com cobertura)
- Testes com cobertura >= 80% no backend e suite completa no frontend

## Tecnologias utilizadas e por quê

| Tecnologia | Motivo |
|---|---|
| **FastAPI** | Framework moderno, async-ready, com validação automática via Pydantic e documentação OpenAPI nativa. Mais performático que Flask para APIs REST. |
| **psycopg2 raw SQL** | Controle total sobre as queries, sem overhead de ORM. ThreadedConnectionPool para reutilização eficiente de conexões. |
| **Alembic** | Padrão da indústria para migrações em Python, mesmo sem SQLAlchemy models. Permite versionamento do schema de forma declarativa. |
| **Pydantic** | Validação e serialização de dados com type hints nativos. Integrado ao FastAPI para validação automática de requests/responses. |
| **React 18 + Vite** | Vite oferece HMR instantâneo e builds rápidos. React 18 com hooks e Context API cobre todas as necessidades sem overhead. |
| **Tailwind CSS** | Utility-first CSS permite construir UI customizada rapidamente sem CSS modules ou styled-components. Resultado final é mais leve. |
| **Context API** | Para o escopo deste projeto, Context + useReducer/useState é suficiente. Zustand ou Redux seriam over-engineering para um carrinho simples. |
| **Vitest** | Compatível nativamente com Vite, mesma config, setup mínimo. Mais rápido que Jest para projetos Vite. |
| **Ruff** | Linter Python extremamente rápido (escrito em Rust), substitui flake8/isort/black num único tool. |

## Instalação e execução

### Opção 1: Docker Compose (recomendado)

```bash
cp .env.example .env
docker compose up --build
```

Acesse:
- Frontend: http://localhost:3000
- API Docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Opção 2: Manual

**Pré-requisitos:** Python 3.11+, Node 18+, PostgreSQL rodando (via `docker compose up db`)

**Backend:**
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cd .. && cp .env.example .env
cd backend && uvicorn src.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**Testes:**
```bash
cd backend && pytest tests/ --cov=src --cov-fail-under=80
cd frontend && npx vitest run
```

## Decisões técnicas relevantes

**Arquitetura N-layered:** Separação clara entre routes (HTTP), services (regras de negócio) e repositories (acesso a dados). Cada camada tem responsabilidade única, facilitando testes unitários — os services podem ser testados com mocks dos repositories sem precisar de banco real.

**Connection pooling:** ThreadedConnectionPool do psycopg2 com context manager garante que conexões são reutilizadas e devolvidas ao pool corretamente, mesmo em caso de exceção. Pool inicializado no lifespan do FastAPI.

**Cupom em memória:** O estado do cupom aplicado é mantido em memória no service (não persistido no banco). Decisão pragmática para o escopo do projeto — em produção, seria uma coluna na tabela de sessão/carrinho.

**Atualização otimista no frontend:** Ao alterar quantidade no carrinho, a UI atualiza imediatamente e reverte se a API retornar erro. Melhora a percepção de velocidade sem sacrificar consistência.

**Container + Bundle dinâmico:** O arquivo `frontend/container/index.html` é um shell Vanilla JS que carrega o bundle React em runtime. Em desenvolvimento, aponta para o Vite dev server; em produção, lê o manifest.json e carrega o bundle correto. Simula um cenário real onde um container leve orquestra micro-frontends hospedados em CDN.

## O que faria diferente com mais tempo

- **Testes e2e com Playwright:** Cobrir fluxos completos (adicionar produto → aplicar cupom → verificar total) em browser real
- **Circuit breaker no connection pool:** Fallback gracioso quando o banco estiver indisponível, com retry exponencial
- **Lazy loading de imagens:** Intersection Observer para carregar imagens apenas quando visíveis no viewport
- **Paginação no catálogo:** Cursor-based pagination para escalar com catálogos grandes
- **Cache de produtos:** Redis ou cache in-memory com TTL para reduzir queries ao banco em dados que mudam pouco
- **Tratamento de concorrência no estoque:** SELECT FOR UPDATE ou optimistic locking para evitar race conditions em estoque
- **Autenticação:** JWT com refresh tokens para identificar usuários e persistir carrinhos por sessão
- **Toast notifications:** Sistema de notificações mais robusto com fila e auto-dismiss
- **Acessibilidade (a11y):** Aria labels completos, navegação por teclado, contraste WCAG AA
- **Monitoramento:** Sentry para error tracking, métricas de performance com OpenTelemetry
