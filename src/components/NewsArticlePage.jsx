import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import { useParams, Link } from 'react-router-dom';
import { Clock, User, ArrowLeft, ArrowRight, Loader2, Factory, Languages, Share2, Check, TrendingUp, Package, MapPin } from 'lucide-react';
import SEO from './SEO';
import QuickRateStrip from './QuickRateStrip';
import { EDITORIAL_NEWS } from '../data/editorialNews';
import {
  NEWS_CSV_URL,
  formatNewsDate,
  parseNewsDate,
  sortNewsArticles,
  stripMarkdown,
  cleanNewsTitle,
  getArticleSlug
} from '../utils/newsUtils';

export default function NewsArticlePage() {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [relatedArticles, setRelatedArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showHindi, setShowHindi] = useState(false);
  const [hindiTranslation, setHindiTranslation] = useState(null);
  const [translating, setTranslating] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      setLoading(true);
      const targetId = String(id || '').toLowerCase();
      
      // Check curated editorial news first for instant load
      const editorialMatch = EDITORIAL_NEWS.find(a => 
        (a?.ID && String(a.ID).toLowerCase() === targetId) || 
        (a?.Title && typeof a.Title === 'string' && encodeURIComponent(a.Title.replace(/\s+/g, '-').toLowerCase()) === targetId)
      );

      if (editorialMatch) {
        setArticle(editorialMatch);
        setRelatedArticles(EDITORIAL_NEWS.filter(a => a.ID !== editorialMatch.ID).slice(0, 3));
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(NEWS_CSV_URL, { cache: 'no-store' });
        const csvText = await response.text();

        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const targetId = String(id || '').toLowerCase();
            const allSorted = sortNewsArticles(results.data || [], 'newest');
            const found = allSorted.find(a => 
              (a?.ID && String(a.ID).toLowerCase() === targetId) || 
              (a?.Title && typeof a.Title === 'string' && encodeURIComponent(a.Title.replace(/\s+/g, '-').toLowerCase()) === targetId)
            );
            
            if (found) {
              setArticle(found);
              setRelatedArticles(allSorted.filter(a => String(a.ID) !== String(found.ID)).slice(0, 3));
            } else {
              setError('Article not found.');
            }
            setLoading(false);
          },
          error: (err) => {
            setError(err.message);
            setLoading(false);
          }
        });
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    fetchArticle();
  }, [id]);

  const formatDate = (isoString) => formatNewsDate(isoString, { includeTime: true, relative: false });

  const translateText = async (text, targetLang = 'hi') => {
    if (!text) return '';
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
      const res = await fetch(url);
      const data = await res.json();
      return data[0].map(item => item[0]).join('');
    } catch (e) {
      console.error(e);
      return text;
    }
  };

  const handleTranslateToggle = async () => {
    if (showHindi) {
      setShowHindi(false);
      return;
    }
    if (hindiTranslation) {
      setShowHindi(true);
      return;
    }
    setTranslating(true);
    try {
      const transTitle = await translateText(article.Title);
      const paragraphs = article.Content.split('\n').filter(p => p.trim());
      const transParagraphs = await Promise.all(paragraphs.map(p => translateText(p)));
      const transContent = transParagraphs.join('\n\n');
      setHindiTranslation({ Title: transTitle, Content: transContent });
      setShowHindi(true);
    } catch (err) {
      console.error("Translation failed", err);
    } finally {
      setTranslating(false);
    }
  };

  const getPublicShareUrl = () => {
    const articleId = article?.id || id || '';
    return `https://urbanspaninfra.co.in/news/${encodeURIComponent(articleId)}`;
  };

  const handleShare = async () => {
    const shareUrl = getPublicShareUrl();
    const shareData = {
      title: `${currentTitle} | Urbanspan News`,
      text: currentContent ? currentContent.substring(0, 120) + '...' : currentTitle,
      url: shareUrl
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if (err.name !== 'AbortError') copyToClipboard();
      }
    } else {
      copyToClipboard();
    }
  };

  const copyToClipboard = () => {
    const shareUrl = getPublicShareUrl();
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const renderInlineMarkdown = (text, keyPrefix = 'inl') => {
    if (!text) return null;
    const str = String(text);
    const tokenRegex = /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*\*([^*]+)\*\*\*|\*\*([^*]+)\*\*|__([^_]+)__|`([^`]+)`|\*(?!\s)([^*]+?)(?<!\s)\*)/g;
    const nodes = [];
    let lastIndex = 0;
    let match;
    let idx = 0;

    while ((match = tokenRegex.exec(str)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(str.slice(lastIndex, match.index));
      }

      if (match[2] && match[3]) {
        // [label](https://url)
        nodes.push(
          <a
            key={`${keyPrefix}-a-${idx++}`}
            href={match[3]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-steel font-semibold underline decoration-brand-steel/40 underline-offset-2 hover:text-brand-navy transition-colors"
          >
            {match[2]}
          </a>
        );
      } else if (match[4]) {
        // ***bold italic***
        nodes.push(
          <strong key={`${keyPrefix}-bi-${idx++}`} className="font-bold italic text-slate-900">
            {match[4]}
          </strong>
        );
      } else if (match[5] || match[6]) {
        // **bold** or __bold__
        nodes.push(
          <strong key={`${keyPrefix}-b-${idx++}`} className="font-bold text-slate-900">
            {match[5] || match[6]}
          </strong>
        );
      } else if (match[7]) {
        // `code`
        nodes.push(
          <code key={`${keyPrefix}-c-${idx++}`} className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-mono text-[0.9em]">
            {match[7]}
          </code>
        );
      } else if (match[8]) {
        // *italic*
        nodes.push(
          <em key={`${keyPrefix}-i-${idx++}`} className="italic text-slate-800">
            {match[8]}
          </em>
        );
      }

      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < str.length) {
      nodes.push(str.slice(lastIndex));
    }

    return nodes.length > 0 ? nodes : str;
  };

  const renderContent = (content) => {
    if (!content) return null;
    const lines = String(content).replace(/\r\n/g, '\n').split('\n');
    const elements = [];
    let i = 0;

    while (i < lines.length) {
      const trimmed = lines[i].trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Horizontal rules
      if (/^([-*_])\1{2,}$/.test(trimmed)) {
        elements.push(<hr key={`hr-${i}`} className="my-8 border-slate-200" />);
        i++;
        continue;
      }

      // Markdown tables (header row + separator row)
      if (trimmed.includes('|') && i + 1 < lines.length && /^\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())) {
        const parseTableRow = (rowStr) =>
          rowStr.replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());

        const headers = parseTableRow(trimmed);
        i += 2; // Skip header & separator
        const bodyRows = [];
        while (i < lines.length && lines[i].trim().includes('|')) {
          bodyRows.push(parseTableRow(lines[i].trim()));
          i++;
        }

        elements.push(
          <div key={`tbl-${i}`} className="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-2xs">
            <table className="w-full text-left border-collapse text-sm sm:text-base">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  {headers.map((h, hIdx) => (
                    <th key={hIdx} className="py-3 px-4 font-extrabold text-brand-navy whitespace-nowrap">
                      {renderInlineMarkdown(h, `th-${i}-${hIdx}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bodyRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/60">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="py-3 px-4 text-slate-700 align-top">
                        {renderInlineMarkdown(cell, `td-${i}-${rIdx}-${cIdx}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }

      // Headings (####, ###, ##, #)
      if (/^#{1,4}\s+/.test(trimmed)) {
        const hashMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
        const level = hashMatch[1].length;
        const headingText = hashMatch[2].replace(/^\*\*(.+)\*\*$/, '$1').trim();
        if (level <= 2) {
          elements.push(
            <h2 key={`h2-${i}`} className="font-heading text-2xl sm:text-3xl font-black text-brand-navy mt-9 mb-4 border-b border-slate-200 pb-2.5 leading-snug">
              {renderInlineMarkdown(headingText, `h2-${i}`)}
            </h2>
          );
        } else if (level === 3) {
          elements.push(
            <h3 key={`h3-${i}`} className="font-heading text-xl sm:text-2xl font-extrabold text-brand-navy mt-8 mb-3 border-l-4 border-brand-steel pl-3.5 leading-snug">
              {renderInlineMarkdown(headingText, `h3-${i}`)}
            </h3>
          );
        } else {
          elements.push(
            <h4 key={`h4-${i}`} className="font-heading text-lg font-bold text-slate-900 mt-6 mb-2 leading-snug">
              {renderInlineMarkdown(headingText, `h4-${i}`)}
            </h4>
          );
        }
        i++;
        continue;
      }

      // Standalone bold subheading line (e.g., "**Key Details of SAIL's Gua Expansion**")
      const standaloneBoldMatch = trimmed.match(/^\*\*([^*]{3,140})\*\*:?$/);
      if (standaloneBoldMatch) {
        elements.push(
          <h3 key={`sh-${i}`} className="font-heading text-xl sm:text-2xl font-extrabold text-brand-navy mt-8 mb-3.5 border-l-4 border-brand-steel pl-3.5 leading-snug">
            {standaloneBoldMatch[1].trim()}
          </h3>
        );
        i++;
        continue;
      }

      // Blockquotes
      if (trimmed.startsWith('> ')) {
        const quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith('> ')) {
          quoteLines.push(lines[i].trim().replace(/^>\s+/, ''));
          i++;
        }
        elements.push(
          <blockquote key={`bq-${i}`} className="my-6 pl-4 pr-4 py-3.5 border-l-4 border-brand-steel bg-slate-50 rounded-r-2xl text-slate-700 italic text-base sm:text-lg leading-relaxed space-y-2">
            {quoteLines.map((ql, qIdx) => (
              <p key={qIdx}>{renderInlineMarkdown(ql, `bq-${i}-${qIdx}`)}</p>
            ))}
          </blockquote>
        );
        continue;
      }

      // Grouped Bullet Lists (- , * , • )
      if (/^[-*•]\s+/.test(trimmed)) {
        const startIdx = i;
        const listItems = [];
        while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
          listItems.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
          i++;
        }
        elements.push(
          <ul key={`ul-${startIdx}`} className="my-4 space-y-3 pl-1 sm:pl-2 list-none">
            {listItems.map((itemText, liIdx) => (
              <li key={liIdx} className="flex items-start gap-3 text-slate-700 text-base sm:text-[17px] leading-relaxed">
                <span className="text-brand-steel font-black mt-1.5 text-xs shrink-0 select-none">▸</span>
                <span className="flex-1">{renderInlineMarkdown(itemText, `ul-${startIdx}-${liIdx}`)}</span>
              </li>
            ))}
          </ul>
        );
        continue;
      }

      // Grouped Numbered Lists (1. , 2. , ...)
      if (/^\d+\.\s+/.test(trimmed)) {
        const startIdx = i;
        const listItems = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          const m = lines[i].trim().match(/^(\d+)\.\s+(.+)$/);
          if (m) listItems.push({ num: m[1], text: m[2] });
          i++;
        }
        elements.push(
          <ol key={`ol-${startIdx}`} className="my-4 space-y-3 pl-1 sm:pl-2 list-none">
            {listItems.map((item, liIdx) => (
              <li key={liIdx} className="flex items-start gap-3 text-slate-700 text-base sm:text-[17px] leading-relaxed">
                <span className="font-extrabold text-brand-steel min-w-[24px] shrink-0">{item.num}.</span>
                <span className="flex-1">{renderInlineMarkdown(item.text, `ol-${startIdx}-${liIdx}`)}</span>
              </li>
            ))}
          </ol>
        );
        continue;
      }

      // Standard Paragraph
      elements.push(
        <p key={`p-${i}`} className="text-slate-700 text-base sm:text-[17px] leading-8 mb-4">
          {renderInlineMarkdown(trimmed, `p-${i}`)}
        </p>
      );
      i++;
    }

    return <div className="space-y-1">{elements}</div>;
  };

  if (loading) {
    return (
      <div className="pt-32 pb-24 flex flex-col items-center justify-center min-h-screen text-slate-400">
        <Loader2 className="w-12 h-12 animate-spin mb-4 text-brand-steel" />
        <p>Loading article...</p>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="pt-32 pb-24 min-h-screen flex flex-col items-center justify-center">
        <SEO title="Article Not Found" robots="noindex, nofollow" />
        <div className="bg-red-50 text-red-600 p-8 rounded-xl border border-red-100 max-w-md text-center">
          <p className="font-bold text-lg mb-2">Error</p>
          <p className="opacity-80 mb-6">{error || 'Article not found.'}</p>
          <Link to="/news" className="text-brand-steel hover:underline font-medium">← Back to News</Link>
        </div>
      </div>
    );
  }

  const rawTitle = showHindi && hindiTranslation ? hindiTranslation.Title : article.Title;
  const currentTitle = showHindi ? rawTitle : cleanNewsTitle(rawTitle);
  const currentContent = showHindi && hindiTranslation ? hindiTranslation.Content : article.Content;
  const canonicalUrl = `https://urbanspaninfra.co.in/news/${encodeURIComponent(article?.ID || id || '')}`;
  const parsedDate = parseNewsDate(article.Date);
  const isoDate = parsedDate ? parsedDate.toISOString() : new Date().toISOString();
  const cleanDescription = stripMarkdown(currentContent, 160) || currentTitle;

  const articleStructuredData = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": currentTitle,
    "image": [article.ImageURL || "https://urbanspaninfra.co.in/images/hero_banner.jpg"],
    "datePublished": isoDate,
    "dateModified": isoDate,
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": canonicalUrl
    },
    "author": [{
      "@type": "Organization",
      "name": article.Author || "Urbanspan Research Desk",
      "url": "https://urbanspaninfra.co.in"
    }],
    "publisher": {
      "@type": "Organization",
      "name": "Urbanspan Infrastructure Pvt. Ltd.",
      "logo": {
        "@type": "ImageObject",
        "url": "https://urbanspaninfra.co.in/urbanspan-logo-cropped.png"
      }
    },
    "description": cleanDescription
  };

  return (
    <div className="pt-24 pb-16 bg-slate-50 min-h-screen">
      <SEO 
        title={currentTitle} 
        description={cleanDescription} 
        url={canonicalUrl}
        image={article.ImageURL}
        type="article"
        structuredData={articleStructuredData}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 mb-8">
          <Link to="/news" className="inline-flex items-center gap-2 text-brand-steel hover:text-brand-navy font-semibold transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to News
          </Link>

          <button
            onClick={handleShare}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 shadow-sm text-sm font-bold text-slate-700 hover:text-brand-steel hover:border-brand-steel/30 transition-all hover:shadow"
            title="Share on WhatsApp, LinkedIn, or Copy Link"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600 animate-bounce" />
                <span className="text-emerald-700">Link Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-brand-steel" />
                <span>Share Article</span>
              </>
            )}
          </button>
        </div>
        
        <article className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden mb-12">
          <div className="p-8 sm:p-12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-brand-steel" /> {formatDate(article.Date)}</span>
                <span>•</span>
                <span className="flex items-center gap-1.5"><User className="w-4 h-4 text-brand-steel" /> {article.Author}</span>
              </div>
              <button 
                onClick={handleTranslateToggle}
                disabled={translating}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-colors ${showHindi ? 'bg-brand-steel text-white hover:bg-brand-navy' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'} disabled:opacity-50`}
              >
                {translating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Languages className="w-4 h-4" />}
                {showHindi ? 'View English' : 'Translate to Hindi'}
              </button>
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-black text-brand-navy mb-10 leading-tight">
              {currentTitle}
            </h1>
            
            <div className="max-w-none text-slate-700">
              {renderContent(currentContent)}
            </div>

            {/* Inline 2-Field Rate Callback Strip */}
            <QuickRateStrip
              contextLabel={`News Article #${article?.ID || id || ''}: ${currentTitle}`}
              heading="Check Today's Delivered TMT & Steel Rate in Your City"
              subheading="Reading about today's market movement? Enter your name and phone number for a 15-minute callback with live Indore / Raipur mill rates & F.O.R. freight."
            />

            {/* Contextual Internal SEO Links */}
            <div className="mt-10 pt-8 border-t border-slate-200">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">
                Explore Live Market Tools &amp; Supply Hubs
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Link
                  to="/analysis"
                  className="flex items-center gap-2.5 p-3.5 rounded-xl bg-slate-50 hover:bg-brand-navy hover:text-white border border-slate-200 transition-colors group"
                >
                  <TrendingUp className="w-4 h-4 text-brand-steel group-hover:text-emerald-300 shrink-0" />
                  <span className="text-xs font-bold">Live Steel Mandi Rates</span>
                </Link>
                <Link
                  to="/products"
                  className="flex items-center gap-2.5 p-3.5 rounded-xl bg-slate-50 hover:bg-brand-navy hover:text-white border border-slate-200 transition-colors group"
                >
                  <Package className="w-4 h-4 text-brand-steel group-hover:text-emerald-300 shrink-0" />
                  <span className="text-xs font-bold">Fe-550D TMT &amp; Structural Catalog</span>
                </Link>
                <Link
                  to="/locations/steel-distributor-indore"
                  className="flex items-center gap-2.5 p-3.5 rounded-xl bg-slate-50 hover:bg-brand-navy hover:text-white border border-slate-200 transition-colors group"
                >
                  <MapPin className="w-4 h-4 text-brand-steel group-hover:text-emerald-300 shrink-0" />
                  <span className="text-xs font-bold">Indore &amp; MP Supply Hub</span>
                </Link>
              </div>
            </div>
          </div>
        </article>

        {/* Related Market Briefings */}
        {Array.isArray(relatedArticles) && relatedArticles.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-xl font-bold text-brand-navy">Latest Related Briefings</h2>
              <Link to="/news" className="text-xs font-bold text-brand-steel hover:text-brand-navy flex items-center gap-1">
                All Insights <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedArticles.map((rel, idx) => (
                <Link
                  key={rel.ID || idx}
                  to={`/news/${getArticleSlug(rel)}`}
                  className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-brand-steel/40 hover:shadow-md transition-all flex flex-col"
                >
                  <span className="text-[11px] font-bold text-brand-steel mb-2">
                    {formatNewsDate(rel.Date, { includeTime: false, relative: true })}
                  </span>
                  <h3 className="font-heading text-sm font-bold text-brand-navy line-clamp-2 mb-2 leading-snug">
                    {cleanNewsTitle(rel.Title)}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 flex-1">
                    {stripMarkdown(rel.Content, 110)}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* CTA Section */}
        <div className="bg-brand-navy-dark rounded-3xl p-8 sm:p-12 text-center text-white relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-steel rounded-full blur-[100px] opacity-30 pointer-events-none" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <Factory className="w-12 h-12 text-brand-steel mx-auto mb-6" />
            <h3 className="font-heading text-2xl sm:text-3xl font-bold mb-4">Ready to reinforce your next big project?</h3>
            <p className="text-slate-300 mb-8">Get instant bulk pricing on premium structural steel and TMT rebars.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/rfq" className="w-full sm:w-auto px-8 py-3 bg-brand-steel hover:bg-brand-steel-light text-white font-bold rounded-full transition-transform hover:scale-105">
                Request a Quote
              </Link>
              <Link to="/contact" className="w-full sm:w-auto px-8 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-full backdrop-blur-sm transition-colors border border-white/20">
                Contact Sales
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
