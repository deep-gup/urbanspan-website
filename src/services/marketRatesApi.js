import Papa from 'papaparse';

// Helper to format percentage strings cleanly (e.g. 0.0043 -> +0.43%, 0.65% -> +0.65%, -1.2 -> -1.20%)
function formatChangePct(val, changeAmt = 0, prevClose = 0) {
  if (val === null || val === undefined || val === '') {
    if (changeAmt !== 0 && prevClose > 0) {
      const calc = (changeAmt / prevClose) * 100;
      return `${calc >= 0 ? '+' : ''}${calc.toFixed(2)}%`;
    }
    return '+0.00%';
  }
  const str = String(val).trim();
  if (str.includes('%')) {
    const num = parseFloat(str.replace('%', ''));
    if (!isNaN(num)) {
      return `${num >= 0 && !str.startsWith('+') && !str.startsWith('-') ? '+' : ''}${num.toFixed(2)}%`;
    }
    return str;
  }
  const num = parseFloat(str);
  if (isNaN(num)) return '+0.00%';
  if (Math.abs(num) < 1 && num !== 0) {
    return `${num >= 0 ? '+' : ''}${(num * 100).toFixed(2)}%`;
  }
  return `${num >= 0 ? '+' : ''}${num.toFixed(2)}%`;
}

// Realistic price bounds per steel commodity (₹/MT) to reject corrupt scrapes & data errors
const COMMODITY_PRICE_BANDS = {
  'Ingot': { min: 35000, max: 62000 },
  'Billet': { min: 37000, max: 64000 },
  'TMT 550D': { min: 42000, max: 68000 },
  'Melting Scrap': { min: 26000, max: 48000 },
  'Coking Coal': { min: 18000, max: 38000 },
  'Structural Steel': { min: 42000, max: 68000 }
};

function parseRateTimestamp(rawTs, rawDate) {
  const candidate = String(rawTs || rawDate || '').trim();
  if (!candidate) return 0;
  const cleaned = candidate.replace(/\s+IST$/i, ' +05:30');
  const d = new Date(cleaned);
  if (!isNaN(d.getTime())) return d.getTime();
  const d2 = new Date(`${String(rawDate || '').trim()}T00:00:00+05:30`);
  return isNaN(d2.getTime()) ? 0 : d2.getTime();
}

function normalizeDateStr(rawDate, rawTs) {
  const s = String(rawDate || '').trim();
  const m = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];
  const ts = String(rawTs || '').trim();
  const m2 = ts.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m2) return m2[1];
  return '';
}

/**
 * Rejects isolated transient corrupt scrapes for a given (commodity, mandi) series
 * without discarding genuine multi-month market price shifts (e.g., Sep -> Dec).
 * A point is only flagged as an outlier if it deviates > 8% from BOTH its nearest
 * preceding and succeeding distinct-day neighbors (meaning it spiked/crashed and reverted).
 */
function sanitizeSeriesOutliers(rows) {
  if (!Array.isArray(rows) || rows.length < 3) return rows || [];
  const sorted = [...rows].sort((a, b) => parseRateTimestamp(a.Timestamp, a.Date) - parseRateTimestamp(b.Timestamp, b.Date));

  // Build daily closing sequence to detect isolated multi-tick rogue scrapes
  const dayCloses = [];
  const daySet = new Map();
  sorted.forEach(r => {
    daySet.set(r.Date, Number(r.Price));
  });
  daySet.forEach((price, date) => dayCloses.push({ date, price }));

  const badDates = new Set();
  for (let i = 1; i < dayCloses.length - 1; i++) {
    const prev = dayCloses[i - 1].price;
    const curr = dayCloses[i].price;
    const next = dayCloses[i + 1].price;
    // If curr deviates >8% from both prev and next, while prev & next are within 8% of each other
    const devPrev = Math.abs(curr - prev) / prev;
    const devNext = Math.abs(curr - next) / next;
    const neighborSpan = Math.abs(next - prev) / prev;
    if (devPrev > 0.08 && devNext > 0.08 && neighborSpan <= 0.08) {
      badDates.add(dayCloses[i].date);
    }
  }

  return sorted.filter(r => !badDates.has(r.Date));
}

export const fetchMarketRatesData = async () => {
  const sheetUrls = [
    import.meta?.env?.VITE_MARKET_RATES_CSV_URL,
    'https://docs.google.com/spreadsheets/d/1VEwLMaUz2BNL2wjQhMOHQmlSTkP74EKMy43C-D12aP0/gviz/tq?tqx=out:csv',
    'https://docs.google.com/spreadsheets/d/1VEwLMaUz2BNL2wjQhMOHQmlSTkP74EKMy43C-D12aP0/export?format=csv&gid=0'
  ].filter(Boolean);

  for (const url of sheetUrls) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) continue;

      const text = await res.text();
      if (text.includes('Commodity') || text.includes('Price') || text.includes('Ingot')) {
        const parsed = await new Promise((resolve) => {
          Papa.parse(text, {
            header: true,
            skipEmptyLines: true,
            dynamicTyping: false,
            complete: (results) => resolve(results.data),
            error: () => resolve([])
          });
        });

        if (parsed && parsed.length > 0 && parsed.some(r => r.Price || r.Commodity)) {
          const cleaned = parsed.map(r => {
            const rawPrice = Number(String(r.Price || r.price || 0).replace(/[^0-9.]/g, ''));
            const rawPrevClose = Number(String(r.Prev_Close || r.prev_close || rawPrice).replace(/[^0-9.]/g, ''));
            let rawChangeAmt = Number(String(r.Change_Amt || r.change_amt || (rawPrice - rawPrevClose)).replace(/[^0-9.-]/g, ''));
            if (isNaN(rawChangeAmt)) rawChangeAmt = rawPrice - rawPrevClose;

            const changePctFormatted = formatChangePct(r.Change_Pct || r.change_pct, rawChangeAmt, rawPrevClose);
            const highSession = Number(String(r.High_Session || r.high_session || Math.max(rawPrice, rawPrevClose)).replace(/[^0-9.]/g, ''));
            const lowSession = Number(String(r.Low_Session || r.low_session || Math.min(rawPrice, rawPrevClose)).replace(/[^0-9.]/g, ''));
            const dateStr = normalizeDateStr(r.Date || r.date, r.Timestamp || r.timestamp);

            return {
              Timestamp: r.Timestamp || r.timestamp || (dateStr ? `${dateStr}T09:30:00+05:30` : ''),
              Date: dateStr,
              Time_Slot: (r.Time_Slot || r.time_slot || '11:45 AM (Mid-Day)').trim(),
              Commodity: (r.Commodity || r.commodity || '').trim(),
              Mandi: (r.Mandi || r.mandi || '').trim(),
              Price: rawPrice,
              Prev_Close: rawPrevClose || rawPrice,
              Change_Amt: rawChangeAmt,
              Change_Pct: changePctFormatted,
              High_Session: highSession || rawPrice,
              Low_Session: lowSession || rawPrice,
              Unit: (r.Unit || r.unit || '₹/MT').trim(),
              Tax_Basis: (r.Tax_Basis || r.tax_basis || 'Ex-Plant (+18% GST)').trim(),
              Remarks: (r.Remarks || r.remarks || 'Standard trading volume').trim()
            };
          });

          // 1. Basic bounds & single-tick sanity filter
          const bounded = cleaned.filter(c => {
            if (!c.Commodity || !c.Mandi || !c.Date || !c.Price || c.Price <= 0) return false;
            const band = COMMODITY_PRICE_BANDS[c.Commodity];
            if (band && (c.Price < band.min || c.Price > band.max)) return false;
            if (c.Prev_Close && c.Prev_Close > 0 && Math.abs(c.Price - c.Prev_Close) / c.Prev_Close > 0.12) {
              return false;
            }
            return true;
          });

          // 2. Per-(Commodity, Mandi) median outlier rejection (removes rogue scrape spikes)
          const grouped = new Map();
          bounded.forEach(row => {
            const key = `${row.Commodity.toLowerCase()}__${row.Mandi.toLowerCase()}`;
            if (!grouped.has(key)) grouped.set(key, []);
            grouped.get(key).push(row);
          });

          const sanitized = [];
          grouped.forEach(groupRows => {
            sanitized.push(...sanitizeSeriesOutliers(groupRows));
          });

          if (sanitized.length > 0) {
            return { raw: sanitized, source: 'live_google_sheet' };
          }
        }
      }
    } catch (_) {
      // Try next URL
    }
  }

  return { raw: [], source: 'unavailable' };
};

export const getLatestSpotRates = (rawRows = []) => {
  if (!Array.isArray(rawRows) || rawRows.length === 0) return [];
  const map = new Map();

  const sorted = [...rawRows].sort((a, b) => {
    const timeA = parseRateTimestamp(a.Timestamp, a.Date);
    const timeB = parseRateTimestamp(b.Timestamp, b.Date);
    return timeB - timeA;
  });

  sorted.forEach(row => {
    const commKey = (row.Commodity || '').toLowerCase().trim();
    const mandiKey = (row.Mandi || '').toLowerCase().trim();
    const key = `${commKey}_${mandiKey}`;
    if (!map.has(key) && Number(row.Price) > 0) {
      map.set(key, row);
    }
  });

  return Array.from(map.values());
};

/**
 * Builds OHLC & line series strictly from verified real dataset rows.
 * Never fabricates or stitches synthetic candles onto missing dates, ensuring
 * the spot card price always matches the chart's latest candle close.
 */
export const getChartSeriesData = (rawRows = [], selectedCommodity = 'Ingot', selectedMandi = 'Raipur', timeframe = '1M') => {
  const band = COMMODITY_PRICE_BANDS[selectedCommodity];

  const filtered = (rawRows || []).filter(r =>
    (r.Commodity || '').toLowerCase().trim() === selectedCommodity.toLowerCase().trim() &&
    (r.Mandi || '').toLowerCase().trim() === selectedMandi.toLowerCase().trim() &&
    Number(r.Price) > 0 &&
    (!band || (Number(r.Price) >= band.min && Number(r.Price) <= band.max))
  );

  const dateMap = new Map();
  filtered.forEach(r => {
    const d = normalizeDateStr(r.Date, r.Timestamp);
    if (!d) return;
    if (!dateMap.has(d)) dateMap.set(d, []);
    dateMap.get(d).push(r);
  });

  const allOHLC = [];
  dateMap.forEach((ticks, dateStr) => {
    ticks.sort((a, b) => parseRateTimestamp(a.Timestamp, a.Date) - parseRateTimestamp(b.Timestamp, b.Date));
    const open = Number(ticks[0].Prev_Close || ticks[0].Price);
    const close = Number(ticks[ticks.length - 1].Price);
    const safeOpen = (Math.abs(open - close) / close <= 0.05) ? open : Number(ticks[0].Price);
    const rawHigh = Math.max(...ticks.map(t => Number(t.High_Session || t.Price)), safeOpen, close);
    const rawLow = Math.min(...ticks.map(t => Number(t.Low_Session || t.Price)), safeOpen, close);

    allOHLC.push({
      time: dateStr,
      open: safeOpen,
      high: rawHigh,
      low: rawLow,
      close,
      value: close,
      volume: ticks.length * 500
    });
  });

  allOHLC.sort((a, b) => (a.time > b.time ? 1 : -1));

  let daysToKeep = 30;
  if (timeframe === '1D' || timeframe === '1W') daysToKeep = 7;
  else if (timeframe === '1M') daysToKeep = 30;
  else if (timeframe === '3M') daysToKeep = 90;
  else if (timeframe === '6M' || timeframe === '1Y' || timeframe === 'ALL') daysToKeep = 365;

  const sliced = allOHLC.slice(-daysToKeep);

  return {
    ohlc: sliced,
    line: sliced.map(s => ({ time: s.time, value: s.close })),
    intraday: filtered
  };
};

export const getMandiComparisonMatrix = (rawRows = []) => {
  const latest = getLatestSpotRates(rawRows);
  const mandis = ['Raipur', 'Mandi Gobindgarh', 'Durgapur', 'Jalna', 'Indore'];
  const commodities = ['Ingot', 'Billet', 'TMT 550D', 'Melting Scrap'];

  const matrix = commodities.map(comm => {
    const row = { commodity: comm };
    mandis.forEach(m => {
      const match = latest.find(r =>
        (r.Commodity || '').toLowerCase() === comm.toLowerCase() &&
        (r.Mandi || '').toLowerCase() === m.toLowerCase() &&
        Number(r.Price) > 0
      );
      row[m] = match ? match.Price : null;
      row[`${m}_change`] = match ? match.Change_Amt : null;
      row[`${m}_date`] = match ? match.Date : null;
    });
    return row;
  });

  return { mandis, commodities, matrix };
};
