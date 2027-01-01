import React, { useState } from 'react';
import { MessageCircle, X, Send, Sparkles, PhoneCall, CheckCircle2 } from 'lucide-react';
import { submitDynamicFormByName } from '../services/headlessApi';

const QUICK_TOPICS = [
  { id: 'tmt', label: 'Fe-550D TMT Rebar Quote', defaultText: 'Hello Urbanspan, I would like to get a spot price quote for BIS-certified Fe-550D TMT Rebars (SAIL / Jindal Panther / Primary Steel).' },
  { id: 'structural', label: 'Structural Steel (Beams/Channels)', defaultText: 'Hello Urbanspan, I would like to inquire about structural steel sections (ISMB Beams, ISMC Channels, Angles, Plates).' },
  { id: 'mandi', label: 'Live Mandi Spot Price Inquiry', defaultText: 'Hello Urbanspan, I am checking today\'s Mandi spot benchmarks for Raipur / Mandi Gobindgarh / Indore.' },
  { id: 'custom', label: 'Other Bulk Project Sourcing', defaultText: 'Hello Urbanspan, I have a commercial project steel requirement and would like to speak with a sales engineer.' }
];

export default function WhatsAppQuickQuote() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState('whatsapp');
  const [selectedTopic, setSelectedTopic] = useState(QUICK_TOPICS[0]);
  const [customNotes, setCustomNotes] = useState('');
  const [quickName, setQuickName] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [callbackSending, setCallbackSending] = useState(false);
  const [callbackSent, setCallbackSent] = useState(false);

  const handleSendWhatsApp = (topicObj = selectedTopic, extraNotes = customNotes) => {
    let message = topicObj.defaultText;
    if (extraNotes && extraNotes.trim().length > 0) {
      message += '\n\nSpecific Project Requirements: ' + extraNotes.trim();
    }

    // Fire-and-forget CRM lead log if visitor entered their phone number
    const cleanPhone = (quickPhone || '').trim();
    if (cleanPhone.length >= 7) {
      submitDynamicFormByName('lead_capture', {
        name: (quickName || '').trim() || 'WhatsApp Visitor',
        phone: cleanPhone,
        notes: `[WhatsApp Quick Quote: ${topicObj.label}] ${extraNotes ? extraNotes.trim() : ''}`.trim(),
        source: 'website_whatsapp'
      }).catch(() => {});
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

  const handleQuickCallback = async (e) => {
    e.preventDefault();
    if (!quickPhone.trim()) return;
    setCallbackSending(true);
    try {
      await submitDynamicFormByName('lead_capture', {
        name: quickName.trim() || 'Quick Callback Request',
        phone: quickPhone.trim(),
        notes: `[Quick Callback: ${selectedTopic.label}] ${customNotes ? customNotes.trim() : 'Requested immediate rate callback'}`.trim(),
        source: 'website_callback'
      });
      if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          event_category: 'callback_widget',
          event_label: selectedTopic.id
        });
      }
      setCallbackSent(true);
      setQuickName('');
      setQuickPhone('');
      setCustomNotes('');
    } catch (err) {
      console.warn('Quick callback submit warning:', err);
    } finally {
      setCallbackSending(false);
    }
  };

  return (
    <div className="fixed bottom-24 left-4 sm:left-6 z-40 font-sans">
      {/* Expanded Quick Quote Drawer */}
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-xs">
                {mode === 'callback' ? <PhoneCall className="w-5 h-5 text-white" /> : <MessageCircle className="w-5 h-5 text-white" />}
              </div>
              <div>
                <h3 className="text-sm font-black tracking-tight">Instant Quote Desk</h3>
                <p className="text-xs text-emerald-100 flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
                  Sales Engineers Online (+91-94259-22225)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => { setIsOpen(false); setCallbackSent(false); }}
              className="w-7 h-7 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all cursor-pointer"
              aria-label="Close Quick Quote"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mode Tabs: WhatsApp vs 10-Second Callback */}
          <div className="grid grid-cols-2 gap-1 p-2 bg-slate-100 border-b border-slate-200">
            <button
              type="button"
              onClick={() => { setMode('whatsapp'); setCallbackSent(false); }}
              className={`py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === 'whatsapp' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
            </button>
            <button
              type="button"
              onClick={() => { setMode('callback'); setCallbackSent(false); }}
              className={`py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === 'callback' ? 'bg-white text-brand-navy shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5" /> Request Callback
            </button>
          </div>

          {/* Body */}
          {mode === 'callback' ? (
            <div className="p-4 bg-slate-50/50">
              {callbackSent ? (
                <div className="text-center py-4 space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h4 className="text-sm font-black text-slate-900">Callback Requested!</h4>
                  <p className="text-xs text-slate-600">Our Indore sales engineer has been alerted and will call you shortly with today&apos;s best rate.</p>
                </div>
              ) : (
                <form onSubmit={handleQuickCallback} className="space-y-3">
                  <p className="text-xs text-slate-600 font-medium">
                    Drop your number and our sales desk will call back within 15 minutes with today&apos;s mill rate:
                  </p>
                  <input
                    type="text"
                    placeholder="Your Name *"
                    required
                    value={quickName}
                    onChange={(e) => setQuickName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                  <input
                    type="tel"
                    placeholder="Phone / WhatsApp Number *"
                    required
                    value={quickPhone}
                    onChange={(e) => setQuickPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                  <input
                    type="text"
                    placeholder="Requirement (e.g. 20 MT 12mm TMT, Indore)"
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={callbackSending}
                    className="w-full py-2.5 px-4 bg-brand-navy hover:opacity-95 text-white rounded-2xl font-bold text-xs shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>{callbackSending ? 'Alerting Sales Team...' : 'Get Rate Callback'}</span>
                  </button>
                </form>
              )}
            </div>
          ) : (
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
          )}
        </div>
      )}

      {/* Circular Floating Action Button — stacked vertically above Sales Support on left */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-2xl shadow-emerald-600/30 hover:scale-110 active:scale-95 transition-all duration-300 relative group cursor-pointer"
        aria-label="Instant Quote / WhatsApp"
        title="Instant Quote / WhatsApp"
      >
        <MessageCircle className="w-6 h-6 stroke-[2.5] text-white" />
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-300 rounded-full border-2 border-slate-950 animate-pulse"></span>
        <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-full ml-3 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold whitespace-nowrap shadow-lg">
          Instant Quote / WhatsApp
        </span>
      </button>
    </div>
  );
}
