import React, { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ShieldCheck, CheckCircle2, ArrowRight, TrendingDown, 
  Clock, Award, FileText, ChevronDown, ChevronUp, 
  ShoppingBag, Sparkles, Building2, Truck, AlertCircle, 
  HelpCircle, Calculator, PhoneCall, ExternalLink, ArrowLeft
} from 'lucide-react';
import SEO from './SEO';
import { useCart } from '../context/CartContext';

export default function SailAlternativeComparison() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // Interactive Project Savings Calculator state
  const [projectTonnage, setProjectTonnage] = useState(50);
  const [sailRate, setSailRate] = useState(54000); // Benchmark market rate for SAIL Fe-500D/550D
  const skysailRate = 46300; // Urbanspan benchmark rate for SKYSAIL Fe-550D

  const [openFaq, setOpenFaq] = useState(0);
  const [addedSample, setAddedSample] = useState(false);

  // Financial calculations
  const savingsPerTon = Math.max(0, sailRate - skysailRate);
  const totalSavings = savingsPerTon * projectTonnage;
  const skysailTotal = skysailRate * projectTonnage;
  const sailTotal = sailRate * projectTonnage;
  const savingsPercent = sailRate > 0 ? ((savingsPerTon / sailRate) * 100).toFixed(1) : 0;

  // Mock product object for Cart integration
  const skysailProduct = useMemo(() => ({
    id: '2f1aa520-004c-4b6c-8b98-a2c78322b5b5',
    sku: 'TMT-SKY',
    name: 'SKYSAIL TMT',
    base_price: 46300,
    unit: 'ton',
    category: 'Rebars',
    image_url: 'https://storage.googleapis.com/distro-media-uploads-636146987319/products/1788169820473-a804e8d5-image_60457e2b.jpg.jpeg',
    tags: ['BIS Certified', 'Fe 550D', 'SAIL Alternative']
  }), []);

  const handleAddToCart = () => {
    addToCart(skysailProduct, Math.min(projectTonnage, 25));
    setAddedSample(true);
    setTimeout(() => setAddedSample(false), 2500);
  };

  const handleQuoteRedirect = () => {
    navigate('/rfq', {
      state: {
        preselectedProduct: skysailProduct,
        quantity: projectTonnage,
        notes: `Inquiry regarding SKYSAIL TMT (Fe-550D) as an alternative to SAIL TMT for a ${projectTonnage} MT project requirement.`
      }
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const faqs = [
    {
      q: "Is SKYSAIL TMT an approved structural alternative to SAIL TMT?",
      a: "Yes. Both SAIL TMT and SKYSAIL TMT are manufactured in strict compliance with Bureau of Indian Standards code BIS IS 1786:2008 for Fe-550D grade rebars. SKYSAIL delivers a minimum yield strength of 550 N/mm², tensile strength exceeding 600 N/mm², and minimum 14.5% elongation, making it fully compliant for multi-storey RCC columns, beams, rafts, and infrastructure foundations."
    },
    {
      q: "How much can a project save by choosing SKYSAIL instead of SAIL?",
      a: "At current market benchmark levels, SAIL TMT averages ₹53,000 to ₹56,000 per MT ex-stockyard, whereas SKYSAIL is quoted at ₹46,300 per MT on Urbanspan. This provides direct savings of ₹6,700 to ₹9,700 per metric ton. On a standard 100 MT commercial or residential project, developers save between ₹6.7 Lakh and ₹9.7 Lakh in raw material costs."
    },
    {
      q: "Do I receive a certified Mill Test Certificate (MTC) with SKYSAIL consignments?",
      a: "Absolutely. Every truckload of SKYSAIL TMT dispatched from Urbanspan includes an authentic batch-specific Mill Test Certificate (MTC) verifying physical tensile yield, elongation, carbon equivalent, and chemical analysis. You can also download your MTC anytime directly from the Urbanspan Customer Portal."
    },
    {
      q: "How quickly can SKYSAIL TMT be delivered to site compared to PSU stockyards?",
      a: "While PSU mills and SAIL stockyards often require a 2 to 4-week turnaround due to quota allocations and monthly rolling cycles, Urbanspan maintains ready floor stock in Indore and Raipur. Standard consignments dispatch within 24 to 48 hours with live digital GPS tracking."
    },
    {
      q: "What rebar sizes are available in SKYSAIL?",
      a: "SKYSAIL is stocked across all standard diameters: 8mm, 10mm, 12mm, 16mm, 20mm, 25mm, and 32mm in standard 12-meter lengths. Bundle weights and gauge tolerances adhere strictly to IS 1786 standards."
    }
  ];

  // Schema.org Structured Data for Google Rich Snippets
  const pageSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "name": "SKYSAIL TMT Rebars (Fe-550D High Ductility)",
        "image": ["https://storage.googleapis.com/distro-media-uploads-636146987319/products/1788169820473-a804e8d5-image_60457e2b.jpg.jpeg"],
        "description": "BIS IS 1786:2008 certified Fe-550D high-ductility TMT rebars. High strength primary alternative to SAIL TMT with verified Mill Test Certificate and immediate stockyard dispatch.",
        "sku": "TMT-SKY",
        "brand": {
          "@type": "Brand",
          "name": "SKYSAIL"
        },
        "offers": {
          "@type": "Offer",
          "url": "https://urbanspaninfra.co.in/compare/sail-tmt-alternative-skysail",
          "priceCurrency": "INR",
          "price": "46300.00",
          "priceValidUntil": "2026-12-31",
          "availability": "https://schema.org/InStock",
          "seller": {
            "@type": "Organization",
            "name": "Urbanspan Infrastructure Pvt. Ltd."
          }
        }
      },
      {
        "@type": "FAQPage",
        "mainEntity": faqs.map(item => ({
          "@type": "Question",
          "name": item.q,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": item.a
          }
        }))
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://urbanspaninfra.co.in/"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Product Catalog",
            "item": "https://urbanspaninfra.co.in/products"
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": "SAIL TMT Alternative: SKYSAIL Fe-550D",
            "item": "https://urbanspaninfra.co.in/compare/sail-tmt-alternative-skysail"
          }
        ]
      }
    ]
  };

  return (
    <div className="pt-24 pb-20 bg-slate-50 min-h-screen selection:bg-brand-steel selection:text-white">
      <SEO 
        title="Skysail TMT Price Today (₹46,300/MT) vs SAIL TMT — Fe-550D Specs & Indore Stock"
        description="Check Skysail Fe-550D TMT price today (₹46,300/MT ex-yard) vs SAIL TMT. BIS IS 1786:2008 certified, batch NABL MTC, 24–48h dispatch from Indore, and save up to ₹7,700/MT."
        keywords="skysail steel, skysail tmt, skysail tmt price today, SAIL TMT alternative, SAIL vs SKYSAIL TMT, SAIL steel price today, Fe 550D TMT bars wholesale, steel distributor Indore Raipur"
        url="https://urbanspaninfra.co.in/compare/sail-tmt-alternative-skysail"
        image="https://storage.googleapis.com/distro-media-uploads-636146987319/products/1788169820473-a804e8d5-image_60457e2b.jpg.jpeg"
        structuredData={pageSchema}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <div className="mb-6">
          <Link 
            to="/products"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-brand-steel transition-colors uppercase tracking-wider"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Steel Catalog
          </Link>
        </div>

        {/* Hero Section */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-xl mb-12 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-steel/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-steel/10 text-brand-navy border border-brand-steel/20 text-xs font-black uppercase tracking-wider mb-4">
              <Sparkles className="w-3.5 h-3.5 text-brand-steel" /> Primary Steel Alternative Guide
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 leading-tight tracking-tight mb-4">
              Looking for <span className="text-brand-steel border-b-4 border-brand-steel/40">SAIL TMT</span>? Discover SKYSAIL Fe-550D.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-6">
              Contractors and developers across Central India face long PSU allocation queues and rigid quotas for SAIL steel. 
              <strong> SKYSAIL TMT</strong> provides the exact same <strong>BIS IS 1786:2008 Fe-550D</strong> structural strength with 
              <strong> immediate 24–48h stockyard dispatch</strong> — cutting your steel budget by <strong>₹6,500 to ₹9,500 per MT</strong>.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <span className="text-[10px] uppercase font-extrabold text-slate-400 block tracking-wider">BIS Standard</span>
                <span className="text-sm font-black text-slate-900 flex items-center gap-1 mt-0.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> IS 1786:2008
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <span className="text-[10px] uppercase font-extrabold text-slate-400 block tracking-wider">Benchmark Rate</span>
                <span className="text-sm font-black text-brand-steel-light mt-0.5 block">
                  ₹46,300 <span className="text-xs font-semibold text-slate-500">/ MT</span>
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <span className="text-[10px] uppercase font-extrabold text-slate-400 block tracking-wider">Average Savings</span>
                <span className="text-sm font-black text-emerald-700 flex items-center gap-1 mt-0.5">
                  <TrendingDown className="w-4 h-4" /> ~14% Less
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <span className="text-[10px] uppercase font-extrabold text-slate-400 block tracking-wider">Loading Time</span>
                <span className="text-sm font-black text-slate-900 flex items-center gap-1 mt-0.5">
                  <Clock className="w-4 h-4 text-blue-600" /> 24–48 Hours
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Interactive Project Savings Calculator */}
        <div className="bg-gradient-to-br from-brand-navy-dark via-slate-900 to-brand-navy text-white rounded-3xl p-6 sm:p-10 shadow-2xl mb-12 border border-slate-800">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-steel-light uppercase tracking-wider mb-1">
                  <Calculator className="w-4 h-4" /> Live Commercial Sourcing Tool
                </span>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                  Calculate Your Project Sourcing Savings
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  Compare your procurement costs when substituting standard SAIL allocation with ready-stock SKYSAIL Fe-550D.
                </p>
              </div>

              <div className="bg-emerald-500/20 border border-emerald-500/30 px-4 py-2 rounded-2xl text-center self-start sm:self-auto">
                <span className="text-[10px] uppercase font-extrabold text-emerald-300 block">Net Saving Rate</span>
                <span className="text-xl font-black text-emerald-400">₹{savingsPerTon.toLocaleString('en-IN')}/MT</span>
              </div>
            </div>

            {/* Slider Controls */}
            <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 mb-8">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                  Project Requirement (Tonnage):
                </label>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black text-white">{projectTonnage}</span>
                  <span className="text-xs text-slate-400 font-bold">Metric Tons (MT)</span>
                </div>
              </div>

              <input 
                type="range"
                min="10"
                max="500"
                step="5"
                value={projectTonnage}
                onChange={(e) => setProjectTonnage(Number(e.target.value))}
                className="w-full h-2.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-steel mb-4"
              />

              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>10 MT (Residential Villa)</span>
                <span>100 MT (Commercial Complex)</span>
                <span>500 MT (Infrastructure/Bridge)</span>
              </div>
            </div>

            {/* Comparison Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {/* SAIL Cost */}
              <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Estimated SAIL TMT Cost
                </span>
                <span className="text-2xl font-black text-slate-300 block">
                  ₹{sailTotal.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] text-slate-400 block mt-1">
                  @ ₹{sailRate.toLocaleString('en-IN')}/MT benchmark
                </span>
              </div>

              {/* SKYSAIL Cost */}
              <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
                <span className="text-[11px] font-bold text-brand-steel-light uppercase tracking-wider block mb-1">
                  SKYSAIL Fe-550D Cost
                </span>
                <span className="text-2xl font-black text-white block">
                  ₹{skysailTotal.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] text-emerald-400 block mt-1 font-semibold">
                  @ ₹{skysailRate.toLocaleString('en-IN')}/MT ex-plant
                </span>
              </div>

              {/* Net Savings */}
              <div className="bg-emerald-500/15 border border-emerald-500/40 p-5 rounded-2xl">
                <span className="text-[11px] font-extrabold text-emerald-300 uppercase tracking-wider block mb-1 flex items-center gap-1">
                  <TrendingDown className="w-3.5 h-3.5" /> Total Direct Project Savings
                </span>
                <span className="text-3xl font-black text-emerald-400 block">
                  ₹{totalSavings.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] text-emerald-200 block mt-1 font-bold">
                  Saves {savingsPercent}% on your steel bill
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <button
                onClick={handleQuoteRedirect}
                className="w-full sm:w-auto flex-1 py-3.5 px-6 rounded-2xl bg-brand-steel hover:bg-brand-steel-light text-slate-950 font-black text-sm transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <span>Request Firm Quote for {projectTonnage} MT</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={handleAddToCart}
                className={`w-full sm:w-auto py-3.5 px-6 rounded-2xl border font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  addedSample 
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                }`}
              >
                {addedSample ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-white" />
                    <span>Added 25 MT to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-brand-steel-light" />
                    <span>Add 25 MT Lot to Cart</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Section 3: Technical Head-to-Head Comparison Table */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm mb-12">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Head-to-Head Engineering &amp; Commercial Comparison
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Factual technical comparison based on Bureau of Indian Standards code IS 1786:2008 and current Central India mandi benchmarks.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-extrabold bg-slate-50/50">
                  <th className="py-3 px-4">Evaluation Parameter</th>
                  <th className="py-3 px-4 text-slate-600">SAIL TMT (PSU Primary)</th>
                  <th className="py-3 px-4 bg-brand-steel/5 text-brand-navy font-black border-l border-r border-brand-steel/20">
                    SKYSAIL TMT (Urbanspan)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                
                {/* Standard */}
                <tr className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">BIS Certification Standard</td>
                  <td className="py-3.5 px-4 text-slate-600">IS 1786:2008 (Fe-500D / Fe-550D)</td>
                  <td className="py-3.5 px-4 bg-brand-steel/5 font-extrabold text-emerald-800 border-l border-r border-brand-steel/20 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> IS 1786:2008 (Fe-550D Certified)
                  </td>
                </tr>

                {/* Strength */}
                <tr className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">Min. Yield Strength (YS)</td>
                  <td className="py-3.5 px-4 text-slate-600">500 or 550 N/mm²</td>
                  <td className="py-3.5 px-4 bg-brand-steel/5 font-extrabold text-slate-900 border-l border-r border-brand-steel/20">
                    ≥ 550 N/mm² (High Ductility)
                  </td>
                </tr>

                {/* Tensile */}
                <tr className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">Ultimate Tensile Strength (UTS)</td>
                  <td className="py-3.5 px-4 text-slate-600">≥ 565 – 600 N/mm²</td>
                  <td className="py-3.5 px-4 bg-brand-steel/5 font-extrabold text-slate-900 border-l border-r border-brand-steel/20">
                    ≥ 600 N/mm² (UTS/YS Ratio ≥ 1.08)
                  </td>
                </tr>

                {/* Elongation */}
                <tr className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">Elongation at Fracture</td>
                  <td className="py-3.5 px-4 text-slate-600">≥ 14.5% (Seismic resistant)</td>
                  <td className="py-3.5 px-4 bg-brand-steel/5 font-extrabold text-emerald-800 border-l border-r border-brand-steel/20">
                    ≥ 14.5% (Superior earthquake ductility)
                  </td>
                </tr>

                {/* Benchmark Rate */}
                <tr className="hover:bg-slate-50/60 transition-colors bg-amber-50/30">
                  <td className="py-3.5 px-4 font-black text-slate-900">Ex-Plant Benchmark Rate</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-700">
                    ~₹53,000 – ₹56,000 / MT
                  </td>
                  <td className="py-3.5 px-4 bg-brand-steel/10 font-black text-brand-navy border-l border-r border-brand-steel/20">
                    ₹46,300 / MT <span className="text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded font-bold ml-1">Save ~₹7,700/MT</span>
                  </td>
                </tr>

                {/* Turnaround */}
                <tr className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">Stockyard Dispatch Turnaround</td>
                  <td className="py-3.5 px-4 text-rose-600 font-semibold">
                    10 to 25 Days (Quota queues)
                  </td>
                  <td className="py-3.5 px-4 bg-brand-steel/5 font-extrabold text-emerald-700 border-l border-r border-brand-steel/20">
                    24 to 48 Hours (Ready floor inventory)
                  </td>
                </tr>

                {/* Order Minimums */}
                <tr className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">Minimum Order Quantity (MOQ)</td>
                  <td className="py-3.5 px-4 text-slate-600">Strict trailer load (25–40 MT)</td>
                  <td className="py-3.5 px-4 bg-brand-steel/5 font-extrabold text-slate-900 border-l border-r border-brand-steel/20">
                    From 1 MT to 500+ MT custom batches
                  </td>
                </tr>

                {/* MTC */}
                <tr className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">Mill Test Certificate (MTC)</td>
                  <td className="py-3.5 px-4 text-slate-600">Issued by SAIL branch office</td>
                  <td className="py-3.5 px-4 bg-brand-steel/5 font-extrabold text-slate-900 border-l border-r border-brand-steel/20">
                    Batch-specific MTC with every dispatch &amp; portal download
                  </td>
                </tr>

                {/* Dimensions */}
                <tr className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">Available Rebar Sizes</td>
                  <td className="py-3.5 px-4 text-slate-600">8mm – 32mm (Dependent on rolling cycle)</td>
                  <td className="py-3.5 px-4 bg-brand-steel/5 font-extrabold text-slate-900 border-l border-r border-brand-steel/20">
                    8mm, 10mm, 12mm, 16mm, 20mm, 25mm, 32mm (In stock)
                  </td>
                </tr>

              </tbody>
            </table>
          </div>
        </div>

        {/* Section 4: Why Switch to SKYSAIL */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <Truck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 mb-2">
              Eliminate Project Stoppages
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Never halt concrete pours waiting for PSU mill allocations. Urbanspan maintains ready floor stock in Scheme 97 Indore and Raipur for immediate trailer dispatch.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 mb-2">
              Verified Structural Compliance
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Engineered with controlled chemistry (C ≤ 0.25%, S+P ≤ 0.075%) for exceptional ductility and weldability without preheating. Fully accepted by structural consultants.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 mb-2">
              Complete Digital Audit Trail
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Access digital weighbridge gross/tare slips, physical dispatch photos, and Mill Test Certificates (MTC) instantly from your secure Urbanspan Customer Portal.
            </p>
          </div>
        </div>

        {/* Section 5: Search Engine FAQ Accordion */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm mb-12">
          <div className="flex items-center gap-2 mb-2 text-brand-steel text-xs font-bold uppercase tracking-wider">
            <HelpCircle className="w-4 h-4" /> Buyer Questions &amp; Technical Clarifications
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-6">
            Frequently Asked Questions by Contractors &amp; Engineers
          </h2>

          <div className="divide-y divide-slate-100">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="py-4">
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between text-left gap-4 cursor-pointer group"
                  >
                    <span className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-brand-steel transition-colors">
                      {faq.q}
                    </span>
                    <span className="text-slate-400 group-hover:text-brand-steel">
                      {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed pl-2 border-l-2 border-brand-steel">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 6: Bottom Call to Action */}
        <div className="bg-brand-navy-dark text-white rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden shadow-xl">
          <div className="relative z-10 max-w-2xl mx-auto">
            <Building2 className="w-12 h-12 text-brand-steel mx-auto mb-4" />
            <h3 className="text-2xl sm:text-3xl font-black mb-3">
              Ready to Save on Your Next Project Consignment?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mb-6 leading-relaxed">
              Submit your required gauge breakdown (8mm to 32mm) and delivery site for an instant ex-plant rate quotation dispatched by Urbanspan sales engineers.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={handleQuoteRedirect}
                className="w-full sm:w-auto px-8 py-3 bg-brand-steel hover:bg-brand-steel-light text-slate-950 font-extrabold text-sm rounded-xl transition-transform active:scale-95 shadow-md cursor-pointer"
              >
                Request Ex-Plant Quotation
              </button>
              <a
                href="tel:+919425922225"
                className="w-full sm:w-auto px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-sm rounded-xl border border-white/20 transition-colors flex items-center justify-center gap-2"
              >
                <PhoneCall className="w-4 h-4 text-brand-steel-light" /> Speak with Sales Desk
              </a>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
