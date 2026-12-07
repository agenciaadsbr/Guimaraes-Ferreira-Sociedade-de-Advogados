# LP Guimarães & Ferreira Sociedade de Advogados — Golpe do Pix e Motoristas de aplicativo

Site estático (HTML/CSS/JS puro, sem build), no mesmo padrão das demais LPs ADS BR na Vercel (projeto `lp-guimaraes-ferreira`, time ads-br).
Design criado no Claude Design e convertido para este repositório.

| Rota | Arquivo | O que faz |
|---|---|---|
| `/` | `index.html` | LP: Golpe do Pix (principal, critério de prejuízo acima de R$ 5.000) e desbloqueio de contas de motoristas de aplicativo (secundária). Grava 1 visita por carregamento e o lead (nome + WhatsApp + assunto do botão clicado) |
| `/redirect` | `redirect.html` | Página de obrigado. Dispara a conversão (Pixel `Lead`, GA4 `generate_lead`, Google Ads `conversion`, dataLayer `lead_confirmado`) uma vez por lead e abre o WhatsApp após 3 s com mensagem conforme o assunto |
| `/privacidade` | `privacidade.html` | Política de privacidade (LGPD) |
| `/dashboard` | `dashboard.html` | Painel de leads com login (Supabase Auth + RLS) |

## Configuração — edite só `assets/js/config.js`

- `WHATSAPP_NUMBER`: **pendente** (o escritório usa o final 1217). Vazio = a `/redirect` confirma o envio e informa que o escritório vai retornar, sem abrir o WhatsApp.
- `GTM_ID`, `META_PIXEL_ID`, `GA4_ID`, `GOOGLE_ADS_SEND_TO`: vazios. Preenchidos, os scripts carregam sozinhos (nenhum ID fictício no código).
- `SITE` = `guimaraes-ferreira` no Supabase **ADS BR CLIENTES** (`qxhnjzyhtllmtdrcyygi`). Anon key pública: RLS só permite **inserir** em `lp_visits`/`lp_leads`; ler exige login.

## Formulário e dados (Supabase)

- Campos: nome completo e WhatsApp com DDD (celular, 11 dígitos). Todo CTA da página leva ao formulário; os botões do Pix e de motoristas registram o assunto em `servico` (`Golpe do Pix` / `Bloqueio de conta de motorista`).
- `lp_leads`: `site`, `nome`, `whatsapp` (55 + DDD + número), `origem`, `servico`.
- `origem`: `utm_source / utm_medium / utm_campaign` → `meta` (fbclid) → `google` (gclid) → domínio de referência → `direto`.
- O formulário só segue para `/redirect` depois que o Supabase confirma a gravação. Em erro, mostra a mensagem e não redireciona. Nenhum dado pessoal vai na URL.
- Eventos no dataLayer: `cta_clique`, `formulario_inicio`, `formulario_enviado`, `faq_aberta` e, na `/redirect`, `lead_confirmado`.

## Painel `/dashboard`

Usuário `Admin` → `admin@guimaraes-ferreira.adsbr.internal` (Supabase Auth) + linha em `lp_acessos` para o site `guimaraes-ferreira`. Criado em 07/12/2026. A senha não fica no repositório.

## Identidade visual

Símbolo oficial do escritório (`logo-marca.webp` para fundo claro, `logo-marca-dark.webp` para fundo escuro), com o nome em texto ao lado. Paleta derivada da logo: grafite `#2A2829` / `#161516`, vinho `#983134`, vermelho `#EC3137` (detalhes), cinza `#6A6567`, off-white `#F6F4F2`. Tipografia: Manrope (títulos) e Inter (textos).

## Imagens

Fundos gerados por IA (Magnific/Freepik, Flux), com pessoas fictícias; nenhuma representa advogados ou clientes do escritório. Versões `-m.webp` servidas no celular via `srcset`. Parallax nas imagens de fundo (CSS scroll-driven animations, com fallback em JS).

## Conteúdo

Sem promessas de devolução, indenização ou desbloqueio; sem depoimentos, números ou resultados (Provimento 205/2021 do CFOAB). Registro da sociedade: OAB/SP 12.681.

## Pendências do escritório

Número completo do WhatsApp, endereços das três unidades, e-mail institucional, IDs de GTM/Pixel/Google Ads e domínio. Ao definir o domínio, trocar `og:image` para URL absoluta.
