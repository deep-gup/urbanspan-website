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
        <li><a href="${baseUrl}/rates">Live Steel Mandi Rates Today</a></li>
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
console.log(`Generated ${mpLocations.length + 1} static SEO location pages in dist/seo/locations`);
