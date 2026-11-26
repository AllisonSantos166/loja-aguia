# Center Águia — site

Site institucional da Center Águia Materiais de Construção (Estrada da Cumbica, 11B — Jd. Aracati / Cidade Ipava, São Paulo).

É **HTML, CSS e JS puros**: não precisa de framework, banco ou instalação para o site funcionar. O único "build" copia os arquivos para a pasta publicada.

## Estrutura

```
index.html                 home (hero, loja, categorias, marcas, entregas, localização,
                           calculadoras, diferenciais, dúvidas, contato)
404.html                   página de erro
pages/
  privacidade.html         política de privacidade
  termos.html              termos de uso
  categorias/              10 páginas de categoria (uma por produto)
assets/
  css/style.css            todos os estilos (cores em :root no topo)
  js/script.js             carrossel, calculadoras, lista de orçamento, cookies, medição
  fonts/                   fontes locais (woff2 + fonts.css)
  img/                     fachada, equipe, entrega, logos, og-cover, favicons
  img/categorias/          fotos dos produtos (webp)
deploy/
  worker.js                worker de borda (301 de www, .html → sem extensão, 404)
  manifest.json            manifesto de publicação (aponta para deploy/public)
tools/
  build.js                 monta deploy/public
  check-links.js           confere links, imagens, âncoras e ids repetidos
_headers                   cache e cabeçalhos de segurança
sitemap.xml, robots.txt, site.webmanifest
```

## Ver o site localmente

```bash
python3 -m http.server 3000
# abrir http://localhost:3000
```

O host de produção serve `/pages/privacidade` sem `.html`. Em servidor local simples, use `/pages/privacidade.html`.

## Antes de publicar

```bash
node tools/check-links.js   # links, imagens e âncoras quebradas
node tools/build.js         # monta deploy/public
```

Depois publique o conteúdo de `deploy/public` com o worker de `deploy/worker.js` (o `deploy/manifest.json` já aponta para essa pasta).

## Onde editar o quê

| Quero mudar | Arquivo |
| --- | --- |
| Textos da home, preços de contato, FAQ | `index.html` |
| Descrição de uma categoria | `pages/categorias/<categoria>.html` |
| Cores, tipografia, espaçamentos | `assets/css/style.css` (`:root`) |
| Carrossel, calculadoras, lista de orçamento | `assets/js/script.js` |
| Horário de funcionamento e feriados | `assets/js/script.js` (`SCHEDULE` e `CLOSURES`) |
| WhatsApp e telefone | buscar por `94784-2033` e `5517-1250` em `index.html` e em `pages/` |

## Fotos

- Formato: `.webp` (as páginas também usam `.jpg` só no compartilhamento social).
- Tamanho ideal: 1200 a 1600 px no lado maior. Fotos abaixo de 800 px ficam moles em tela retina.
- Toda imagem precisa de `alt` descritivo, `width` e `height` (evita o layout pular ao carregar).
- Foto de produto novo: coloque em `assets/img/categorias/` e troque o `src` na página da categoria e no card da home.

## Medição (Google Analytics 4)

Em `assets/js/script.js`, preencha:

```js
var GA4_ID = "G-XXXXXXXXXX";
```

O script só carrega o GA depois do aceite de cookies de análise. Os eventos abaixo já estão prontos e aparecem no GA4 quando o ID existir:

`whatsapp_click`, `phone_click`, `route_click`, `generate_lead`, `quote_add`, `quote_send`, `photo_zoom`, `cookie_consent`.

## Pendências que dependem da loja

- [ ] Criar a propriedade GA4 e colar o ID (item acima).
- [ ] Enviar 3 a 6 avaliações reais do Google para a seção de prova social (não existe ainda).
- [ ] Fotos em resolução maior, direto do celular (as atuais vêm de 720 px).
- [ ] Prazo real de entrega por região (hoje o site diz "confirmado no orçamento").
- [ ] Confirmar as marcas listadas em cada página de categoria.
- [ ] Definir se haverá bloco com o Instagram (`@centeraguia1`) e quais fotos usar.
