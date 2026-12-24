const fs = require('fs');
const path = require('path');

const SITE_URL = 'https://www.lucabenatti.it'; // <-- Cambia con il tuo URL reale
const SITE_NAME = 'Luca Benatti';

const articlesPath = path.join(__dirname, 'content', 'articles.json');
const articlesDir = path.join(__dirname, 'articoli');

if (!fs.existsSync(articlesDir)) fs.mkdirSync(articlesDir, { recursive: true });

const allArticles = JSON.parse(fs.readFileSync(articlesPath, 'utf8'));
const published = allArticles
  .filter(a => a.status === 'published')
  .sort((a, b) => b.date.localeCompare(a.date));

function layout({ title, description, canonicalPath, bodyHtml, isSubdir = false, jsonLd = null }) {
  const prefix = isSubdir ? '../' : './';
  const canonical = `${SITE_URL}${canonicalPath}`;
  const schemaTag = jsonLd
    ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
    : '';

  return `<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <meta name="description" content="${description.replace(/"/g, '&quot;')}" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:title" content="${title.replace(/"/g, '&quot;')}" />
  <meta property="og:description" content="${description.replace(/"/g, '&quot;')}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="${canonical}" />
  <link rel="stylesheet" href="${prefix}assets/style.css" />
  ${schemaTag}
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2628595047102731"
     crossorigin="anonymous"></script>
</head>
<body>
  <header>
    <div class="nav-wrap">
      <a class="brand" href="${prefix}index.html">
        <span class="brand-badge">LB</span>
        <span>${SITE_NAME}</span>
      </a>
      <nav>
        <a href="${prefix}index.html">Home</a>
        <a href="${prefix}guide.html">Guide Tech</a>
        <a href="${prefix}chi-siamo.html">Chi Siamo</a>
        <a href="${prefix}contatti.html">Contatti</a>
        <a href="${prefix}privacy.html">Privacy & Cookie</a>
      </nav>
    </div>
  </header>

  <main class="container">
    <div class="ad-slot ad-leaderboard">
      <div><strong>Spazio Google AdSense (Leaderboard 728×90 / Responsive)</strong></div>
    </div>
    ${bodyHtml}
  </main>

  <footer>
    <div class="footer-inner">
      <div>© ${new Date().getFullYear()} <strong>${SITE_NAME}</strong> — Guide Tech semplici per tutti.</div>
      <div style="display:flex; gap:16px; flex-wrap:wrap;">
        <a href="${prefix}chi-siamo.html">Chi Siamo</a>
        <a href="${prefix}contatti.html">Contatti</a>
        <a href="${prefix}privacy.html">Privacy & Cookie</a>
        <a href="${prefix}sitemap.xml">Sitemap</a>
      </div>
    </div>
  </footer>
</body>
</html>`;
}

function renderCards(list, prefix = './') {
  return `<div class="grid">
    ${list.map(a => `
      <a class="card" href="${prefix}articoli/${a.slug}.html">
        <span class="tag">${a.category}</span>
        <h3>${a.title}</h3>
        <p>${a.summary}</p>
        <div class="meta">Pubblicato il ${a.date}</div>
      </a>
    `).join('')}
  </div>`;
}

// 1. Pagine articolo HTML reali
published.forEach(a => {
  const canonicalPath = `/articoli/${a.slug}.html`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.summary,
    datePublished: a.date,
    dateModified: a.date,
    author: { '@type': 'Person', name: SITE_NAME },
    mainEntityOfPage: `${SITE_URL}${canonicalPath}`
  };

  const bodyHtml = `
    <p><a href="../index.html">← Torna alle guide</a></p>
    <div class="layout-2col">
      <article class="panel">
        <span class="tag">${a.category}</span>
        <h1 style="margin:10px 0 6px;">${a.title}</h1>
        <p style="color:var(--muted); margin-top:0;">${a.summary} • Aggiornato il ${a.date}</p>
        <hr style="border:0; border-top:1px solid var(--border); margin:16px 0;" />
        ${a.content}
        <div class="ad-slot ad-inarticle">
          <div><strong>Spazio Google AdSense In-Article</strong></div>
        </div>
      </article>
      <aside>
        <div class="ad-slot ad-sidebar">
          <div><strong>Spazio Google AdSense Sidebar (300×250)</strong></div>
        </div>
      </aside>
    </div>
  `;

  fs.writeFileSync(
    path.join(articlesDir, `${a.slug}.html`),
    layout({
      title: `${a.title} — ${SITE_NAME}`,
      description: a.summary,
      canonicalPath,
      bodyHtml,
      isSubdir: true,
      jsonLd
    }),
    'utf8'
  );
});

// 2. index.html
fs.writeFileSync(
  path.join(__dirname, 'index.html'),
  layout({
    title: `${SITE_NAME} — Guide Tech semplici per tutti`,
    description: 'Guide pratiche su smartphone, PC Windows, sicurezza online e app di ogni giorno, scritte in modo semplice.',
    canonicalPath: '/',
    bodyHtml: `
      <div class="hero">
        <h1>Tecnologia spiegata semplice, passo dopo passo</h1>
        <p>Guide pratiche su smartphone, PC Windows, sicurezza online e app. Bozze assistite dall'AI, controllate e pubblicate da ${SITE_NAME}.</p>
      </div>
      <div class="layout-2col">
        <div>
          <h2>Ultime guide pubblicate</h2>
          ${renderCards(published, './')}
        </div>
        <aside>
          <div class="ad-slot ad-sidebar">
            <div><strong>Spazio Google AdSense Sidebar (300×250)</strong></div>
          </div>
        </aside>
      </div>
    `
  }),
  'utf8'
);

// 3. Pagine istituzionali
fs.writeFileSync(path.join(__dirname, 'guide.html'), layout({
  title: `Tutte le Guide Tech — ${SITE_NAME}`,
  description: `Elenco completo di tutte le guide tecnologiche pubblicate su ${SITE_NAME}.`,
  canonicalPath: '/guide.html',
  bodyHtml: `<h1>Tutte le Guide Tech</h1>${renderCards(published, './')}`
}), 'utf8');

fs.writeFileSync(path.join(__dirname, 'chi-siamo.html'), layout({
  title: `Chi Siamo — ${SITE_NAME}`,
  description: `Scopri come nascono le guide tecnologiche di ${SITE_NAME}.`,
  canonicalPath: '/chi-siamo.html',
  bodyHtml: `<div class="panel"><h1>Chi Siamo</h1><p><strong>${SITE_NAME}</strong> rende semplici i problemi quotidiani di smartphone, computer e sicurezza. L'AI aiuta a preparare le bozze, ma ogni guida viene verificata e pubblicata manualmente.</p></div>`
}), 'utf8');

fs.writeFileSync(path.join(__dirname, 'contatti.html'), layout({
  title: `Contatti — ${SITE_NAME}`,
  description: `Contatta la redazione di ${SITE_NAME}.`,
  canonicalPath: '/contatti.html',
  bodyHtml: `<div class="panel"><h1>Contatti</h1><p>Per segnalazioni o richieste editoriali puoi inserire qui la tua email di contatto (es. <code>info@lucabenatti.it</code>).</p></div>`
}), 'utf8');

fs.writeFileSync(path.join(__dirname, 'privacy.html'), layout({
  title: `Privacy & Cookie Policy — ${SITE_NAME}`,
  description: `Informativa Privacy e gestione Cookie del blog ${SITE_NAME}.`,
  canonicalPath: '/privacy.html',
  bodyHtml: `<div class="panel"><h1>Privacy & Cookie Policy</h1><p>Questo sito utilizza Google AdSense e un messaggio di consenso GDPR certificato (CMP di Google AdSense) per la gestione dei cookie pubblicitari.</p></div>`
}), 'utf8');

// 4. sitemap.xml
const staticUrls = ['/', '/guide.html', '/chi-siamo.html', '/contatti.html', '/privacy.html'];
const sitemapItems = [
  ...staticUrls.map(u => `<url><loc>${SITE_URL}${u}</loc></url>`),
  ...published.map(a => `<url><loc>${SITE_URL}/articoli/${a.slug}.html</loc><lastmod>${a.date}</lastmod></url>`)
].join('\n  ');

fs.writeFileSync(
  path.join(__dirname, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${sitemapItems}\n</urlset>\n`,
  'utf8'
);

// 5. robots.txt
fs.writeFileSync(
  path.join(__dirname, 'robots.txt'),
  `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`,
  'utf8'
);

console.log(`Build completata: ${published.length} articoli generati + sitemap.xml aggiornata.`);
