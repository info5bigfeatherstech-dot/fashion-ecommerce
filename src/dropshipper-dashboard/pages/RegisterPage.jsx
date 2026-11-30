import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { AuthPageShell } from '../components/layout/AuthPageShell';
import { dropshipperAuthService } from '../services/dropshipperAuthService';
import { loadRazorpayScript } from '../utils/razorpay';
import {
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  Building2,
  UserCheck,
  Upload,
  FileImage,
  Gem,
  Package,
  Truck,
  Check,
  PhoneCall,
  HelpCircle,
  X,
  FileCheck2,
  UserPlus,
  Lock,
  Headphones,
  BadgePercent,
  Layers,
  ChevronRight
} from 'lucide-react';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phone: '',
  whatsappNumber: '',
  businessName: '',
  permanentAddress: '',
  haveShop: false,
  businessAddress: '',
  deliveryAddress: '',
  sellingPlaceFrom: '',
  sellingZoneCity: '',
  productCategory: '',
  monthlyEstimatedPurchase: '',
};

const PROOF_ACCEPT = 'image/jpeg,image/png,image/webp,image/jpg,application/pdf';
const PROOF_MAX_BYTES = 5 * 1024 * 1024;

function assertProofFile(file, label) {
  if (!file) return `${label} is required`;
  if (file.size > PROOF_MAX_BYTES) return `${label} must be 5MB or smaller`;
  const okType =
    file.type === 'application/pdf' ||
    /^image\/(jpeg|jpg|png|webp)$/i.test(file.type) ||
    /\.(jpe?g|png|webp|pdf)$/i.test(file.name);
  if (!okType) return `${label} must be JPG, PNG, WEBP, or PDF`;
  return null;
}

export const RegisterPage = ({ defaultView = 'landing' }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode');

  const resolveView = (mode, fallback) => {
    if (mode === 'apply' || mode === 'register') return 'apply';
    if (mode === 'status') return 'status';
    if (mode === 'landing') return 'landing';
    return fallback;
  };

  // 'landing' (overview + ₹800 fee card) | 'apply' (application form) | 'status' (tracker)
  const [view, setView] = useState(() => resolveView(initialMode, defaultView));

  useEffect(() => {
    setView(resolveView(initialMode, defaultView));
  }, [initialMode, defaultView]);

  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [idProofFile, setIdProofFile] = useState(null);
  const [businessProofFile, setBusinessProofFile] = useState(null);
  const [idProofPreview, setIdProofPreview] = useState(null);
  const [businessProofPreview, setBusinessProofPreview] = useState(null);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);

  // Status check tab state
  const [statusRequestId, setStatusRequestId] = useState(searchParams.get('requestId') || '');
  const [statusIdentifier, setStatusIdentifier] = useState(searchParams.get('email') || searchParams.get('phone') || '');
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState('');
  const [statusResult, setStatusResult] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await dropshipperAuthService.getSubscriptionSettings();
        if (!cancelled) setSettings(data?.settings || null);
      } catch (err) {
        if (!cancelled) setError(err?.message || 'Could not load subscription settings');
      } finally {
        if (!cancelled) setLoadingSettings(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onPickProof = (kind, file, setFile, previewUrl, setPreview) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreview(null);
    if (!file) {
      setFile(null);
      return;
    }
    const err = assertProofFile(file, kind === 'id' ? 'ID proof' : 'Business address proof');
    if (err) {
      setError(err);
      setFile(null);
      return;
    }
    setError('');
    setFile(file);
    if (file.type.startsWith('image/')) {
      setPreview(URL.createObjectURL(file));
    }
  };

  useEffect(() => {
    return () => {
      if (idProofPreview) URL.revokeObjectURL(idProofPreview);
      if (businessProofPreview) URL.revokeObjectURL(businessProofPreview);
    };
  }, [idProofPreview, businessProofPreview]);

  const amount = settings?.subscriptionAmountInr;
  const years = settings?.subscriptionYears || 1;
  const registrationOpen = settings?.registrationOpen !== false;

  const buildPayload = () => ({
    fullName: form.fullName.trim(),
    email: form.email.trim(),
    phone: form.phone.replace(/\D/g, '').slice(-10),
    whatsappNumber: form.whatsappNumber.replace(/\D/g, '').slice(-10),
    businessName: form.businessName.trim() || undefined,
    permanentAddress: form.permanentAddress.trim(),
    haveShop: form.haveShop === true,
    businessAddress: form.businessAddress.trim(),
    deliveryAddress: form.deliveryAddress.trim(),
    sellingPlaceFrom: form.sellingPlaceFrom.trim(),
    sellingZoneCity: form.sellingZoneCity.trim(),
    productCategory: form.productCategory.trim(),
    monthlyEstimatedPurchase: form.monthlyEstimatedPurchase,
  });

  const validate = () => {
    const required = [
      ['fullName', 'Full name'],
      ['email', 'Email'],
      ['phone', 'Mobile number'],
      ['whatsappNumber', 'WhatsApp number'],
      ['permanentAddress', 'Permanent address'],
      ['businessAddress', 'Business address'],
      ['deliveryAddress', 'Delivery address'],
      ['sellingPlaceFrom', 'Selling place'],
      ['sellingZoneCity', 'Selling zone / city'],
      ['productCategory', 'Product category'],
      ['monthlyEstimatedPurchase', 'Monthly estimated purchase'],
    ];
    for (const [key, label] of required) {
      if (!String(form[key] ?? '').trim()) {
        setError(`${label} is required`);
        return false;
      }
    }
    if (!/^\d{10}$/.test(form.phone.replace(/\D/g, '').slice(-10))) {
      setError('Mobile must be a 10-digit Indian number');
      return false;
    }
    if (!/^\d{10}$/.test(form.whatsappNumber.replace(/\D/g, '').slice(-10))) {
      setError('WhatsApp must be a 10-digit Indian number');
      return false;
    }
    const idErr = assertProofFile(idProofFile, 'ID proof');
    if (idErr) {
      setError(idErr);
      return false;
    }
    const bizErr = assertProofFile(businessProofFile, 'Business address proof');
    if (bizErr) {
      setError(bizErr);
      return false;
    }
    return true;
  };

  const openRazorpay = (payData, applicantPayload) =>
    new Promise(async (resolve, reject) => {
      const ok = await loadRazorpayScript();
      if (!ok || !window.Razorpay) {
        reject(new Error('Could not load Razorpay Checkout script'));
        return;
      }
      const rz = payData?.razorpay || {};
      if (!rz.keyId || !rz.orderId) {
        reject(new Error('Payment order configuration missing from server'));
        return;
      }

      const rzp = new window.Razorpay({
        key: rz.keyId,
        amount: rz.amount,
        currency: rz.currency || 'INR',
        name: 'FabUniqo Dropship Network',
        description: `Dropshipper subscription — ${years} year`,
        order_id: rz.orderId,
        prefill: {
          name: applicantPayload.fullName,
          email: applicantPayload.email,
          contact: applicantPayload.phone,
        },
        theme: { color: '#D1A743' },
        handler: async (response) => {
          try {
            const verified = await dropshipperAuthService.verifyRegistrationPayment({
              requestId: payData.requestId || payData.request?.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            resolve(verified);
          } catch (err) {
            reject(err);
          }
        },
        modal: {
          ondismiss: () => reject(new Error('Payment cancelled')),
        },
      });
      rzp.on('payment.failed', (resp) => {
        reject(new Error(resp?.error?.description || 'Payment failed'));
      });
      rzp.open();
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!registrationOpen) {
      setError('Registration is temporarily closed');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!validate()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      const payload = buildPayload();
      const initiated = await dropshipperAuthService.createRegistrationPayment(payload, {
        idProof: idProofFile,
        businessAddressProof: businessProofFile,
      });

      if (initiated?.requiresPayment === false) {
        setDone({
          message: initiated.message || 'Application submitted successfully.',
          requestId: initiated.requestId,
        });
        return;
      }

      const verified = await openRazorpay(initiated, payload);
      setDone({
        message:
          verified?.message ||
          'Payment received! Your application is under admin verification. Activation details will be emailed once approved.',
        requestId: verified?.requestId || initiated.requestId,
        email: payload.email,
        phone: payload.phone,
      });
    } catch (err) {
      setError(err?.message || 'Registration failed. Please review your details and retry.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckStatus = async (e) => {
    e.preventDefault();
    setStatusError('');
    setStatusResult(null);

    const reqId = statusRequestId.trim();
    const idVal = statusIdentifier.trim();

    if (!reqId) {
      setStatusError('Please enter your Application / Request ID.');
      return;
    }
    if (!idVal) {
      setStatusError('Please enter your registered Email or Phone.');
      return;
    }

    const query = {};
    if (idVal.includes('@')) query.email = idVal;
    else query.phone = idVal.replace(/\D/g, '').slice(-10);

    setStatusLoading(true);
    try {
      const res = await dropshipperAuthService.getRegistrationStatus(reqId, query);
      setStatusResult(res);
    } catch (err) {
      setStatusError(err?.message || 'Could not fetch application status. Verify your details.');
    } finally {
      setStatusLoading(false);
    }
  };

  const formattedAmount = amount != null ? `₹${Number(amount).toLocaleString('en-IN')}` : '₹800';

  return (
    <AuthPageShell>
      <div className="pb-20">
        {/* Global Error Banner */}
        {error ? (
          <div className="max-w-4xl mx-auto mb-8 p-4 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 flex items-start gap-3 shadow-xs">
            <XCircle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
            <div className="flex-1 font-medium">{error}</div>
            <button
              onClick={() => setError('')}
              className="text-stone-400 hover:text-stone-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : null}

        {/* ══════════════════════════════════════════════════════════════════════
            VIEW 1: PROGRAM OVERVIEW / BECOME A DROPSHIPPER LANDING SCREEN
            (Faithfully structured like reference: Partner Program, 3 Feature Cards,
             Split Subscription Banner with "Continue to registration →")
            ══════════════════════════════════════════════════════════════════════ */}
        {view === 'landing' && !done && (
          <div className="max-w-4xl mx-auto space-y-8 pt-2">
            {/* Header Block: Left-Aligned */}
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-[#D1A743] block">
                PARTNER PROGRAM
              </span>

              <h1 className="text-3xl sm:text-5xl font-serif font-bold tracking-tight text-[#14120F]">
                Become a Dropshipper
              </h1>

              <p className="text-sm sm:text-base text-stone-600 max-w-2xl leading-relaxed">
                Sell FabUniqo products under your own name. Registration and payment happen on the partner portal. After approval, you activate the account and place orders on the dropship channel.
              </p>
            </div>

            {/* 3 Feature Cards in a row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Card 1: Catalog access */}
              <div className="rounded-2xl border border-[#EDE7DD] bg-white p-6 shadow-2xs hover:shadow-xs transition-shadow space-y-3">
                <div className="w-8 h-8 rounded-lg bg-amber-50/80 border border-amber-200/60 text-[#D1A743] flex items-center justify-center">
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#14120F]">Catalog access</h3>
                  <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                    List priced dropship products from our catalog.
                  </p>
                </div>
              </div>

              {/* Card 2: We fulfill */}
              <div className="rounded-2xl border border-[#EDE7DD] bg-white p-6 shadow-2xs hover:shadow-xs transition-shadow space-y-3">
                <div className="w-8 h-8 rounded-lg bg-amber-50/80 border border-amber-200/60 text-[#D1A743] flex items-center justify-center">
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#14120F]">We fulfill</h3>
                  <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                    Orders ship on the dropship storefront after you place them.
                  </p>
                </div>
              </div>

              {/* Card 3: Yearly access */}
              <div className="rounded-2xl border border-[#EDE7DD] bg-white p-6 shadow-2xs hover:shadow-xs transition-shadow space-y-3">
                <div className="w-8 h-8 rounded-lg bg-amber-50/80 border border-amber-200/60 text-[#D1A743] flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#14120F]">Yearly access</h3>
                  <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                    One subscription covers a full year on the partner portal.
                  </p>
                </div>
              </div>
            </div>

            {/* Signature Split Subscription Card */}
            <div className="rounded-2xl overflow-hidden border border-[#EDE7DD] shadow-sm">
              {/* Top Dark Banner */}
              <div className="bg-[#14120F] text-[#FAF7F2] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#D1A743] block mb-1">
                    SUBSCRIPTION
                  </span>
                  <div className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
                    {formattedAmount}
                  </div>
                  <p className="text-xs text-stone-400 mt-1">
                    {years} year · paid on the partner portal
                  </p>
                </div>

                <div>
                  <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold bg-[#D1A743] text-[#14120F] shadow-2xs">
                    Registration open
                  </span>
                </div>
              </div>

              {/* Bottom Light Banner with CTA */}
              <div className="bg-white p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/dropshipper/register');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full font-bold text-xs sm:text-sm bg-[#D1A743] hover:bg-[#b88f32] text-[#14120F] shadow-sm hover:shadow-md transition-all cursor-pointer"
                >
                  <span>Continue to registration</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-4 text-xs text-stone-500">
                  <span>Already applied?</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/dropshipper/register?mode=status');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="font-semibold text-stone-800 hover:text-[#D1A743] underline underline-offset-4 cursor-pointer"
                  >
                    Check application status
                  </button>
                </div>
              </div>
            </div>

            {/* Additional Partner Benefits / Security Footnote */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-stone-500">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <span>256-bit encrypted checkout via Razorpay</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span>KYC review within 12–24 business hours</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>100% blind dispatch with zero supplier branding</span>
              </span>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            VIEW 2: DEDICATED APPLICATION FORM (SHOWN AFTER CLICKING BUTTON)
            ══════════════════════════════════════════════════════════════════════ */}
        {view === 'apply' && !done && (
          <div className="space-y-8">
            {/* Top Navigation Bar: Back to Overview */}
            <div className="flex items-center justify-between pb-4 border-b border-[#EDE7DD]">
              <button
                type="button"
                onClick={() => {
                  navigate('/dropshipper');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 text-xs font-semibold text-stone-600 hover:text-[#14120F] transition-colors group cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#D1A743] group-hover:-translate-x-0.5 transition-transform" />
                <span>Back to Program Overview</span>
              </button>

              <div className="flex items-center gap-3">
                <span className="text-xs text-stone-500">Annual Subscription:</span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-50 text-[#8C6B1F] border border-amber-200">
                  {formattedAmount} / {years} Year
                </span>
              </div>
            </div>

            {/* Form Header */}
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h1 className="text-2xl sm:text-4xl font-serif font-bold text-[#14120F]">
                Partner Application Form
              </h1>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                Complete your applicant details, business operations, and KYC documents below. You will be redirected to Razorpay to pay the {formattedAmount} registration fee.
              </p>
            </div>

            {/* Main 2-Column Application Layout */}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left 8 Columns: Multi-Section Form */}
              <div className="lg:col-span-8 space-y-8">
                {/* Section 1: Applicant Details */}
                <div className="bg-white rounded-2xl border border-[#EDE7DD] p-7 sm:p-9 shadow-xs space-y-7">
                  <div className="flex items-start gap-4 pb-5 border-b border-[#EDE7DD]">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-[#D1A743] border border-amber-200 flex items-center justify-center font-bold text-sm shrink-0">
                      1
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-serif font-bold text-[#14120F]">
                        Applicant Details
                      </h3>
                      <p className="text-xs text-stone-500 mt-1">
                        Primary contact person and authorization credentials
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-stone-800">
                        Full Legal Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        placeholder="e.g. Priya Sharma"
                        value={form.fullName}
                        onChange={(e) => setField('fullName', e.target.value)}
                        disabled={submitting || !registrationOpen}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-stone-800">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="email"
                        placeholder="name@business.com"
                        value={form.email}
                        onChange={(e) => setField('email', e.target.value)}
                        disabled={submitting || !registrationOpen}
                        required
                      />
                    </div>

                    {/* Mobile Number with Flex Input Group */}
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-stone-800">
                        Mobile Number (10 digits) <span className="text-red-500">*</span>
                      </label>
                      <div className="flex rounded-xl border border-[#DDD7CC] bg-white shadow-2xs hover:border-stone-400 focus-within:border-[#D1A743] focus-within:ring-2 focus-within:ring-[#D1A743]/20 transition-all overflow-hidden h-12">
                        <span className="inline-flex items-center px-4 bg-[#F7F4EE] text-stone-700 font-bold text-xs border-r border-[#DDD7CC] select-none shrink-0">
                          +91
                        </span>
                        <input
                          type="tel"
                          maxLength={10}
                          placeholder="98765 43210"
                          value={form.phone}
                          onChange={(e) => setField('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                          disabled={submitting || !registrationOpen}
                          className="w-full h-full px-4 text-sm text-[#14120F] placeholder:text-stone-400 focus:outline-none bg-transparent font-mono"
                          required
                        />
                      </div>
                    </div>

                    {/* WhatsApp Number with Flex Input Group */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-semibold text-stone-800">
                          WhatsApp Number (10 digits) <span className="text-red-500">*</span>
                        </label>
                        {form.phone && form.phone !== form.whatsappNumber && (
                          <button
                            type="button"
                            onClick={() => setField('whatsappNumber', form.phone)}
                            className="text-[11px] font-semibold text-[#D1A743] hover:underline cursor-pointer"
                          >
                            Same as Mobile
                          </button>
                        )}
                      </div>
                      <div className="flex rounded-xl border border-[#DDD7CC] bg-white shadow-2xs hover:border-stone-400 focus-within:border-[#D1A743] focus-within:ring-2 focus-within:ring-[#D1A743]/20 transition-all overflow-hidden h-12">
                        <span className="inline-flex items-center px-4 bg-[#F7F4EE] text-stone-700 font-bold text-xs border-r border-[#DDD7CC] select-none shrink-0">
                          +91
                        </span>
                        <input
                          type="tel"
                          maxLength={10}
                          placeholder="98765 43210"
                          value={form.whatsappNumber}
                          onChange={(e) => setField('whatsappNumber', e.target.value.replace(/\D/g, '').slice(0, 10))}
                          disabled={submitting || !registrationOpen}
                          className="w-full h-full px-4 text-sm text-[#14120F] placeholder:text-stone-400 focus:outline-none bg-transparent font-mono"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 2: Business & Sourcing Profile */}
                <div className="bg-white rounded-2xl border border-[#EDE7DD] p-7 sm:p-9 shadow-xs space-y-7">
                  <div className="flex items-start gap-4 pb-5 border-b border-[#EDE7DD]">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-[#D1A743] border border-amber-200 flex items-center justify-center font-bold text-sm shrink-0">
                      2
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-serif font-bold text-[#14120F]">
                        Business &amp; Operations
                      </h3>
                      <p className="text-xs text-stone-500 mt-1">
                        Your store channels, categories, and monthly sourcing projections
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                    <div className="sm:col-span-2 space-y-2">
                      <label className="block text-xs font-semibold text-stone-800">
                        Store / Brand / Firm Name <span className="text-stone-400 font-normal">(Optional)</span>
                      </label>
                      <Input
                        placeholder="e.g. Elegance Jewels or Instagram Page Name"
                        value={form.businessName}
                        onChange={(e) => setField('businessName', e.target.value)}
                        disabled={submitting || !registrationOpen}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-stone-800">
                        Target Jewelry Category <span className="text-red-500">*</span>
                      </label>
                      <Input
                        placeholder="e.g. Earrings, Necklaces, Kundan Sets"
                        value={form.productCategory}
                        onChange={(e) => setField('productCategory', e.target.value)}
                        disabled={submitting || !registrationOpen}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-stone-800">
                        Monthly Estimated Purchase (₹) <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="number"
                        placeholder="e.g. 50000"
                        value={form.monthlyEstimatedPurchase}
                        onChange={(e) => setField('monthlyEstimatedPurchase', e.target.value)}
                        disabled={submitting || !registrationOpen}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-stone-800">
                        Selling Place From (State / City) <span className="text-red-500">*</span>
                      </label>
                      <Input
                        placeholder="e.g. Gujarat / Surat"
                        value={form.sellingPlaceFrom}
                        onChange={(e) => setField('sellingPlaceFrom', e.target.value)}
                        disabled={submitting || !registrationOpen}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-stone-800">
                        Target Selling Zone / City <span className="text-red-500">*</span>
                      </label>
                      <Input
                        placeholder="e.g. All India / Metro cities"
                        value={form.sellingZoneCity}
                        onChange={(e) => setField('sellingZoneCity', e.target.value)}
                        disabled={submitting || !registrationOpen}
                        required
                      />
                    </div>

                    <div className="sm:col-span-2 pt-2">
                      <label className="flex items-start gap-3.5 p-4 rounded-xl border border-[#EDE7DD] bg-[#FAF7F2] cursor-pointer hover:bg-stone-50/80 transition-colors">
                        <input
                          type="checkbox"
                          checked={form.haveShop}
                          onChange={(e) => setField('haveShop', e.target.checked)}
                          disabled={submitting || !registrationOpen}
                          className="w-4 h-4 mt-0.5 rounded border-stone-300 text-[#D1A743] focus:ring-[#D1A743]"
                        />
                        <div className="text-xs leading-relaxed">
                          <span className="font-semibold text-stone-900 block">I operate a physical retail shop or showroom</span>
                          <span className="text-stone-500 text-[11px] mt-0.5 block">Check this if you have an offline showroom, boutique, or commercial retail outlet.</span>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Section 3: Address Verification */}
                <div className="bg-white rounded-2xl border border-[#EDE7DD] p-7 sm:p-9 shadow-xs space-y-7">
                  <div className="flex items-start gap-4 pb-5 border-b border-[#EDE7DD]">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-[#D1A743] border border-amber-200 flex items-center justify-center font-bold text-sm shrink-0">
                      3
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-serif font-bold text-[#14120F]">
                        Address Verification
                      </h3>
                      <p className="text-xs text-stone-500 mt-1">
                        Locations for supplier verification, invoices, and sample deliveries
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-stone-800">
                        Permanent Residential Address <span className="text-red-500">*</span>
                      </label>
                      <Input
                        placeholder="House / Flat No., Street, Landmark, City, State, PIN"
                        value={form.permanentAddress}
                        onChange={(e) => setField('permanentAddress', e.target.value)}
                        disabled={submitting || !registrationOpen}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-semibold text-stone-800">
                          Business / Office Address <span className="text-red-500">*</span>
                        </label>
                        {form.permanentAddress && form.permanentAddress !== form.businessAddress && (
                          <button
                            type="button"
                            onClick={() => setField('businessAddress', form.permanentAddress)}
                            className="text-[11px] font-semibold text-[#D1A743] hover:underline cursor-pointer"
                          >
                            Same as Residential
                          </button>
                        )}
                      </div>
                      <Input
                        placeholder="Shop / Office / Commercial Address, City, State, PIN"
                        value={form.businessAddress}
                        onChange={(e) => setField('businessAddress', e.target.value)}
                        disabled={submitting || !registrationOpen}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-semibold text-stone-800">
                          Delivery / Return Warehouse Address <span className="text-red-500">*</span>
                        </label>
                        {form.businessAddress && form.businessAddress !== form.deliveryAddress && (
                          <button
                            type="button"
                            onClick={() => setField('deliveryAddress', form.businessAddress)}
                            className="text-[11px] font-semibold text-[#D1A743] hover:underline cursor-pointer"
                          >
                            Same as Business
                          </button>
                        )}
                      </div>
                      <Input
                        placeholder="Default address for returns, test sample units or exchanges"
                        value={form.deliveryAddress}
                        onChange={(e) => setField('deliveryAddress', e.target.value)}
                        disabled={submitting || !registrationOpen}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Section 4: Document Verification (KYC) */}
                <div className="bg-white rounded-2xl border border-[#EDE7DD] p-7 sm:p-9 shadow-xs space-y-7">
                  <div className="flex items-start gap-4 pb-5 border-b border-[#EDE7DD]">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-[#D1A743] border border-amber-200 flex items-center justify-center font-bold text-sm shrink-0">
                      4
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-serif font-bold text-[#14120F]">
                        Verification Documents (KYC)
                      </h3>
                      <p className="text-xs text-stone-500 mt-1">
                        Upload government-issued identification &amp; proof of address (JPG, PNG, PDF up to 5MB)
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* ID Proof */}
                    <div className="space-y-2.5">
                      <label className="block text-xs font-semibold text-stone-800">
                        ID Proof (Aadhaar / PAN Card) <span className="text-red-500">*</span>
                      </label>
                      <label
                        className={`relative flex flex-col items-center justify-center gap-3 p-6 min-h-[160px] rounded-2xl border-2 border-dashed cursor-pointer transition-all ${
                          idProofFile
                            ? 'border-[#D1A743] bg-amber-50/40'
                            : 'border-[#DDD7CC] hover:border-[#D1A743] bg-[#FAF7F2] hover:bg-stone-50'
                        } ${submitting || !registrationOpen ? 'opacity-50 pointer-events-none' : ''}`}
                      >
                        <input
                          type="file"
                          accept={PROOF_ACCEPT}
                          className="hidden"
                          disabled={submitting || !registrationOpen}
                          onChange={(e) =>
                            onPickProof(
                              'id',
                              e.target.files?.[0] || null,
                              setIdProofFile,
                              idProofPreview,
                              setIdProofPreview
                            )
                          }
                        />
                        {idProofPreview ? (
                          <div className="relative">
                            <img
                              src={idProofPreview}
                              alt="ID proof preview"
                              className="max-h-24 rounded-lg object-contain border border-[#EDE7DD] shadow-2xs"
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-2xl bg-white border border-[#EDE7DD] flex items-center justify-center text-[#D1A743] shadow-2xs">
                            <Upload className="w-6 h-6" />
                          </div>
                        )}
                        <div className="text-center">
                          <span className="text-xs font-semibold text-stone-800 block">
                            {idProofFile ? idProofFile.name : 'Upload Aadhaar or PAN Card'}
                          </span>
                          <span className="text-[11px] text-stone-400 mt-1 block">
                            JPG, PNG, WEBP or PDF (Max 5MB)
                          </span>
                        </div>
                      </label>
                    </div>

                    {/* Business Address Proof */}
                    <div className="space-y-2.5">
                      <label className="block text-xs font-semibold text-stone-800">
                        Business / Address Proof (GST / Utility Bill) <span className="text-red-500">*</span>
                      </label>
                      <label
                        className={`relative flex flex-col items-center justify-center gap-3 p-6 min-h-[160px] rounded-2xl border-2 border-dashed cursor-pointer transition-all ${
                          businessProofFile
                            ? 'border-[#D1A743] bg-amber-50/40'
                            : 'border-[#DDD7CC] hover:border-[#D1A743] bg-[#FAF7F2] hover:bg-stone-50'
                        } ${submitting || !registrationOpen ? 'opacity-50 pointer-events-none' : ''}`}
                      >
                        <input
                          type="file"
                          accept={PROOF_ACCEPT}
                          className="hidden"
                          disabled={submitting || !registrationOpen}
                          onChange={(e) =>
                            onPickProof(
                              'business',
                              e.target.files?.[0] || null,
                              setBusinessProofFile,
                              businessProofPreview,
                              setBusinessProofPreview
                            )
                          }
                        />
                        {businessProofPreview ? (
                          <div className="relative">
                            <img
                              src={businessProofPreview}
                              alt="Business proof preview"
                              className="max-h-24 rounded-lg object-contain border border-[#EDE7DD] shadow-2xs"
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-2xl bg-white border border-[#EDE7DD] flex items-center justify-center text-[#D1A743] shadow-2xs">
                            <Upload className="w-6 h-6" />
                          </div>
                        )}
                        <div className="text-center">
                          <span className="text-xs font-semibold text-stone-800 block">
                            {businessProofFile ? businessProofFile.name : 'Upload GST, Bill or Rent Agreement'}
                          </span>
                          <span className="text-[11px] text-stone-400 mt-1 block">
                            JPG, PNG, WEBP or PDF (Max 5MB)
                          </span>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right 4 Columns: Sticky Benefits & Payment Sidebar */}
              <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-8">
                {/* Subscription & Payment Summary Card */}
                <div className="bg-white rounded-2xl border border-[#EDE7DD] p-7 sm:p-8 shadow-sm space-y-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                        Membership Plan
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Verified Seller
                      </span>
                    </div>

                    <div className="mt-3 pb-5 border-b border-[#EDE7DD]">
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl sm:text-4xl font-serif font-bold text-[#14120F]">
                          {formattedAmount}
                        </span>
                        <span className="text-xs sm:text-sm text-stone-500 font-medium">/ {years} Year Access</span>
                      </div>
                      <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                        Direct factory dropshipping license &amp; partner API portal
                      </p>
                    </div>
                  </div>

                  {/* Key Partner Benefits */}
                  <div className="space-y-4 text-xs">
                    <div className="flex items-start gap-3.5">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200/80 flex items-center justify-center text-[#D1A743] shrink-0 mt-0.5">
                        <Gem className="w-4 h-4" />
                      </div>
                      <div>
                        <strong className="text-stone-900 block font-semibold text-xs">Factory Wholesale Pricing</strong>
                        <span className="text-stone-500 text-[11px] leading-relaxed block mt-0.5">Access verified wholesale catalog with 40%–70% margins.</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200/80 flex items-center justify-center text-[#D1A743] shrink-0 mt-0.5">
                        <Package className="w-4 h-4" />
                      </div>
                      <div>
                        <strong className="text-stone-900 block font-semibold text-xs">100% Blind Dispatch</strong>
                        <span className="text-stone-500 text-[11px] leading-relaxed block mt-0.5">Customer parcels ship with zero supplier branding.</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200/80 flex items-center justify-center text-[#D1A743] shrink-0 mt-0.5">
                        <Truck className="w-4 h-4" />
                      </div>
                      <div>
                        <strong className="text-stone-900 block font-semibold text-xs">Express Multi-Carrier TAT</strong>
                        <span className="text-stone-500 text-[11px] leading-relaxed block mt-0.5">Fast dispatch with Bluedart, Delhivery &amp; Ekart.</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <strong className="text-stone-900 block font-semibold text-xs">Buyer Protection Policy</strong>
                        <span className="text-stone-500 text-[11px] leading-relaxed block mt-0.5">Guaranteed replacement / refund on transit damage.</span>
                      </div>
                    </div>
                  </div>

                  {/* Submit Payment CTA */}
                  <div className="pt-2">
                    <Button
                      type="submit"
                      disabled={submitting || !registrationOpen || loadingSettings}
                      className="w-full h-14 bg-[#14120F] hover:bg-[#2b2723] text-white font-bold text-sm rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Processing &amp; Opening Razorpay…</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4 text-[#D1A743]" />
                          <span>Pay {formattedAmount} &amp; Submit Application</span>
                        </>
                      )}
                    </Button>

                    <div className="flex items-center justify-center gap-2 text-[11px] text-stone-500 mt-3">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>256-bit encrypted checkout via Razorpay</span>
                    </div>
                  </div>
                </div>

                {/* Fast Track Verification Timeline */}
                <div className="bg-white rounded-2xl border border-[#EDE7DD] p-6 text-xs space-y-4 shadow-xs">
                  <span className="text-[11px] font-bold text-stone-800 uppercase tracking-wider block">
                    Onboarding Timeline
                  </span>
                  <div className="space-y-3 text-stone-600 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-amber-50 border border-amber-200 text-[#8C6B1F] font-bold flex items-center justify-center text-[11px] shrink-0">1</span>
                      <span>Submit registration &amp; complete fee payment.</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-amber-50 border border-amber-200 text-[#8C6B1F] font-bold flex items-center justify-center text-[11px] shrink-0">2</span>
                      <span>Admin verifies KYC within 12–24 business hours.</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-amber-50 border border-amber-200 text-[#8C6B1F] font-bold flex items-center justify-center text-[11px] shrink-0">3</span>
                      <span>Receive activation OTP via email &amp; create password.</span>
                    </div>
                  </div>
                </div>

                {/* Support info */}
                <div className="p-5 rounded-2xl border border-[#EDE7DD] bg-[#FAF7F2] text-xs flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-stone-800">Have questions before applying?</p>
                    <p className="text-stone-500 text-[11px] mt-0.5">Our partner desk is available 10 AM – 7 PM.</p>
                  </div>
                  <Link to="/contact" className="text-xs font-bold text-[#D1A743] hover:underline shrink-0">
                    Contact Us
                  </Link>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            VIEW 3: APPLICATION STATUS CHECKER
            ══════════════════════════════════════════════════════════════════════ */}
        {view === 'status' && !done && (
          <div className="max-w-3xl mx-auto space-y-8">
            {/* Top Navigation Bar: Back to Overview */}
            <div className="flex items-center justify-between pb-4 border-b border-[#EDE7DD]">
              <button
                type="button"
                onClick={() => {
                  navigate('/dropshipper');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 text-xs font-semibold text-stone-600 hover:text-[#14120F] transition-colors group cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#D1A743] group-hover:-translate-x-0.5 transition-transform" />
                <span>Back to Program Overview</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  navigate('/dropshipper/register');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-xs font-bold text-[#14120F] hover:text-[#D1A743] cursor-pointer"
              >
                New Application &rarr;
              </button>
            </div>

            <form
              onSubmit={handleCheckStatus}
              className="bg-white rounded-2xl border border-[#EDE7DD] p-7 sm:p-9 shadow-sm space-y-6"
            >
              <div className="flex items-center gap-3 pb-4 border-b border-[#EDE7DD]">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#D1A743] border border-amber-200 flex items-center justify-center">
                  <Search className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-serif font-bold text-[#14120F]">
                    Application Tracker
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Lookup your application by Request ID &amp; registered phone/email
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5 sm:gap-6">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-stone-800">
                    Request ID <span className="text-red-500">*</span>
                  </label>
                  <Input
                    placeholder="e.g. 660f9e1234567890abcdef12"
                    value={statusRequestId}
                    onChange={(e) => setStatusRequestId(e.target.value)}
                    disabled={statusLoading}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-stone-800">
                    Registered Email or Phone <span className="text-red-500">*</span>
                  </label>
                  <Input
                    placeholder="you@example.com or 10-digit phone"
                    value={statusIdentifier}
                    onChange={(e) => setStatusIdentifier(e.target.value)}
                    disabled={statusLoading}
                    required
                  />
                </div>
              </div>

              {statusError ? (
                <div className="p-3.5 rounded-xl bg-red-50 text-xs sm:text-sm text-red-600 border border-red-200">
                  {statusError}
                </div>
              ) : null}

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={statusLoading}
                  className="h-12 px-7 bg-[#14120F] hover:bg-[#2b2723] text-white font-semibold text-xs sm:text-sm rounded-xl shadow-sm cursor-pointer"
                >
                  {statusLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                      Checking Status…
                    </>
                  ) : (
                    'Check Status'
                  )}
                </Button>
              </div>
            </form>

            {statusResult?.request ? (
              <div className="bg-white rounded-2xl border border-[#EDE7DD] p-7 sm:p-9 space-y-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#EDE7DD]">
                  <div>
                    <span className="text-[11px] text-stone-400 font-mono block">
                      Request #{statusResult.request.id}
                    </span>
                    <h3 className="text-xl font-serif font-bold text-[#14120F] mt-1">
                      {statusResult.request.fullName}
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {statusResult.request.email} • {statusResult.request.phone}
                    </p>
                  </div>

                  <div>
                    {statusResult.nextStep === 'otp_and_password' ? (
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Approved by Admin
                      </span>
                    ) : statusResult.nextStep === 'rejected' ? (
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        <XCircle className="w-4 h-4 text-rose-600" />
                        Application Rejected
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        <Clock className="w-4 h-4 text-amber-600 animate-pulse" />
                        Under Admin Review
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div
                    className={`p-4 rounded-xl border ${
                      statusResult.request.payment?.status === 'paid'
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
                        : 'bg-stone-50 border-stone-200 text-stone-600'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-xs mb-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      1. Payment Verified
                    </div>
                    <p className="text-[11px] text-stone-600">
                      ₹{statusResult.request.amountPaidInr || 800} paid via Razorpay
                    </p>
                  </div>

                  <div
                    className={`p-4 rounded-xl border ${
                      statusResult.request.adminStatus === 'approved'
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
                        : statusResult.request.adminStatus === 'rejected'
                          ? 'bg-rose-50/70 border-rose-200 text-rose-800'
                          : 'bg-amber-50/80 border-amber-200 text-amber-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-xs mb-1">
                      {statusResult.request.adminStatus === 'approved' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : statusResult.request.adminStatus === 'rejected' ? (
                        <XCircle className="w-4 h-4 text-rose-600" />
                      ) : (
                        <Clock className="w-4 h-4 text-amber-600" />
                      )}
                      2. Admin Verification
                    </div>
                    <p className="text-[11px]">
                      {statusResult.request.adminStatus === 'approved'
                        ? 'Documents & profile approved'
                        : statusResult.request.adminStatus === 'rejected'
                          ? statusResult.request.adminDecisionNote || 'Application rejected'
                          : 'Documents under review (12–24h)'}
                    </p>
                  </div>

                  <div
                    className={`p-4 rounded-xl border ${
                      statusResult.nextStep === 'otp_and_password'
                        ? 'bg-amber-50/80 border-amber-200 text-[#14120F]'
                        : 'bg-stone-50 border-stone-200 text-stone-400'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-xs mb-1">
                      <UserCheck className="w-4 h-4 text-[#D1A743]" />
                      3. Account Activation
                    </div>
                    <p className="text-[11px]">
                      {statusResult.nextStep === 'otp_and_password'
                        ? 'Ready: verify OTP & create password'
                        : 'Unlocks upon approval'}
                    </p>
                  </div>
                </div>

                {statusResult.nextStep === 'otp_and_password' ? (
                  <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-[#EDE7DD] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-base font-serif font-bold text-[#14120F]">
                        Congratulations! You are approved.
                      </p>
                      <p className="text-xs text-stone-600 mt-1">
                        Verify the OTP sent to your email to configure your password and access the partner portal.
                      </p>
                    </div>
                    <Link
                      to={`/dropshipper/activate?email=${encodeURIComponent(statusResult.request.email)}&phone=${encodeURIComponent(statusResult.request.phone)}`}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#14120F] hover:bg-[#2b2723] text-white font-semibold text-xs sm:text-sm shrink-0 shadow-sm"
                    >
                      Activate Account Now <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            VIEW 4: SUCCESS CELEBRATION SCREEN
            ══════════════════════════════════════════════════════════════════════ */}
        {done && (
          <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#EDE7DD] p-8 sm:p-12 space-y-7 shadow-sm text-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#14120F]">
                Application Successfully Submitted!
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-2 max-w-md mx-auto leading-relaxed">
                {done.message}
              </p>
            </div>

            {done.requestId ? (
              <div className="p-5 bg-[#FAF7F2] rounded-2xl border border-[#EDE7DD] text-left">
                <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider block mb-1">
                  Your Application Request ID
                </span>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-sm sm:text-base font-bold text-[#D1A743] select-all">
                    {done.requestId}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(done.requestId || '');
                      alert('Request ID copied to clipboard');
                    }}
                    className="text-xs font-semibold text-stone-700 hover:text-[#14120F] px-3 py-1.5 rounded-lg bg-white border border-[#EDE7DD] shadow-2xs hover:bg-stone-50 cursor-pointer"
                  >
                    Copy ID
                  </button>
                </div>
              </div>
            ) : null}

            <div className="bg-[#FAF7F2] p-6 rounded-2xl border border-[#EDE7DD] text-left space-y-2.5">
              <h4 className="text-xs font-serif font-bold text-[#14120F] uppercase tracking-wider">
                What happens next?
              </h4>
              <ol className="text-xs sm:text-sm text-stone-600 list-decimal pl-5 space-y-2 leading-relaxed">
                <li>Our operations team reviews your documents &amp; address proof (takes 12–24h).</li>
                <li>Upon approval, an activation OTP is sent to your email.</li>
                <li>Visit <strong>Check Status &rarr; Activate Account</strong> to set your password and access the supplier catalog.</li>
              </ol>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button
                type="button"
                onClick={() => {
                  const reqId = done.requestId;
                  const ident = done.email || done.phone || '';
                  setDone(null);
                  setView('status');
                  if (reqId) setStatusRequestId(reqId);
                  if (ident) setStatusIdentifier(ident);
                }}
                className="w-full sm:w-auto px-8 py-3.5 bg-[#14120F] hover:bg-[#2b2723] text-white rounded-xl font-semibold text-xs sm:text-sm shadow-md cursor-pointer"
              >
                Track Application Status
              </Button>
              <button
                type="button"
                onClick={() => {
                  setDone(null);
                  setView('landing');
                }}
                className="text-xs font-semibold text-stone-600 hover:text-[#14120F] px-4 py-2 cursor-pointer"
              >
                Back to Home
              </button>
            </div>
          </div>
        )}
      </div>
    </AuthPageShell>
  );
};

export default RegisterPage;