/**
 * Shared utilities for parsing, sorting, categorizing, and formatting
 * Urbanspan Steel Market News & Industry Insights across web and mobile app.
 */

export const NEWS_CSV_URL =
  import.meta?.env?.VITE_NEWS_CSV_URL ||
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vQtAw5mWnVAiJUNPPOLjHMCciLhcMf4feXQ9wH_ZmLIUvAWhRacvPHMY4bHyKZWusOCA4gGCymy7p9g/pub?output=csv';

/**
 * Safely parses news date strings, including `YYYY-MM-DD HH:mm IST` and
 * `YYYY-MM-DD HH:mm` formats that standard JS Date.parse rejects as Invalid Date.
 *
 * @param {string|Date|number} rawDate
 * @returns {Date|null}
 */
export function parseNewsDate(rawDate) {
  if (!rawDate) return null;
  if (rawDate instanceof Date) {
    return isNaN(rawDate.getTime()) ? null : rawDate;
  }

  const str = String(rawDate).trim();
  if (!str) return null;

  // Match "YYYY-MM-DD HH:mm[:ss] [IST]" -> ISO-8601 with +05:30 offset
  const ymdTimeMatch = str.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[T\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?(?:\s*(IST|UTC|GMT|Z|[+-]\d{2}:?\d{2}))?$/i
  );
  if (ymdTimeMatch) {
    const [, year, month, day, hh = '00', mm = '00', ss = '00', tz] = ymdTimeMatch;
    const padH = String(hh).padStart(2, '0');
    const padM = String(mm).padStart(2, '0');
    const padS = String(ss).padStart(2, '0');
    let offset = '+05:30';
    if (tz) {
      const upperTz = tz.toUpperCase();
      if (upperTz === 'Z' || upperTz === 'UTC' || upperTz === 'GMT') offset = 'Z';
      else if (upperTz === 'IST') offset = '+05:30';
      else offset = tz;
    }
    const iso = `${year}-${month}-${day}T${padH}:${padM}:${padS}${offset}`;
    const parsed = new Date(iso);
    if (!isNaN(parsed.getTime())) return parsed;
  }

  // Fallback: replace trailing IST with +05:30 and let Date parse
  const cleaned = str.replace(/\s+IST$/i, ' +05:30');
  const fallback = new Date(cleaned);
  return isNaN(fallback.getTime()) ? null : fallback;
}

/**
 * Returns numeric timestamp in ms for reliable sorting (0 if unparseable).
 */
export function getNewsTimestamp(article) {
  const d = parseNewsDate(article?.Date);
  return d ? d.getTime() : 0;
}

/**
 * Deduplicates and sorts articles by parsed timestamp (with numeric ID tie-breaker).
 *
 * @param {Array} articles
 * @param {'newest'|'oldest'} order
 */
export function sortNewsArticles(articles, order = 'newest') {
  const list = Array.isArray(articles) ? articles : [];
  const seen = new Set();
  const deduped = list.filter((a) => {
    if (!a || !a.Title || !a.Content || typeof a.Title !== 'string') return false;
    const title = a.Title.trim();
    if (!title || title.includes('Page not found')) return false;
    const key = String(a.ID || title).trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const dir = order === 'oldest' ? 1 : -1;
  return deduped.sort((a, b) => {
    const ta = getNewsTimestamp(a);
    const tb = getNewsTimestamp(b);
    if (ta !== tb) return (ta - tb) * dir;

    const idA = Number(a?.ID);
    const idB = Number(b?.ID);
    if (!isNaN(idA) && !isNaN(idB) && idA !== idB) {
      return (idA - idB) * dir;
    }
    return 0;
  });
}

/**
 * Formats a news date string safely with optional relative labels ("Today", "Yesterday")
 * and time display. Never throws RangeError on invalid dates.
 */
export function formatNewsDate(rawDate, { includeTime = false, relative = true, short = false } = {}) {
  const date = parseNewsDate(rawDate);
  if (!date) return rawDate ? String(rawDate) : 'Recent';

  const hasExplicitTime = /\d{1,2}:\d{2}/.test(String(rawDate || ''));
  const timePart =
    includeTime && hasExplicitTime
      ? ` · ${new Intl.DateTimeFormat('en-IN', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
          timeZone: 'Asia/Kolkata',
        }).format(date)}`
      : '';

  if (relative) {
    const istNowStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
    const istDateStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(date);
    if (istDateStr === istNowStr) {
      return `Today${timePart}`;
    }
    const yesterday = new Date(Date.now() - 86400000);
    const istYestStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(yesterday);
    if (istDateStr === istYestStr) {
      return `Yesterday${timePart}`;
    }
  }

  const formatted = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    ...(short ? {} : { year: 'numeric' }),
    timeZone: 'Asia/Kolkata',
  }).format(date);

  return `${formatted}${timePart}`;
}

/**
 * Strips raw markdown syntax so card previews render clean, readable prose.
 */
export function stripMarkdown(content, maxLength = 220) {
  if (!content || typeof content !== 'string') return '';
  const cleaned = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*>\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/---+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (maxLength && cleaned.length > maxLength) {
    return `${cleaned.slice(0, maxLength).trimEnd()}...`;
  }
  return cleaned;
}

/**
 * Estimates reading time in minutes (~200 words/min).
 */
export function estimateReadTime(content) {
  if (!content || typeof content !== 'string') return '2 min read';
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 200));
  return `${mins} min read`;
}

/**
 * Classifies an article into a clean category with badge metadata.
 */
export function classifyArticle(article) {
  const title = String(article?.Title || '').toLowerCase();
  const id = String(article?.ID || '').toLowerCase();

  if (
    id.includes('guide') ||
    id.includes('sail-tmt') ||
    id.includes('breakdown') ||
    title.includes('guide:') ||
    title.includes('breakdown:') ||
    title.includes('vs certified')
  ) {
    return {
      key: 'editorial',
      label: 'Editorial Guide',
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    };
  }
  if (title.includes('morning brief')) {
    return {
      key: 'morning',
      label: 'Morning Brief',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    };
  }
  if (title.includes('midday')) {
    return {
      key: 'midday',
      label: 'Midday Analysis',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    };
  }
  if (title.includes('evening')) {
    return {
      key: 'evening',
      label: 'Evening Wrap',
      badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    };
  }
  return {
    key: 'report',
    label: 'Market Report',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
}

/**
 * Strips repetitive boilerplate prefixes/suffixes from automated headlines
 * so the actual news hook appears immediately on cards and lists.
 *
 * @param {string} rawTitle
 * @returns {string}
 */
export function cleanNewsTitle(rawTitle) {
  if (!rawTitle || typeof rawTitle !== 'string') return 'Steel Market Update';

  let title = rawTitle.trim();

  // 1. Strip repetitive edition prefixes (already shown in the category badge)
  title = title.replace(
    /^(?:Morning Brief|Midday Market Analysis|Midday Policy & Market Analysis|Evening Market Outlook|Evening Market Wrap|Daily Steel Market Briefing|Weekly Steel & Cement Wrap|(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\s+(?:Morning|Midday|Evening)\s+(?:Brief|Update|Wrap|Outlook|Analysis)):\s*/i,
    ''
  );

  // 2. Strip repeated subtitle "Steel Rebar and Cement Market Update — "
  title = title.replace(/^Steel Rebar and Cement Market Update\s*[—–\-:]\s*/i, '');

  // 3. Strip repetitive trailing filler (", and Trade Strategy", ", and Friday Forecast", ", and Weekend Sourcing", etc.)
  title = title.replace(
    /,?\s*(?:and|&)\s+(?:(?:Weekend|Mid-Week|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Next-Day|Regional|Central India|Q[1-4]|January|February|March|April|May|June|July|August|September|October|November|December)\s+)*(?:Trade\s+Strategy|Strategy|Forecast|Sourcing|Trader\s+Outlook|Market\s+Outlook|Outlook)\s*$/i,
    ''
  );

  // Clean dangling punctuation
  title = title.replace(/[\s,—–\-:]+$/, '').trim();

  // Safety fallback if stripping emptied the title
  return title.length >= 8 ? title : rawTitle.trim();
}

/**
 * Extracts up to 3 compact market metric pills (e.g. "Indore TMT ₹49,200", "Repo 6.00%")
 * from an article's title so cards are instantly scannable.
 *
 * @param {Object} article
 * @returns {Array<string>}
 */
export function extractMetricPills(article) {
  const title = String(article?.Title || '');
  if (!title) return [];

  const pills = [];
  const addPill = (label) => {
    if (label && !pills.includes(label) && pills.length < 3) {
      pills.push(label);
    }
  };

  const numInr = '(₹\\d+(?:,\\d+)*(?:\\.\\d+)?)';
  const numUsd = '(\\$\\d+(?:,\\d+)*(?:\\.\\d+)?)';

  // Indore TMT / Billet
  const indoreTmt = title.match(new RegExp(`Indore\\s+(?:12mm\\s+)?TMT[^₹,]*?${numInr}`, 'i'));
  if (indoreTmt) addPill(`Indore TMT ${indoreTmt[1]}`);

  const indoreBillet = title.match(new RegExp(`Indore\\s+Billet[^₹,]*?${numInr}`, 'i'));
  if (indoreBillet) addPill(`Indore Billet ${indoreBillet[1]}`);

  // Raipur Billet / TMT
  const raipurBillet = title.match(new RegExp(`Raipur\\s+Billet[^₹,]*?${numInr}`, 'i'));
  if (raipurBillet) addPill(`Raipur Billet ${raipurBillet[1]}`);

  // Mumbai Rebar
  const mumbaiRebar = title.match(new RegExp(`Mumbai\\s+(?:BF\\s+)?Rebar[^₹,]*?${numInr}`, 'i'));
  if (mumbaiRebar) addPill(`Mumbai Rebar ${mumbaiRebar[1]}`);

  // Repo Rate
  const repo = title.match(/(\d\.\d{2}%)\s+Repo Rate|Repo Rate[^0-9,]*?(\d\.\d{2}%)/i);
  if (repo) addPill(`Repo ${repo[1] || repo[2]}`);

  // CME HRC
  const hrc = title.match(new RegExp(`CME\\s+HRC[^$,]*?${numUsd}`, 'i'));
  if (hrc) addPill(`CME HRC ${hrc[1]}`);

  // Iron Ore
  const ironOre = title.match(new RegExp(`Iron\\s+Ore[^$,]*?${numUsd}`, 'i'));
  if (ironOre) addPill(`Iron Ore ${ironOre[1]}`);

  // Coking / Thermal Coal
  const coal = title.match(new RegExp(`(Coking|Thermal)\\s+Coal[^$,]*?${numUsd}`, 'i'));
  if (coal) addPill(`${coal[1]} Coal ${coal[2]}`);

  return pills;
}

/**
 * Generates consistent URL slug for any news article.
 */
export function getArticleSlug(article) {
  if (article?.ID) return String(article.ID);
  if (!article?.Title || typeof article.Title !== 'string') return 'news-article';
  return encodeURIComponent(article.Title.replace(/\s+/g, '-').toLowerCase());
}
