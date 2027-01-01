import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp, TrendingDown, BarChart3, MessageCircle, ArrowRight,
  ShieldCheck, RefreshCw, HelpCircle, ChevronDown, ChevronUp, MapPin
} from 'lucide-react';
import {
  fetchMarketRatesData,
  getLatestSpotRates,
  getMandiComparisonMatrix
} from '../../services/marketRatesApi';
import SEO from '../SEO';

export default function MandiGobindgarhRatePage() {
  const [rawRates, setRawRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

  const loadRates = async () => {
    setLoading(true);
    try {
      const res = await fetchMarketRatesData();
      setRawRates(Array.isArray(res?.raw) ? res.raw : []);
    } catch (err) {
      console.error('Failed to load Mandi Gobindgarh rates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRates();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const latestSpots = useMemo(() => getLatestSpotRates(rawRates || []), [rawRates]);
  const comparison = useMemo(() => getMandiComparisonMatrix(rawRates || []), [rawRates]);

  const mgSpots = useMemo(() => {
    const order = ['Ingot', 'Billet', 'TMT 550D', 'Melting Scrap', 'Structural Steel', 'Coking Coal'];
    return (latestSpots || [])
      .filter(r => /gobindgarh/i.test(r?.Mandi || ''))
      .sort((a, b) => {
        const ia = order.findIndex(o => o.toLowerCase() === (a?.Commodity || '').toLowerCase());
        const ib = order.findIndex(o => o.toLowerCase() === (b?.Commodity || '').toLowerCase());
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
  }, [latestSpots]);

  const mgIngot = mgSpots.find(r => /ingot/i.test(r?.Commodity || ''));
  const mgBillet = mgSpots.find(r => /billet/i.test(r?.Commodity || ''));
  const mgTmt = mgSpots.find(r => /tmt/i.test(r?.Commodity || ''));
  const latestDate = mgIngot?.Date || mgSpots[0]?.Date || new Date().toISOString().split('T')[0];

  const seoTitle = mgIngot?.Price
    ? `Mandi Gobindgarh Ingot Rate Today: ₹${Number(mgIngot.Price).toLocaleString('en-IN')}/MT | Live Billet & TMT Price`
    : 'Mandi Gobindgarh Ingot Rate Today — Live MS Ingot, Billet & TMT Saria Price';

  const seoDescription = `Check today's Mandi Gobindgarh MS Ingot rate${mgIngot?.Price ? ` (₹${Number(mgIngot.Price).toLocaleString('en-IN')}/MT ex-plant +18% GST)` : ''}${mgBillet?.Price ? `, MS Billet (₹${Number(mgBillet.Price).toLocaleString('en-IN')}/MT)` : ''}${mgTmt?.Price ? `, and TMT 550D (₹${Number(mgTmt.Price).toLocaleString('en-IN')}/MT)` : ''}. Live Raipur & Indore parity comparison by Urbanspan Infrastructure.`;

  const faqs = useMemo(() => [
    {
      q: 'What is the MS Ingot rate today in Mandi Gobindgarh?',
      a: mgIngot?.Price
        ? `As of ${latestDate}, the live Mandi Gobindgarh MS Ingot spot benchmark is ₹${Number(mgIngot.Price).toLocaleString('en-IN')} per metric tonne (Ex-Plant, excluding 18% GST). Prices update across opening, mid-day, and closing sessions.`
        : 'Mandi Gobindgarh MS Ingot spot rates update across opening, mid-day, and closing trading sessions on Urbanspan Live Mandi Analytics.'
    },
    {
      q: 'How does Mandi Gobindgarh ingot price affect Indore and Raipur TMT rates?',
      a: 'Mandi Gobindgarh (Punjab) is North India\'s benchmark induction-furnace market. A ₹300–₹800/MT move in Mandi Gobindgarh MS Ingot and Billet typically signals mill revisions in Raipur and Indore Fe-550D TMT rebar rates within 24 hours.'
    },
    {
      q: 'Are Mandi Gobindgarh spot rates inclusive of GST and freight?',
      a: 'No. Standard mandi benchmark quotes are Ex-Plant / Ex-Furnace per Metric Tonne (1,000 kg) excluding 18% GST (HSN 7206 / 7207 / 7214) and freight. Contact Urbanspan for exact F.O.R. landed rates delivered to your site.'
    },
    {
      q: 'Can I book bulk Fe-550D TMT or structural steel directly from Urbanspan?',
      a: 'Yes. Urbanspan Infrastructure supplies BIS IS 1786 Fe-550D TMT bars (SAIL TMT, Jindal Panther, Bhumija, GK, ISI Raipur, Skysail) and structural steel sections (MS Angles, Channels, Flats, Pipes) with dispatch from our Indore hub across MP and Pan-India when MOQ is met.'
    }
  ], [mgIngot, latestDate]);

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Dataset',
        name: 'Mandi Gobindgarh Ingot Rate Today (Live MS Ingot, Billet & TMT Benchmark)',
        description: seoDescription,
        url: 'https://urbanspaninfra.co.in/mandi-gobindgarh-ingot-rate-today',
        dateModified: new Date().toISOString(),
        spatialCoverage: 'Mandi Gobindgarh, Punjab, India',
        creator: {
          '@type': 'Organization',
          name: 'Urbanspan Infrastructure Pvt. Ltd.',
          url: 'https://urbanspaninfra.co.in'
        }
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map(item => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a
          }
        }))
      }
    ]
  };

  const whatsappUrl = `https://wa.me/919425922225?text=${encodeURIComponent(
    `Hello Urbanspan, I checked today's Mandi Gobindgarh Ingot rate${mgIngot?.Price ? ` (₹${Number(mgIngot.Price).toLocaleString('en-IN')}/MT)` : ''} and would like today's F.O.R. bulk steel / TMT quote.`
  )}`;

  return (
    <div className="pt-28 pb-20 bg-slate-50 min-h-screen">
      <SEO
        title={seoTitle}
        description={seoDescription}
        keywords="today ingot rate mandi gobindgarh, ingot price today mandi gobindgarh, mandi gobindgarh ingot rate today, mandi gobindgarh steel price, billet rate mandi gobindgarh, raipur vs mandi gobindgarh ingot"
        url="https://urbanspaninfra.co.in/mandi-gobindgarh-ingot-rate-today"
        structuredData={structuredData}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Hero Rate Banner */}
        <div className="bg-gradient-to-br from-brand-navy via-slate-900 to-slate-800 rounded-3xl p-6 sm:p-10 text-white shadow-xl border border-slate-700/60">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Benchmark Updated: {latestDate}
            </div>
            <button
              type="button"
              onClick={loadRates}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh Feed
            </button>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight mb-3">
            Mandi Gobindgarh Ingot Rate Today &amp; Live Steel Benchmarks
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
            Track daily MS Ingot, Concast Billet, Fe-550D TMT Saria, and Melting Scrap spot rates in Mandi Gobindgarh alongside live parity spreads against Raipur, Indore, Jalna, and Durgapur.
          </p>

          {/* Highlight Spot Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-7">
            {(mgSpots.length > 0 ? mgSpots.slice(0, 4) : [
              { Commodity: 'Ingot', Price: null, Change_Amt: 0, Change_Pct: '+0.00%', Tax_Basis: 'Ex-Plant (+18% GST)' },
              { Commodity: 'Billet', Price: null, Change_Amt: 0, Change_Pct: '+0.00%', Tax_Basis: 'Ex-Plant (+18% GST)' },
              { Commodity: 'TMT 550D', Price: null, Change_Amt: 0, Change_Pct: '+0.00%', Tax_Basis: 'Ex-Plant (+18% GST)' },
              { Commodity: 'Melting Scrap', Price: null, Change_Amt: 0, Change_Pct: '+0.00%', Tax_Basis: 'Ex-Plant (+18% GST)' }
            ]).map((item) => {
              const chg = Number(item?.Change_Amt || 0);
              const isUp = chg > 0;
              const isDown = chg < 0;
              return (
                <div key={item.Commodity} className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-4">
                  <div className="flex items-center justify-between text-xs text-slate-300 font-bold uppercase tracking-wider mb-1">
                    <span>{item.Commodity}</span>
                    <span className="text-[10px] text-slate-400">Gobindgarh</span>
                  </div>
                  <div className="text-2xl font-black font-mono text-white">
                    {item?.Price ? `₹${Number(item.Price).toLocaleString('en-IN')}` : 'Loading...'}
                  </div>
                  <div className="flex items-center justify-between mt-2 text-xs">
                    <span className="text-slate-400">/MT Ex-Plant</span>
                    <span className={`inline-flex items-center gap-1 font-bold ${isUp ? 'text-emerald-400' : isDown ? 'text-rose-400' : 'text-slate-300'}`}>
                      {isUp && <TrendingUp className="w-3.5 h-3.5" />}
                      {isDown && <TrendingDown className="w-3.5 h-3.5" />}
                      {chg > 0 ? `+${chg}` : chg} ({item?.Change_Pct || '0.00%'})
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Fast Conversion CTAs */}
          <div className="flex flex-wrap items-center gap-3 mt-7">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm shadow-lg transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              Get Live F.O.R. Rate on WhatsApp
            </a>
            <Link
              to="/analysis"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm border border-white/20 transition-all"
            >
              <BarChart3 className="w-4 h-4" />
              Open Interactive Candlestick Charts
            </Link>
            <Link
              to="/rfq"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-slate-900 hover:bg-slate-100 font-black text-sm transition-all"
            >
              Request Bulk Quotation <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* All-India Parity Comparison Table */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-steel" />
                Mandi Gobindgarh vs Raipur, Indore, Jalna &amp; Durgapur Rate Parity
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Ex-Plant spot benchmarks (₹/MT, +18% GST). Compare North vs Central India ingot &amp; billet spreads before locking dispatch.
              </p>
            </div>
            <Link to="/products" className="text-xs font-bold text-brand-steel hover:underline inline-flex items-center gap-1">
              View Ready TMT Stock in Indore <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <th className="py-3.5 px-5 font-extrabold">Commodity</th>
                  {(comparison?.mandis || []).map(m => (
                    <th key={m} className={`py-3.5 px-4 font-extrabold ${m === 'Mandi Gobindgarh' ? 'bg-emerald-50/70 text-emerald-900' : ''}`}>
                      {m}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {(comparison?.matrix || []).map(row => (
                  <tr key={row.commodity} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5 font-bold text-slate-900">{row.commodity}</td>
                    {(comparison?.mandis || []).map(m => {
                      const val = row[m];
                      const delta = Number(row[`${m}_change`] || 0);
                      return (
                        <td key={m} className={`py-3.5 px-4 font-mono ${m === 'Mandi Gobindgarh' ? 'bg-emerald-50/40 font-black text-slate-900' : 'text-slate-700 font-semibold'}`}>
                          {val ? (
                            <div>
                              <span>₹{Number(val).toLocaleString('en-IN')}</span>
                              {delta !== 0 && (
                                <span className={`block text-[10px] font-bold ${delta > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                  {delta > 0 ? `+${delta}` : delta}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-slate-500 px-5 py-3 bg-slate-50/70 border-t border-slate-100 leading-relaxed">
            <strong>Disclaimer:</strong> Mandi Gobindgarh, Raipur, and Indore spot rates shown above are indicative market benchmarks and are subject to final confirmation at the time of order/dispatch.
          </p>
        </div>

        {/* Procurement Value Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/products/TMT-SAIL" className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-brand-steel transition-all shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 mb-1.5">
              <ShieldCheck className="w-4 h-4" /> BIS IS 1786 Fe-550D
            </div>
            <h3 className="font-black text-slate-900">SAIL TMT &amp; Primary Rebars</h3>
            <p className="text-xs text-slate-500 mt-1">Primary integrated-mill SAIL TMT, Jindal Panther &amp; BIS-certified rebars with NABL MTC.</p>
          </Link>
          <Link to="/locations/steel-distributor-indore" className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-brand-steel transition-all shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-brand-steel mb-1.5">
              <MapPin className="w-4 h-4" /> Central India Dispatch
            </div>
            <h3 className="font-black text-slate-900">Indore Steel Distribution Hub</h3>
            <p className="text-xs text-slate-500 mt-1">25,000 MT Scheme 97 yard serving MP, Rajasthan, Gujarat &amp; Maharashtra.</p>
          </Link>
          <Link to="/news" className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-brand-steel transition-all shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 mb-1.5">
              <BarChart3 className="w-4 h-4" /> Daily Market Intelligence
            </div>
            <h3 className="font-black text-slate-900">Steel &amp; Scrap News Briefings</h3>
            <p className="text-xs text-slate-500 mt-1">Daily morning cues, billet spread trends, and infra tender updates.</p>
          </Link>
        </div>

        {/* Buyer FAQ Section */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2 mb-5">
            <HelpCircle className="w-5 h-5 text-brand-steel" />
            Mandi Gobindgarh Ingot Rate FAQs
          </h2>
          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="border border-slate-200 rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left font-bold text-sm text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
