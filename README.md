# Controle de Liberação · Marketing Entrego Itaim (GO Itaim)

Sistema web full-stack em **Next.js (App Router) + TypeScript + Tailwind CSS v4 + Supabase (PostgreSQL + Realtime)** desenvolvido para substituir o Google Apps Script legado, pensado para rodar em **TV de sala de operações** e hospedagem no **plano gratuito (Hobby) da Vercel**.

---

## Principais Melhorias vs. Apps Script Legado

1. **Quase 9x menos chamadas à API do DataCrazy:** usa `filter[stages]=todas_etapas` e `take=1000`, reduzindo o sync completo de **~110 requisições** (que geravam erro `429`) para **~13 requisições** (~15–20s), respeitando os headers `X-RateLimit-Remaining` / `X-RateLimit-Reset`.
2. **Tempo Real de Verdade (< 2s na TV):**
   - Endpoint `POST /api/webhooks/datacrazy` recebe eventos da automação do DataCrazy, busca apenas o lead/negócio alterado (~300ms) e grava no Supabase.
   - O **Supabase Realtime** notifica todas as TVs conectadas via WebSocket sem gastar invocations na Vercel.
   - Fallback inteligente em horário comercial (`09:00–18:35` BRT) com lock distribuído no Postgres (múltiplas TVs abertas nunca duplicam chamadas).
3. **Modo TV Profissional (`/tv`):**
   - Layout widescreen `100vh` sem scroll, números tabulares, cursor oculto automaticamente.
   - Carrossel configurável: **Tela 1 (Hoje ao Vivo)** + **Tela 2 (Meta do Mês, Evolução 7 Dias e Funil iFood)**.
   - Auto-paginação da fila *Aguardando Liberação* e celebração visual/sonora opcional quando entra uma nova liberação.
4. **Painel Gerencial Completo (`/`):**
   - Abas: **Hoje** (qualquer data histórica), **Últimos 7 Dias**, **Mensal & Metas** (`DT A ENVIAR` ou `DT 1`), **Leads iFood** (14/30 dias) e **Base de Leads** com filtros e exportação CSV.
   - Edição inline de **Custos** (dia/semana/mês) e **Metas Mensais** salvos no Supabase.
5. **Integração Google Sheets → DataCrazy (`/integracoes`):**
   - Modelo **Push econômico**: um micro-script (~45 linhas) na planilha envia apenas linhas novas para `POST /api/ingest/sheets`.
   - Deduplicação automática por telefone (`+55`) ou conteúdo da linha, normalização, criação/atualização no DataCrazy, histórico completo de envios e botão **Reenviar** para falhas.

---

## Variáveis de Ambiente (Vercel & Local)

Copie `.env.example` para `.env.local` e configure as mesmas variáveis em **Vercel → Project Settings → Environment Variables**:

| Variável | Descrição |
| :--- | :--- |
| `DATACRAZY_API_KEY` | Token Bearer da API do DataCrazy (nunca commitar no Git) |
| `DATACRAZY_API_BASE` | `https://api.g1.datacrazy.io/api/v1` |
| `DATACRAZY_PIPELINE_STATUS_ID` | ID da pipeline Status (`7fee98d6-7ee1-4bf3-a974-9ba9c73a661f`) |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública (`anon` / `publishable`) do Supabase |
| `APP_INTERNAL_SECRET` | Segredo interno correspondente à chave `internal_secret` na tabela `public.app_secrets` |
| `DATACRAZY_WEBHOOK_SECRET` | Segredo usado na URL do webhook do DataCrazy (`?secret=...`) |
| `SHEETS_INGEST_SECRET` | Segredo usado no header `x-webhook-secret` pelo micro-script do Google Sheets |
| `CRON_SECRET` | Segredo usado pela Vercel Cron (`/api/sync`) |

---

## Como Rodar Localmente

```bash
npm install
npm run dev
```

- **Painel Gerencial:** `http://localhost:3000`
- **Modo TV:** `http://localhost:3000/tv`
- **Integrações (Webhook DataCrazy & Google Sheets):** `http://localhost:3000/integracoes`

---

## Deploy na Vercel (Plano Hobby / Grátis)

1. Importe o repositório `Lypezin/cadastro-marketing` na Vercel.
2. Adicione as variáveis de ambiente listadas acima.
3. O arquivo `vercel.json` já está configurado com 1 Cron diário (`50 11 * * 1-6` = 08:50 BRT), 100% dentro do limite do plano Hobby.
4. Após o deploy, acesse `/integracoes` para:
   - Copiar a URL do **Webhook DataCrazy** e colar na Automação do DataCrazy.
   - Configurar a pipeline/etapa de destino e copiar o **micro-script Google Apps Script** para a sua planilha.
