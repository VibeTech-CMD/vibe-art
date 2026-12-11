# Vibe Art — Portfólio & Galeria por Christine Diogo

Site autoral de portfólio e venda de quadros pintados à mão por **Christine Diogo**, construído com **React + Vite + TypeScript + Tailwind CSS** e preparado para publicação gratuita no **Cloudflare Pages** via **GitHub**.

## Recursos Principais
- **Vitrine de 10 obras autorais** com filtros por categoria e layout responsivo.
- **Carrossel de ângulos** por quadro + conceito da artista e nota de interpretação aberta.
- **Conversão direta:** botão para tirar dúvidas no **WhatsApp** com mensagem preenchida e gerador de **Pix (QR Code + Copia e Cola EMV/Banco Central)** com escolha entre **20% (sinal)** e **100% (integral)**.
- **Acesso oculto da Artista (Usuário Mestre):** clique/toque **4 vezes seguidas na logo CD / Vibe Art** (em até 2 segundos) para abrir o login protegido e editar preços, status, textos, obras, WhatsApp e Pix.
- **Security by Default:** cookie de sessão `HttpOnly; Secure; SameSite=Strict` assinado via HMAC-SHA256, verificação de senha em tempo constante, rate limiting no login, validação estrita no servidor e cabeçalhos HTTP/CSP em `public/_headers`.

## Como rodar localmente
```bash
npm install
npm run dev
```

## Como publicar no Cloudflare Pages (via GitHub)
1. Suba este repositório para o **GitHub**.
2. No painel da **Cloudflare** (`Workers & Pages > Create > Pages > Connect to Git`), selecione o repositório `vibe-art`.
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Crie um **KV Namespace** (`Workers & Pages > KV`) chamado `VIBE_ART_KV` e vincule ao projeto Pages em `Settings > Bindings` com o nome `VIBE_ART_KV`.
4. Em `Settings > Environment Variables` (Secrets), configure:
   - `ADMIN_PASSWORD`: senha forte da Christine
   - `SESSION_SECRET`: string aleatória com 32+ caracteres
5. Pronto! O site ficará no ar gratuitamente em `https://vibe-art.pages.dev` (com HTTPS incluso).
