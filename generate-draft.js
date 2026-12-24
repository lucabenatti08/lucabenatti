const fs = require('fs');
const path = require('path');

const API_KEY = process.env.GEMINI_API_KEY;
const TOPIC = process.env.TOPIC || 'Come proteggere lo smartphone dalle truffe';
const CATEGORY = process.env.CATEGORY || 'Sicurezza';

if (!API_KEY) {
  console.error('Errore: GEMINI_API_KEY non trovata.');
  process.exit(1);
}

function toSlug(text) {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function run() {
  const prompt = `Sei l'editor del blog tech italiano "Luca Benatti" (stile chiaro e passo-passo tipo Salvatore Aranzulla).
Scrivi una guida pratica su: "${TOPIC}" (categoria: ${CATEGORY}).
Restituisci SOLO un oggetto JSON valido (senza markdown) con questa struttura:
{
  "title": "Titolo chiaro e diretto",
  "summary": "Riassunto breve di 1-2 frasi per la SEO",
  "content": "Corpo dell'articolo in HTML semplice usando solo <h2>, <p>, <ul>, <li>, <strong> e <div class=\\"box-tip\\"><strong>Consiglio:</strong> ...</div>"
}
Non inventare URL o statistiche false.`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    }
  );

  if (!res.ok) {
    throw new Error(`Errore API Gemini: ${res.status} ${await res.text()}`);
  }

  const data = await res.json();
  const rawText = data.candidates[0].content.parts[0].text;
  const article = JSON.parse(rawText);

  const filePath = path.join(__dirname, 'content', 'articles.json');
  const list = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  const newEntry = {
    slug: toSlug(article.title),
    title: article.title,
    category: CATEGORY,
    summary: article.summary,
    status: 'draft',
    date: new Date().toISOString().slice(0, 10),
    content: article.content
  };

  list.unshift(newEntry);
  fs.writeFileSync(filePath, JSON.stringify(list, null, 2), 'utf8');
  console.log(`Bozza creata: ${newEntry.slug}`);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
