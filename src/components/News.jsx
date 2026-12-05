import React, { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import { Link } from 'react-router-dom';
import {
  Clock,
  User,
  ArrowRight,
  Newspaper,
  Loader2,
  RefreshCw,
  Search,
  X,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  BookOpen,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import SEO from './SEO';
import { EDITORIAL_NEWS } from '../data/editorialNews';
import {
  NEWS_CSV_URL,
  sortNewsArticles,
  formatNewsDate,
  stripMarkdown,
  estimateReadTime,
  classifyArticle,
  cleanNewsTitle,
  extractMetricPills,
  getArticleSlug,
} from '../utils/newsUtils';

const PAGE_SIZE = 12;

const CATEGORY_TABS = [
  { key: 'all', label: 'All Insights' },
  { key: 'morning', label: 'Morning Briefs' },
  { key: 'midday', label: 'Midday Analysis' },
  { key: 'evening', label: 'Evening Wraps' },
  { key: 'editorial', label: 'Editorial Guides' },
  { key: 'report', label: 'Market Reports' },
];

export default function News() {
  const [rawArticles, setRawArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest' | 'oldest'
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const fetchNews = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(NEWS_CSV_URL, { cache: 'no-store' });
      const csvText = await response.text();

      Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const valid = (results.data || []).filter(
            (a) =>
              a?.Title &&
              a?.Content &&
              typeof a.Title === 'string' &&
              a.Title.trim().length > 0 &&
              !a.Title.includes('Page not found')
          );

          const combined = sortNewsArticles([...valid, ...EDITORIAL_NEWS], 'newest');
          setRawArticles(combined);
          setLoading(false);
        },
        error: () => {
          setRawArticles(sortNewsArticles(EDITORIAL_NEWS, 'newest'));
          setLoading(false);
        },
      });
    } catch (err) {
      setRawArticles(sortNewsArticles(EDITORIAL_NEWS, 'newest'));
      setError(err?.message || null);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, selectedCategory, sortOrder]);

  // Enrich articles once with category, cleaned headline, metric pills, excerpt, and read time
  const enrichedArticles = useMemo(() => {
    return (rawArticles || []).map((article) => ({
      ...article,
      _category: classifyArticle(article),
      _displayTitle: cleanNewsTitle(article.Title),
      _metrics: extractMetricPills(article),
      _excerpt: stripMarkdown(article.Content, 200),
      _readTime: estimateReadTime(article.Content),
      _slug: getArticleSlug(article),
    }));
  }, [rawArticles]);

  // Category counts for filter pills
  const categoryCounts = useMemo(() => {
    const counts = { all: enrichedArticles.length };
    enrichedArticles.forEach((a) => {
      const k = a._category?.key || 'report';
      counts[k] = (counts[k] || 0) + 1;
    });
    return counts;
  }, [enrichedArticles]);

  // Filtered and sorted articles
  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = enrichedArticles.filter((a) => {
      if (selectedCategory !== 'all' && a._category?.key !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = `${a.Title || ''} ${a._excerpt || ''} ${a.Author || ''} ${a.Date || ''}`.toLowerCase();
      return haystack.includes(q);
    });

    if (sortOrder === 'oldest') {
      return [...list].reverse();
    }
    return list;
  }, [enrichedArticles, selectedCategory, searchQuery, sortOrder]);

  const showFeaturedHero =
    selectedCategory === 'all' && !searchQuery.trim() && sortOrder === 'newest' && filteredArticles.length > 0;

  const featuredArticle = showFeaturedHero ? filteredArticles[0] : null;
  const gridSource = showFeaturedHero ? filteredArticles.slice(1) : filteredArticles;
  const visibleArticles = gridSource.slice(0, visibleCount);
  const remainingCount = Math.max(0, gridSource.length - visibleArticles.length);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <SEO
        title="Industry Insights & News"
        description="Stay updated with the latest daily steel market briefs, mandi price trends, and industry insights from Urbanspan Infrastructure."
      />

      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
        <div>
          <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-brand-navy flex items-center gap-2.5 tracking-tight">
            <Newspaper className="w-7 h-7 sm:w-9 sm:h-9 text-brand-steel shrink-0" />
            <span>Industry Insights</span>
          </h2>
          <p className="text-slate-600 mt-1.5 text-sm sm:text-base max-w-2xl">
            Daily Central India steel market briefs, mandi price trends, and procurement guides—newest first.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-xl shadow-2xs text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Toggle sort order"
          >
            {sortOrder === 'newest' ? (
              <>
                <ArrowDownWideNarrow className="w-4 h-4 text-brand-steel" />
                <span>Newest First</span>
              </>
            ) : (
              <>
                <ArrowUpNarrowWide className="w-4 h-4 text-brand-steel" />
                <span>Oldest First</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={fetchNews}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-xl shadow-2xs text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-3.5 sm:p-4 mb-8 space-y-3.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search steel briefs, TMT rates, Raipur, Indore, billet trends..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-brand-steel transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1" style={{ scrollbarWidth: 'none' }}>
          {CATEGORY_TABS.map((tab) => {
            const count = categoryCounts[tab.key] || 0;
            if (tab.key !== 'all' && count === 0) return null;
            const active = selectedCategory === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSelectedCategory(tab.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer border ${
                  active
                    ? 'bg-brand-navy text-white border-brand-navy shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      {loading && rawArticles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <Loader2 className="w-10 h-10 animate-spin mb-3 text-brand-steel" />
          <p className="text-sm font-medium">Loading latest steel market briefings...</p>
        </div>
      ) : error && rawArticles.length === 0 ? (
        <div className="bg-red-50 text-red-600 p-6 rounded-2xl border border-red-100 flex flex-col items-center justify-center py-12">
          <p className="font-semibold mb-1">Unable to load news at this time.</p>
          <p className="text-sm opacity-80">{error}</p>
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center shadow-2xs">
          <Newspaper className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800 mb-1">No matching articles found</h3>
          <p className="text-slate-500 text-sm mb-4">
            Try clearing your search filter or switching to another insight category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="px-4 py-2 rounded-xl bg-brand-navy text-white text-xs font-bold hover:opacity-95 transition-opacity cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Featured Latest Story Hero Card */}
          {featuredArticle && (
            <Link
              to={`/news/${featuredArticle._slug}`}
              className="block bg-gradient-to-br from-brand-navy via-slate-900 to-slate-800 text-white rounded-3xl p-6 sm:p-8 shadow-lg hover:shadow-xl transition-all group border border-slate-700/60"
            >
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-extrabold uppercase tracking-wider">
                  <Sparkles className="w-3 h-3" /> Latest Briefing
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-200 text-[11px] font-bold">
                  {featuredArticle._category?.label}
                </span>
                <span className="flex items-center gap-1 text-xs text-slate-300 font-medium">
                  <Clock className="w-3.5 h-3.5 text-brand-steel-light" />
                  {formatNewsDate(featuredArticle.Date, { includeTime: true, relative: true })}
                </span>
                <span className="flex items-center gap-1 text-xs text-slate-300 font-medium">
                  <BookOpen className="w-3.5 h-3.5 text-brand-steel-light" />
                  {featuredArticle._readTime}
                </span>
              </div>

              <h3 className="font-heading text-xl sm:text-3xl font-extrabold text-white mb-3 leading-snug group-hover:text-brand-steel-light transition-colors">
                {featuredArticle._displayTitle}
              </h3>

              {Array.isArray(featuredArticle._metrics) && featuredArticle._metrics.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {featuredArticle._metrics.map((metric) => (
                    <span
                      key={metric}
                      className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-xs font-bold text-emerald-200"
                    >
                      {metric}
                    </span>
                  ))}
                </div>
              )}

              <p className="text-slate-300 text-sm sm:text-base line-clamp-3 mb-6 max-w-4xl leading-relaxed">
                {featuredArticle._excerpt}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                  <User className="w-3.5 h-3.5 text-brand-steel-light" />
                  <span>{featuredArticle.Author || 'Urbanspan Market Desk'}</span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-brand-navy font-extrabold text-xs sm:text-sm group-hover:bg-brand-steel-light transition-colors whitespace-nowrap">
                  Read Full Briefing <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          )}

          {/* Results Meta */}
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium px-1">
            <span>
              Showing <strong className="text-slate-800">{visibleArticles.length + (featuredArticle ? 1 : 0)}</strong> of{' '}
              <strong className="text-slate-800">{filteredArticles.length}</strong> insights
            </span>
            {searchQuery.trim() && (
              <span>
                Filtered by <strong className="text-slate-800">&ldquo;{searchQuery.trim()}&rdquo;</strong>
              </span>
            )}
          </div>

          {/* Articles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {visibleArticles.map((article, idx) => (
              <Link
                to={`/news/${article._slug}`}
                key={article.ID || idx}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-brand-steel/40 transition-all overflow-hidden flex flex-col group cursor-pointer"
              >
                <div className="p-5 sm:p-6 flex-1 flex flex-col">
                  {/* Top Metadata Row */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                        article._category?.badgeClass || 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {article._category?.label || 'Insight'}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1 shrink-0">
                      <BookOpen className="w-3 h-3" />
                      {article._readTime}
                    </span>
                  </div>

                  {/* Date Row */}
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-steel mb-2.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{formatNewsDate(article.Date, { includeTime: true, relative: true })}</span>
                  </div>

                  {/* Title */}
                  <h3 className="font-heading text-lg font-bold text-brand-navy mb-2.5 line-clamp-2 leading-snug group-hover:text-brand-steel transition-colors">
                    {article._displayTitle}
                  </h3>

                  {/* Key Metric Pills */}
                  {Array.isArray(article._metrics) && article._metrics.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {article._metrics.map((metric) => (
                        <span
                          key={metric}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/80 text-[11px] font-semibold"
                        >
                          {metric}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Clean Plain-Text Excerpt */}
                  <p className="text-slate-600 text-sm line-clamp-3 mb-5 flex-1 leading-relaxed">
                    {article._excerpt}
                  </p>

                  {/* Footer */}
                  <div className="flex items-center justify-between gap-3 mt-auto pt-3.5 border-t border-slate-100">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 min-w-0">
                      <User className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{article.Author || 'Urbanspan Desk'}</span>
                    </div>
                    <span className="text-brand-steel group-hover:text-brand-navy font-bold text-xs sm:text-sm flex items-center gap-1 transition-colors whitespace-nowrap shrink-0">
                      Read <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Load More Pagination */}
          {remainingCount > 0 && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white border border-slate-300 hover:border-brand-navy hover:bg-brand-navy hover:text-white text-slate-800 font-bold text-sm shadow-2xs transition-all cursor-pointer"
              >
                <span>Load More Insights ({remainingCount} more)</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
