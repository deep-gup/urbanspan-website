import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mpLocations } from '../src/data/mpLocationsData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
const outDir = path.join(distDir, 'seo', 'locations');
const baseUrl = 'https://urbanspaninfra.co.in';

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

fs.mkdirSync(outDir, { recursive: true });

// 1. Generate static crawler HTML for each MP city hub (/locations/:slug)
for (const loc of mpLocations) {
  const canonicalUrl = `${baseUrl}/locations/${loc.slug}`;
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: `Urbanspan Infrastructure — ${loc.city} Steel Distribution Hub`,
      description: loc.metaDescription,
      url: canonicalUrl,
      telephone: '+91-94259-22225',
      email: 'support@urbanspaninfra.co.in',
      image: `${baseUrl}/images/hero_banner.jpg`,
      areaServed: {
        '@type': 'City',
        name: loc.city,
        containedInPlace: { '@type': 'State', name: 'Madhya Pradesh' },
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: '115 Scheme 97, Vanijyak Mandi',
        addressLocality: 'Indore',
        addressRegion: 'Madhya Pradesh',
        postalCode: loc.pincode || '452009',
        addressCountry: 'IN',
      },
    },
    ...(Array.isArray(loc.faqs) && loc.faqs.length > 0
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: loc.faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          },
        ]
      : []),
  ];

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(loc.metaTitle)}</title>
  <meta name="description" content="${esc(loc.metaDescription)}" />
  <meta name="keywords" content="${esc(loc.keywords)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Urbanspan Infrastructure Pvt. Ltd." />
  <meta property="og:title" content="${esc(loc.metaTitle)}" />
  <meta property="og:description" content="${esc(loc.metaDescription)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:image" content="${baseUrl}/images/hero_banner.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(loc.metaTitle)}" />
  <meta name="twitter:description" content="${esc(loc.metaDescription)}" />
  <meta name="twitter:image" content="${baseUrl}/images/hero_banner.jpg" />
  <script type="application/ld+json">${JSON.stringify(structuredData)}</script>
</head>
<body>
  <main>
    <article>
      <h1>${esc(loc.headline)}</h1>
      <p>${esc(loc.subheadline)}</p>
      <p><strong>Region:</strong> ${esc(loc.regionName)} | <strong>Dispatch SLA:</strong> ${esc(loc.dispatchTime)} | <strong>Supply Capability:</strong> ${esc(loc.supplyCapability)}</p>
      ${
        Array.isArray(loc.approvedDepts) && loc.approvedDepts.length
          ? `<section><h2>Approved Government &amp; Infrastructure Bodies</h2><ul>${loc.approvedDepts.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></section>`
          : ''
      }
      ${
        Array.isArray(loc.ongoingProjects) && loc.ongoingProjects.length
          ? `<section><h2>Major Infrastructure Projects Served in ${esc(loc.city)}</h2><ul>${loc.ongoingProjects.map((p) => `<li><strong>${esc(p.name)}:</strong> ${esc(p.role)}</li>`).join('')}</ul></section>`
          : ''
      }
      ${
        Array.isArray(loc.highlights) && loc.highlights.length
          ? `<section><h2>Why Contractors Choose Urbanspan in ${esc(loc.city)}</h2><ul>${loc.highlights.map((h) => `<li><strong>${esc(h.title)}:</strong> ${esc(h.desc)}</li>`).join('')}</ul></section>`
          : ''
      }
      ${
        Array.isArray(loc.faqs) && loc.faqs.length
          ? `<section><h2>Frequently Asked Questions</h2>${loc.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}</section>`
          : ''
      }
    </article>
    <nav aria-label="Urbanspan Madhya Pradesh Hubs">
      <ul>
        <li><a href="${baseUrl}/locations">All Madhya Pradesh Steel Distribution Hubs</a></li>
        <li><a href="${baseUrl}/products">Fe-550D TMT Rebars &amp; Structural Steel Catalog</a></li>
        <li><a href="${baseUrl}/analysis">Live Steel Mandi Rates Today</a></li>
        <li><a href="${baseUrl}/rfq">Request Bulk Steel Quotation for ${esc(loc.city)}</a></li>
      </ul>
    </nav>
  </main>
</body>
</html>`;

  fs.writeFileSync(path.join(outDir, `${loc.slug}.html`), html, 'utf8');
}

// 2. Generate static crawler HTML for /locations directory
const dirTitle = 'Madhya Pradesh Steel Distribution Hubs — Indore, Bhopal, Ujjain, Pithampur & More | Urbanspan Infrastructure Pvt. Ltd.';
const dirDesc = 'Explore Urbanspan Infrastructure primary steel distribution hubs across 10 major cities in Madhya Pradesh: Indore, Pithampur, Bhopal, Ujjain, Dewas, Gwalior, Jabalpur, Ratlam, Sagar, and Singrauli.';
const dirHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(dirTitle)}</title>
  <meta name="description" content="${esc(dirDesc)}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${baseUrl}/locations" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(dirTitle)}" />
  <meta property="og:description" content="${esc(dirDesc)}" />
  <meta property="og:url" content="${baseUrl}/locations" />
  <meta property="og:image" content="${baseUrl}/images/hero_banner.jpg" />
</head>
<body>
  <main>
    <h1>Madhya Pradesh Steel Distribution Hubs</h1>
    <p>${esc(dirDesc)}</p>
    <ul>
      ${mpLocations.map((l) => `<li><a href="${baseUrl}/locations/${esc(l.slug)}"><strong>${esc(l.city)}</strong> — ${esc(l.headline)}</a></li>`).join('\n      ')}
    </ul>
  </main>
</body>
</html>`;

fs.writeFileSync(path.join(outDir, 'index.html'), dirHtml, 'utf8');

// 3. Generate static crawler HTML for Homepage (/) targeted at non-JS AI bots
const homeHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Urbanspan Infrastructure Pvt. Ltd. | Primary Steel Distribution &amp; Industrial Supply</title>
  <meta name="description" content="Urbanspan Infrastructure Private Limited is Central India's premier primary steel distributor &amp; warehousing network in Indore, MP. BIS-certified Fe-550D TMT Rebars, Structural Steel, and live mandi rates." />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="${baseUrl}/" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Urbanspan Infrastructure Pvt. Ltd." />
  <meta property="og:title" content="Urbanspan Infrastructure Pvt. Ltd. | Primary Steel Distribution &amp; Industrial Supply" />
  <meta property="og:description" content="Primary Steel Distribution &amp; Industrial Warehousing Network in Indore, Madhya Pradesh. BIS-certified Fe-550D TMT Rebars &amp; Structural Steel." />
  <meta property="og:url" content="${baseUrl}/" />
  <meta property="og:image" content="${baseUrl}/urbanspan-logo-large.png" />
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "WholesaleStore", "Organization"],
    "name": "Urbanspan Infrastructure Private Limited",
    "alternateName": "Urbanspan Steel",
    "url": "${baseUrl}",
    "telephone": "+91-94259-22225",
    "email": "support@urbanspaninfra.co.in",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "115 Scheme 97, Vanijyak Mandi",
      "addressLocality": "Indore",
      "addressRegion": "Madhya Pradesh",
      "postalCode": "452009",
      "addressCountry": "IN"
    },
    "geo": { "@type": "GeoCoordinates", "latitude": 22.6640369, "longitude": 75.8212843 },
    "areaServed": ["Madhya Pradesh", "Chhattisgarh", "Maharashtra", "Gujarat", "Rajasthan", "Uttar Pradesh"],
    "sameAs": [
      "https://maps.app.goo.gl/Nh5C821QtJ6M79589",
      "https://www.linkedin.com/company/urbanspan-infrastructure"
    ]
  }
  </script>
</head>
<body>
  <main>
    <h1>Urbanspan Infrastructure Private Limited — Primary Steel Distribution &amp; Fe-550D TMT Supply (Indore, MP)</h1>
    <p>Urbanspan Infrastructure Private Limited (A Gupta &amp; Sons Enterprise, 45+ years steel distribution legacy; CIN: U24100MP2023PTC068612) is a primary steel distributor and industrial warehousing network headquartered at 115 Scheme 97, Vanijyak Mandi, Indore, Madhya Pradesh 452009.</p>
    <p><strong>Phone / WhatsApp:</strong> +91 94259 22225 | <strong>Email:</strong> support@urbanspaninfra.co.in | <strong>Hours:</strong> Mon–Sat 09:00–19:00 IST</p>
    <section>
      <h2>Core Steel Products</h2>
      <ul>
        <li><a href="${baseUrl}/products/TMT-SAIL">SAIL TMT (Fe-550D / Fe-500D BIS IS 1786)</a> — Primary integrated-mill TMT rebars (8mm–32mm) with batch MTC.</li>
        <li><a href="${baseUrl}/products/TMT-JINDAL">JINDAL PANTHER TMT (Fe-550D)</a> — Primary blast-furnace TMT bars for heavy infrastructure and RCC.</li>
        <li><a href="${baseUrl}/products/TMT-BHUMIJA">BHUMIJA TMT BARS</a> — Fe-500 / Fe-550 / Fe-550D reinforcement bars across 8mm–32mm.</li>
        <li><a href="${baseUrl}/products/TMT-GK">GK TMT</a> — Real Group BIS-certified Fe-500D / Fe-550D TMT rebars.</li>
        <li><a href="${baseUrl}/products/TMT-ISI">ISI TMT RAIPUR</a> — Raipur secondary rolling mill Fe-550D TMT bars.</li>
        <li><a href="${baseUrl}/products/TMT-SKY">SKYSAIL TMT (Fe-550D)</a> — BIS IS 1786 certified Fe-550D TMT rebars (8mm–32mm).</li>
        <li><a href="${baseUrl}/products">Structural Steel (MS Angles, Channels, Flats, Pipes, Rounds &amp; Squares)</a></li>
      </ul>
    </section>
    <section>
      <h2>Live Steel Mandi Rates &amp; Market Intelligence</h2>
      <ul>
        <li><a href="${baseUrl}/analysis">Live Steel Mandi Rates Today</a> — Spot ₹/MT benchmarks across Indore, Raipur, Mandi Gobindgarh, Jalna &amp; Durgapur.</li>
        <li><a href="${baseUrl}/news">Daily Steel Market News &amp; Insights</a></li>
        <li><a href="${baseUrl}/rfq">Request Wholesale Steel Quotation (RFQ)</a></li>
      </ul>
    </section>
    <section>
      <h2>Madhya Pradesh Regional Distribution Hubs</h2>
      <ul>
        ${mpLocations.map((l) => `<li><a href="${baseUrl}/locations/${esc(l.slug)}">Steel Distributor ${esc(l.city)} — ${esc(l.headline)}</a></li>`).join('\n        ')}
      </ul>
    </section>
  </main>
</body>
</html>`;

fs.writeFileSync(path.join(distDir, 'seo', 'home.html'), homeHtml, 'utf8');
console.log(`Generated ${mpLocations.length + 2} static SEO pages in dist/seo`);
