import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Truck, MapPin, ShieldCheck, Clock, FileCheck2, Phone, Mail, ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';

export default function ShippingPolicyPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="pt-28 pb-20 bg-slate-50 min-h-screen">
      <SEO
        title="Shipping & Delivery Policy (Pan-India MOQ Dispatch) | Urbanspan Infrastructure"
        description="Urbanspan Infrastructure offers Pan-India shipping and trailer dispatch across Madhya Pradesh and nationwide when Minimum Order Quantity (MOQ) is met. Weighbridge verified billing & NABL MTC included."
        url="https://urbanspaninfra.co.in/shipping-policy"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-12 space-y-8">
          <div className="border-b border-slate-200 pb-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-steel/10 text-brand-navy border border-brand-steel/20 text-xs font-bold uppercase tracking-wider mb-3">
              <Truck className="w-3.5 h-3.5 text-brand-steel" /> Commercial Logistics &amp; Dispatch
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-black text-brand-navy">
              Shipping &amp; Delivery Policy
            </h1>
            <p className="text-slate-600 text-sm sm:text-base mt-2 leading-relaxed">
              Urbanspan Infrastructure Private Limited provides reliable bulk steel dispatch across <strong>all of Madhya Pradesh and Pan-India</strong> whenever the applicable Minimum Order Quantity (MOQ) is met.
            </p>
          </div>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-brand-navy flex items-center gap-2">
              <MapPin className="w-5 h-5 text-brand-steel" /> 1. Pan-India Delivery Coverage &amp; MOQ
            </h2>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
              We ship everywhere across India — including Indore, Pithampur, Bhopal, Ujjain, Dewas, Gwalior, Jabalpur, Ratlam, Sagar, Singrauli, and nationwide project sites across Rajasthan, Gujarat, Maharashtra, Chhattisgarh, Uttar Pradesh, and other states — subject to meeting the Minimum Order Quantity (MOQ) for the requested product and route.
            </p>
            <ul className="list-disc pl-5 text-slate-700 text-sm sm:text-base space-y-1.5">
              <li><strong>Indore &amp; Local MP Dispatches:</strong> Flexible part-load and full-truckload dispatches from our 115 Scheme 97, Vanijyak Mandi stockyard.</li>
              <li><strong>Outstation MP &amp; Pan-India Dispatches:</strong> Available everywhere across India for orders meeting full trailer/truck MOQ (typically 15–35 MT per consignment, or confirmed direct mill-gate allocation).</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-brand-navy flex items-center gap-2">
              <Clock className="w-5 h-5 text-brand-steel" /> 2. Dispatch &amp; Transit Timelines
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold uppercase text-brand-steel">Indore &amp; Pithampur</p>
                <p className="text-lg font-black text-slate-900 mt-1">Same Day – 24 Hrs</p>
                <p className="text-xs text-slate-500 mt-1">From order &amp; payment confirmation</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold uppercase text-brand-steel">Rest of Madhya Pradesh</p>
                <p className="text-lg font-black text-slate-900 mt-1">24 – 48 Hours</p>
                <p className="text-xs text-slate-500 mt-1">Dedicated highway trailer fleet</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold uppercase text-brand-steel">Pan-India (MOQ Met)</p>
                <p className="text-lg font-black text-slate-900 mt-1">2 – 5 Business Days</p>
                <p className="text-xs text-slate-500 mt-1">Direct mill or Indore hub dispatch</p>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-brand-navy flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-brand-steel" /> 3. Freight Basis &amp; Mandatory Dispatch Documents
            </h2>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
              Orders may be booked on an <strong>Ex-Plant / Ex-Godown</strong> basis (buyer-arranged transport) or <strong>F.O.R. Project Site</strong> basis (freight quoted transparently per MT in the Proforma Invoice prior to dispatch). Applicable statutory GST (18%) and freight charges are itemized clearly before dispatch.
            </p>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
              Every dispatched consignment is accompanied by:
            </p>
            <ul className="list-disc pl-5 text-slate-700 text-sm sm:text-base space-y-1.5">
              <li>GST Tax Invoice &amp; Government E-Way Bill</li>
              <li>Computerized Weighbridge Weight Slip (Gross, Tare &amp; Net Weight)</li>
              <li>Lorry Receipt (LR) &amp; Driver Contact Details</li>
              <li>Batch-Specific NABL-Accredited Mill Test Certificate (MTC) for BIS compliance</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-brand-navy flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-brand-steel" /> 4. Site Unloading &amp; Weighment Verification
            </h2>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
              Unloading arrangements (crane/labor) at the destination project site are the responsibility of the buyer unless explicitly contracted otherwise. Buyers are requested to verify the weighbridge slip, bundle count, and steel grade markings at the time of unloading before signing the Proof of Delivery (POD). Please review our{' '}
              <Link to="/return-policy" className="text-brand-steel font-bold underline hover:text-brand-navy">
                Return &amp; Shortage Policy
              </Link>{' '}
              for full details.
            </p>
          </section>

          <section className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs sm:text-sm text-slate-600 space-y-1">
              <p className="font-bold text-slate-900">Urbanspan Infrastructure Private Limited</p>
              <p>115 Scheme 97, Vanijyak Mandi, Indore, Madhya Pradesh 452009, India</p>
              <p className="flex flex-wrap items-center gap-3 pt-1">
                <a href="tel:+919425922225" className="inline-flex items-center gap-1 font-bold text-brand-steel hover:underline">
                  <Phone className="w-3.5 h-3.5" /> +91 94259 22225
                </a>
                <a href="mailto:support@urbanspaninfra.co.in" className="inline-flex items-center gap-1 font-bold text-brand-steel hover:underline">
                  <Mail className="w-3.5 h-3.5" /> support@urbanspaninfra.co.in
                </a>
              </p>
            </div>
            <Link
              to="/rfq"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-brand-navy hover:opacity-95 text-white font-bold text-xs sm:text-sm shrink-0"
            >
              <span>Check Freight &amp; MOQ Quote</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
