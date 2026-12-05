import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import { Link } from 'react-router-dom';
import { Clock, ArrowRight, Newspaper, BookOpen } from 'lucide-react';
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

export default function LatestNewsPreview() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await fetch(NEWS_CSV_URL, { cache: 'no-store' });
        const csvText = await response.text();

        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const sortedData = sortNewsArticles(results.data || [], 'newest');
            setArticles(sortedData.slice(0, 3));
            setLoading(false);
          },
          error: () => {
            setLoading(false);
          },
        });
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchNews();
  }, []);

  if (loading || articles.length === 0) return null;

  return (
    <div className="bg-slate-50 py-16 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-4">
          <div>
            <h2 className="font-heading text-3xl font-bold text-brand-navy flex items-center gap-3">
              <Newspaper className="w-8 h-8 text-brand-steel" />
              Latest Insights &amp; Market News
            </h2>
            <p className="text-slate-600 mt-2 max-w-2xl text-sm">
              Stay ahead of the curve with real-time updates on steel trends and industry shifts.
            </p>
          </div>
          <Link
            to="/news"
            className="px-6 py-2.5 rounded-full bg-white border border-brand-navy text-brand-navy font-bold text-sm hover:bg-brand-navy hover:text-white transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            View All News <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {articles.map((article, idx) => {
            const cat = classifyArticle(article);
            const displayTitle = cleanNewsTitle(article.Title);
            const metrics = extractMetricPills(article);
            const excerpt = stripMarkdown(article.Content, 180);
            const readTime = estimateReadTime(article.Content);
            return (
              <Link
                to={`/news/${getArticleSlug(article)}`}
                key={article.ID || idx}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col group cursor-pointer hover:-translate-y-1"
              >
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${cat.badgeClass}`}
                    >
                      {cat.label}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                      <BookOpen className="w-3 h-3" /> {readTime}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-steel mb-2">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatNewsDate(article.Date, { includeTime: true, relative: true })}</span>
                  </div>

                  <h3 className="font-heading text-lg font-bold text-brand-navy mb-2 line-clamp-2 group-hover:text-brand-steel transition-colors">
                    {displayTitle}
                  </h3>

                  {metrics.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                      {metrics.slice(0, 2).map((m) => (
                        <span
                          key={m}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/80 text-[10px] font-semibold"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="text-slate-600 text-sm line-clamp-3 mb-4 flex-1 leading-relaxed">
                    {excerpt}
                  </p>

                  <div className="flex items-center justify-end mt-auto pt-4 border-t border-slate-50">
                    <span className="text-brand-steel group-hover:text-brand-navy font-bold text-sm flex items-center gap-1 transition-colors whitespace-nowrap">
                      Read More <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
