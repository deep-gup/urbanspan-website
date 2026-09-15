import React, { useState } from 'react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';

const QUICK_TOPICS = [
  { id: 'tmt', label: 'Fe-550D TMT Rebar Quote', defaultText: 'Hello Urbanspan, I would like to get a spot price quote for BIS-certified Fe-550D TMT Rebars (SKYSAIL / Primary Steel).' },
  { id: 'structural', label: 'Structural Steel (Beams/Channels)', defaultText: 'Hello Urbanspan, I would like to inquire about structural steel sections (ISMB Beams, ISMC Channels, Angles, Plates).' },
  { id: 'mandi', label: 'Live Mandi Spot Price Inquiry', defaultText: 'Hello Urbanspan, I am checking today\'s Mandi spot benchmarks for Raipur / Mandi Gobindgarh / Indore.' },
  { id: 'custom', label: 'Other Bulk Project Sourcing', defaultText: 'Hello Urbanspan, I have a commercial project steel requirement and would like to speak with a sales engineer.' }
];

export default function WhatsAppQuickQuote() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(QUICK_TOPICS[0]);
  const [customNotes, setCustomNotes] = useState('');

  const handleSendWhatsApp = (topicObj = selectedTopic, extraNotes = customNotes) => {
    let message = topicObj.defaultText;
    if (extraNotes && extraNotes.trim().length > 0) {
      message += '\n\nSpecific Project Requirements: ' + extraNotes.trim();
    }
    
    // GA4 Telemetry
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'contact_whatsapp_click', {
        event_category: 'conversion',
        event_label: topicObj.id,
        page_path: window.location.pathname
      });
    }

    const waUrl = 'https://wa.me/919425922225?text=' + encodeURIComponent(message);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-20 right-4 lg:bottom-6 lg:left-6 sm:bottom-20 sm:left-6 z-40 font-sans">
      {/* Expanded Quick Quote Drawer */}
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-xs">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-black tracking-tight">Instant WhatsApp RFQ</h3>
                <p className="text-xs text-emerald-100 flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
                  Sales Engineers Online (+91-94259-22225)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-7 h-7 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all cursor-pointer"
              aria-label="Close WhatsApp Quick Quote"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 space-y-3 bg-slate-50/50">
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Select your requirement below to launch WhatsApp with an instant quote request:
            </p>

            <div className="space-y-2">
              {QUICK_TOPICS.map((topic) => {
                const isSelected = selectedTopic.id === topic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setSelectedTopic(topic)}
                    className={"w-full text-left p-2.5 rounded-2xl border transition-all text-xs font-semibold flex items-center justify-between cursor-pointer " + (
                      isSelected
                        ? "bg-emerald-50 border-emerald-500 text-emerald-950 shadow-xs"
                        : "bg-white border-slate-200 hover:border-slate-300 text-slate-700"
                    )}
                  >
                    <span>{topic.label}</span>
                    {isSelected && <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1 uppercase tracking-wider">
                Optional Notes (Tonnage / Delivery City):
              </label>
              <input
                type="text"
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="e.g. 50 MT Fe-550D for Pithampur site"
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            <button
              type="button"
              onClick={() => handleSendWhatsApp(selectedTopic, customNotes)}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white rounded-2xl font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Continue to WhatsApp (+91-94259-22225)</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Action Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="group flex items-center gap-2.5 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-xl hover:shadow-2xl shadow-emerald-600/30 transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
        aria-label="Instant WhatsApp Quote"
      >
        <MessageCircle className="w-5 h-5 text-white" />
        <span className="text-xs font-extrabold tracking-wide uppercase pr-0.5">
          Instant WhatsApp RFQ
        </span>
        <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
      </button>
    </div>
  );
}
