import React, { useState } from 'react';
import { PhoneCall, CheckCircle2, AlertCircle, Send, Sparkles } from 'lucide-react';
import { submitDynamicFormByName } from '../services/headlessApi';

export default function QuickRateStrip({
  contextLabel = 'Article Reader',
  heading = "Check Today's Delivered TMT & Steel Rate in Your City",
  subheading = 'Enter your name and WhatsApp / phone number — our Indore sales desk will call back within 15 minutes with today\'s ex-yard & F.O.R. dispatch rate.'
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await submitDynamicFormByName('lead_capture', {
        name: name.trim(),
        phone: phone.trim(),
        destination: city.trim() || null,
        city: city.trim() || null,
        notes: `[Inline Rate Check: ${contextLabel}]${city.trim() ? ` Delivery City: ${city.trim()}` : ''}`,
        source: 'website_inline_rate_strip'
      });

      if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          event_category: 'inline_rate_strip',
          event_label: contextLabel
        });
      }

      setSubmitted(true);
      setName('');
      setPhone('');
      setCity('');
    } catch (err) {
      setError(err?.response?.data?.error || 'Could not submit right now. Please call +91 94259 22225.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="my-10 bg-gradient-to-br from-slate-900 via-brand-navy to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-700/60">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[11px] font-extrabold uppercase tracking-wider mb-2.5">
            <Sparkles className="w-3 h-3" /> 15-Min Mill Rate Callback
          </span>
          <h3 className="font-heading text-xl sm:text-2xl font-black text-white leading-snug">
            {heading}
          </h3>
          <p className="text-slate-300 text-xs sm:text-sm mt-1.5 max-w-2xl leading-relaxed">
            {subheading}
          </p>
        </div>
        <div className="hidden sm:flex w-11 h-11 rounded-2xl bg-white/10 items-center justify-center shrink-0 border border-white/15">
          <PhoneCall className="w-5 h-5 text-emerald-300" />
        </div>
      </div>

      {submitted ? (
        <div className="bg-emerald-500/15 border border-emerald-400/30 rounded-2xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-300 shrink-0" />
          <div>
            <p className="text-sm font-bold text-white">Rate request received!</p>
            <p className="text-xs text-emerald-100 mt-0.5">
              Our sales desk has been alerted and will share today&apos;s delivered rate on your phone / WhatsApp shortly.
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Your Name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/95 text-slate-900 placeholder:text-slate-500 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
            <input
              type="tel"
              required
              placeholder="Phone / WhatsApp *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/95 text-slate-900 placeholder:text-slate-500 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
            <input
              type="text"
              placeholder="Delivery City (e.g. Indore, Ujjain)"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/95 text-slate-900 placeholder:text-slate-500 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          {error && (
            <div className="text-xs text-rose-200 bg-rose-500/20 border border-rose-400/30 px-3 py-2 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-slate-300">
              SAIL TMT, Jindal Panther, Bhumija, GK, Structural Steel &amp; Pipes • Direct Mill &amp; Indore Yard Dispatch
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Alerting Sales Desk...' : "Get Today's Rate"}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
