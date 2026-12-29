# Gabi Depil — Sistema Web, PWA, Capacitor & VPS

Sistema completo de agendamento online, gestão de serviços/preços, avisos, Pix manual e automação de WhatsApp (Evolution API) para a **Gabi Depil** (Massaranduba, Salvador - BA).

## Acesso ao Painel Admin (Demonstração)

- **URL:** `https://gabidepil.genioplay.com.br/admin`
- **E-mail:** `admin@gabidepil.com.br`
- **Senha:** `GabiDepil@2026`

> **Atenção:** credenciais temporárias de demonstração. Altere a senha em `/admin → Equipe` (ou via variáveis de ambiente) antes da operação definitiva.

## Atualização do painel

Em um banco existente, execute `npm run db:content` e `npm run prisma:generate` antes de iniciar a nova versão. O primeiro comando cria apenas a tabela de conteúdo. Em uma instalação nova, o esquema completo já inclui essa tabela. Para instalações com políticas RLS, aplique `npm run db:rls` depois de criar as tabelas. Configure `SESSION_SECRET` em produção. As sessões anteriores precisam de novo login.

| Área | Operação |
| --- | --- |
| Agenda | Criar e remarcar horários, acompanhar pagamentos, registrar anotações e bloquear períodos |
| Serviços | Criar categorias, ordenar ou pausar grupos, cadastrar fotos, preços e duração |
| Clientes | Cadastrar contatos, pesquisar e atualizar fichas e notas privadas |
| Financeiro | Consultar pagamentos e manter entradas e despesas manuais |
| Cursos | Cadastrar turmas, controlar publicação e acompanhar interessados |
| WhatsApp | Conferir o histórico recente por estado de envio |
| Site | Publicar textos, fotos, tratamentos e perguntas frequentes |
| Avaliações | Cadastrar depoimentos autorizados, ordenar, ocultar ou excluir |
| Equipe | Criar e suspender contas, redefinir senhas e alterar perfis |
| Configurações | Ajustar horários, intervalos, aviso, contatos, links, Pix e envio automático |

O perfil Equipe usa a agenda, inclusive pagamentos dos atendimentos e bloqueios. As demais áreas são administrativas. Salvar alterações na conta invalida as sessões dela. A própria conta administrativa não pode ser suspensa ou rebaixada pelo titular.

A agenda pública depende de serviços ativos em categorias visíveis. Valores de exemplo não são cadastrados automaticamente. O financeiro considera recebidos os atendimentos marcados como pagos e não cancelados. Evite repetir esse valor como entrada manual.

Fotos do editor usam o armazenamento persistente de `public/uploads`. As alterações editoriais aparecem no site após publicar. Credenciais, servidor, backups e integrações externas continuam sendo configurações de infraestrutura.

## Stack
- **Frontend & Backend:** Next.js 15 (App Router, TypeScript, Tailwind CSS v4)
- **ORM & Banco:** Prisma 6 + PostgreSQL 16 (com Row Level Security em `prisma/rls.sql`)
- **Auth `/admin`:** Sessão JWT HTTP-only (`jose`) + hash `bcryptjs`
- **Mobile:** PWA (`manifest.webmanifest` + `sw.js`) + Capacitor (`capacitor.config.ts`)
- **WhatsApp:** Evolution API (envio automático) + fallback `wa.me` (1 clique)
- **VPS:** Docker Compose (`caddy`, `web`, `postgres`, `redis`, `evolution-api`, `cron`)

## Como rodar localmente
1. Copie `.env.example` para `.env` e ajuste `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Gere o client do Prisma, aplique o schema, o RLS e o seed inicial:
   ```bash
   npm run prisma:generate
   npm run prisma:push
   npm run db:rls
   npm run prisma:seed
   ```
   > **Obs.:** o seed cria as categorias, os horários reais de funcionamento, as avaliações 5,0★ do Google, o Curso VIP e o acesso admin — **sem inventar preços**. A própria cliente cadastra e edita os serviços e preços em `/admin`.
4. Suba o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
5. Acesse:
   - Site público: `http://localhost:3000`
   - Painel admin: `http://localhost:3000/admin`

## Deploy na VPS (Docker Compose)
1. Envie o repositório para a VPS e crie o `.env` a partir de `.env.example`.
2. Suba os containers:
   ```bash
   docker compose up -d --build
   ```
3. Aplique o schema e o seed no container `web`:
   ```bash
   docker compose exec web npx prisma db push
   docker compose exec web npm run db:rls
   docker compose exec web npx tsx prisma/seed.ts
   ```
4. O serviço `cron` chama `/api/internal/cron/reminders` a cada 5 minutos usando `CRON_SECRET` para disparar lembretes automáticos (24h e 2h antes) quando a opção estiver ativada em `/admin → Avisos & Configurações`.

## Capacitor (Android / iOS)
O arquivo `capacitor.config.ts` aponta para `NEXT_PUBLIC_SITE_URL` em HTTPS na VPS, preservando SSR, APIs e atualizações instantâneas sem precisar republicar na loja.
