import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ClipboardCheck, Scale, Phone, Mail, ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';

export default function ReturnPolicyPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="pt-28 pb-20 bg-slate-50 min-h-screen">
      <SEO
        title="Return, Refund & Delivery Verification Policy | Urbanspan Infrastructure"
        description="Commercial return and delivery verification policy for Urbanspan Infrastructure Pvt. Ltd. All sales are final once material is received and verified without shortage."
        url="https://urbanspaninfra.co.in/return-policy"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-12 space-y-8">
          <div className="border-b border-slate-200 pb-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold uppercase tracking-wider mb-3">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600" /> B2B Commercial Steel Terms
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-black text-brand-navy">
              Return &amp; Delivery Verification Policy
            </h1>
            <p className="text-slate-600 text-sm sm:text-base mt-2 leading-relaxed">
              Due to the commodity nature, daily mill pricing, and specialized heavy-freight logistics of construction and structural steel, Urbanspan Infrastructure Private Limited follows a strict <strong>No-Return Policy once material is received and verified without shortage</strong>.
            </p>
          </div>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-brand-navy flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-brand-steel" /> 1. No Returns After Receipt &amp; Verification
            </h2>
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-amber-950 text-sm sm:text-base leading-relaxed">
              <strong>Final Sale Policy:</strong> Once steel material (TMT rebars, structural sections, plates, coils, or binding wire) is delivered to the buyer&apos;s designated site or warehouse and acknowledged without any reported shortage, <strong>no returns, exchanges, or refunds are accepted</strong>.
            </div>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
              Orders confirmed and invoiced cannot be cancelled or returned after dispatch from the mill or Indore warehousing hub.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-brand-navy flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-brand-steel" /> 2. Mandatory Inspection at the Time of Unloading
            </h2>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
              To ensure complete transparency, buyers or their authorized site engineers are required to inspect every consignment <strong>at the time of delivery prior to signing the Delivery Challan / Proof of Delivery (POD)</strong>:
            </p>
            <ul className="list-disc pl-5 text-slate-700 text-sm sm:text-base space-y-1.5">
              <li>Verify computerized weighbridge weight against the invoice and weighment slip.</li>
              <li>Verify bundle count, diameter sizes (e.g., 8mm–32mm), and brand/BIS grade embossing.</li>
              <li>Verify the accompanying batch Mill Test Certificate (MTC) and E-Way Bill documentation.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-brand-navy flex items-center gap-2">
              <Scale className="w-5 h-5 text-brand-steel" /> 3. Shortage Reporting &amp; Resolution
            </h2>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
              If a genuine weight shortage or material discrepancy is identified <strong>at the time of receipt/unloading</strong> (exceeding standard BIS / weighbridge tolerance):
            </p>
            <ul className="list-disc pl-5 text-slate-700 text-sm sm:text-base space-y-1.5">
              <li>Record the exact verified shortage on the Delivery Challan / POD signed by both the site receiver and truck driver before the vehicle departs.</li>
              <li>Share the destination weighbridge slip and photos within <strong>24 hours of delivery</strong> via WhatsApp/Phone at <strong>+91 94259 22225</strong> or email at <strong>support@urbanspaninfra.co.in</strong>.</li>
              <li>Upon verification with our dispatch weighbridge record, Urbanspan will promptly issue a GST Credit Note or arrange balance quantity adjustment on your next consignment.</li>
            </ul>
            <p className="text-slate-600 text-xs sm:text-sm pt-1">
              Claims raised after clean POD sign-off or after material has been shifted/consumed on site cannot be entertained. See our{' '}
              <Link to="/shipping-policy" className="text-brand-steel font-bold underline hover:text-brand-navy">
                Shipping &amp; Delivery Policy
              </Link>{' '}
              for MOQ and Pan-India dispatch details.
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
              to="/contact"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-brand-navy hover:opacity-95 text-white font-bold text-xs sm:text-sm shrink-0"
            >
              <span>Contact Sales Support</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
