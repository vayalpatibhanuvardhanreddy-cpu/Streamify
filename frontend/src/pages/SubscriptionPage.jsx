import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Crown,
  ShieldAlert,
  Sparkles,
  Tag,
} from 'lucide-react';
import { subscriptionService } from '../services/streamifyService';
import { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrencyINR, formatDate } from '../utils/formatters';
import { ErrorBanner, LoadingSpinner } from '../components/StateFeedback';

const SubscriptionPage = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [plans, setPlans] = useState([]);
  const [activeSub, setActiveSub] = useState(null);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [couponCode, setCouponCode] = useState('');
  const [couponPreview, setCouponPreview] = useState(null);
  const [couponError, setCouponError] = useState('');

  const [selectedPlan, setSelectedPlan] = useState(null);
  const [pendingOrder, setPendingOrder] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const plansRes = await subscriptionService.getPlans();
      setPlans(plansRes.data || []);

      if (user) {
        const myRes = await subscriptionService.getMySubscription();
        setActiveSub(myRes.activeSubscription || null);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load subscription plans.'));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleApplyCoupon = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setCouponError('');
    setCouponPreview(null);

    const targetPlan = selectedPlan || plans.find((p) => p.id === 'standard') || plans[1];
    if (!targetPlan) return;

    try {
      const res = await subscriptionService.validateCoupon({
        code: couponCode,
        planId: targetPlan.id,
        billingCycle,
      });
      setCouponPreview(res.data);
    } catch (err) {
      setCouponError(getApiErrorMessage(err, 'Invalid coupon code.'));
    }
  };

  const handleStartCheckout = async (plan) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setError('');
    setStatusMessage('');
    setSelectedPlan(plan);
    setBusy(true);
    try {
      const res = await subscriptionService.create({
        planId: plan.id,
        billingCycle,
        couponCode: couponCode.trim() || undefined,
      });
      if (plan.id === 'free') {
        setStatusMessage(res.message);
        await refreshUser();
        await loadData();
      } else {
        setPendingOrder(res.data);
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyDemo = async (simulateOutcome) => {
    if (!pendingOrder) return;
    setBusy(true);
    setError('');
    try {
      const res = await subscriptionService.verifyDemo({
        subscriptionId: pendingOrder._id,
        simulateOutcome,
      });
      setStatusMessage(res.message);
      setPendingOrder(null);
      await refreshUser();
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err));
      setPendingOrder(null);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading subscription plans..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Demo Disclaimer Banner */}
      <div className="rounded-2xl bg-amber-500/10 border border-amber-500/35 p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-amber-900 dark:text-amber-200/95">
          <span className="font-bold text-amber-800 dark:text-amber-300">Demonstration Feature Only:</span>{' '}
          This subscription checkout simulates billing and coupon discounts for academic demonstration. No real payment gateway or real money transaction is performed.
        </div>
      </div>

      {/* Header + Billing Toggle */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white flex items-center gap-2.5">
            <Crown className="w-7 h-7 text-amber-500 dark:text-amber-400" />
            Choose Your Streamify Plan
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Switch between monthly and yearly billing. Try demo coupons like <code className="text-zinc-900 dark:text-zinc-200 bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 rounded">WELCOME20</code> or <code className="text-zinc-900 dark:text-zinc-200 bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 rounded">STUDENT50</code>.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-stream-card border border-stream-border self-start">
          <button
            type="button"
            onClick={() => {
              setBillingCycle('monthly');
              setCouponPreview(null);
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              billingCycle === 'monthly'
                ? 'bg-stream-accent text-white'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => {
              setBillingCycle('yearly');
              setCouponPreview(null);
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
              billingCycle === 'yearly'
                ? 'bg-stream-accent text-white'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            Yearly
            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px]">
              Save ~17%
            </span>
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {statusMessage && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/35 p-4 flex items-center gap-3 text-sm text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Active Subscription Card */}
      {activeSub && (
        <div className="rounded-2xl bg-stream-card border border-emerald-500/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm dark:shadow-none">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Active Demo Subscription
            </p>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white mt-0.5">
              {activeSub.planName} ({activeSub.billingCycle})
            </h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
              Ref: {activeSub.demoTransactionRef} • Valid until {formatDate(activeSub.endDate)}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-sm font-bold text-zinc-900 dark:text-white">
              {formatCurrencyINR(activeSub.finalAmount)}
            </p>
            {activeSub.couponCode && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400">Coupon: {activeSub.couponCode}</p>
            )}
          </div>
        </div>
      )}

      {/* Coupon Bar */}
      <div className="rounded-2xl bg-stream-surface border border-stream-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-sm text-zinc-700 dark:text-zinc-300">
          <Tag className="w-4 h-4 text-stream-accent" />
          <span>Have a promo or student coupon?</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
            placeholder="Enter code (e.g. WELCOME20)"
            className="px-3.5 py-2 rounded-xl bg-stream-card border border-stream-border text-sm text-zinc-900 dark:text-white uppercase focus:outline-none focus:border-stream-accent"
          />
          <button
            type="button"
            onClick={handleApplyCoupon}
            className="px-4 py-2 rounded-xl bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-900 dark:text-white transition"
          >
            Validate Coupon
          </button>
        </div>
      </div>

      {couponError && <p className="text-xs text-red-600 dark:text-red-400">{couponError}</p>}
      {couponPreview && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-700 dark:text-emerald-300">
          Coupon <strong>{couponPreview.code}</strong> valid: {couponPreview.discountPercent}% off!
          Sample discount on selected plan: {formatCurrencyINR(couponPreview.discountAmount)} saved.
        </div>
      )}

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {plans.map((plan) => {
          const price = billingCycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice;
          const isCurrent = (user?.subscriptionTier || 'free') === plan.id;

          return (
            <div
              key={plan.id}
              className={`rounded-2xl p-6 border flex flex-col justify-between gap-6 transition shadow-sm dark:shadow-none ${
                plan.id === 'standard'
                  ? 'bg-gradient-to-b from-stream-card to-red-50/40 dark:to-zinc-900 border-stream-accent/70 shadow-xl shadow-red-950/10 dark:shadow-red-950/20'
                  : 'bg-stream-card border-stream-border'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-zinc-200/80 dark:bg-white/10 text-zinc-800 dark:text-zinc-200">
                    {plan.badge}
                  </span>
                  {isCurrent && (
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">CURRENT</span>
                  )}
                </div>

                <div>
                  <h3 className="text-xl font-bold text-zinc-900 dark:text-white">{plan.name}</h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 min-h-[32px]">{plan.description}</p>
                </div>

                <div>
                  <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">
                    {formatCurrencyINR(price)}
                  </span>
                  {price > 0 && (
                    <span className="text-xs text-zinc-600 dark:text-zinc-400">
                      /{billingCycle === 'yearly' ? 'year' : 'month'}
                    </span>
                  )}
                </div>

                <ul className="space-y-2 text-xs text-zinc-700 dark:text-zinc-300 pt-2 border-t border-stream-border">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-stream-accent shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={busy || isCurrent}
                onClick={() => handleStartCheckout(plan)}
                className={`w-full py-2.5 rounded-xl text-sm font-semibold transition ${
                  isCurrent
                    ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 cursor-default'
                    : plan.id === 'standard'
                    ? 'bg-stream-accent hover:bg-stream-accentHover text-white'
                    : 'bg-zinc-200 hover:bg-zinc-300 text-zinc-900 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-white'
                }`}
              >
                {isCurrent ? 'Active Plan' : plan.id === 'free' ? 'Switch to Free' : 'Select Plan (Demo)'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Demo Payment Verification Modal */}
      {pendingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-stream-card border border-stream-border p-6 space-y-5 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-amber-500 dark:text-amber-400" />
              </div>
              <div>
                <h3 className="font-bold text-zinc-900 dark:text-white">Demo Payment Verification</h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">Simulated checkout — no real charge</p>
              </div>
            </div>

            <div className="rounded-xl bg-stream-surface border border-stream-border p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-600 dark:text-zinc-400">Plan</span>
                <span className="font-semibold text-zinc-900 dark:text-white">
                  {pendingOrder.planName} ({pendingOrder.billingCycle})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-600 dark:text-zinc-400">Base Price</span>
                <span className="text-zinc-800 dark:text-zinc-200">{formatCurrencyINR(pendingOrder.baseAmount)}</span>
              </div>
              {pendingOrder.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Coupon ({pendingOrder.couponCode})</span>
                  <span>-{formatCurrencyINR(pendingOrder.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-stream-border font-bold text-zinc-900 dark:text-white">
                <span>Demo Total</span>
                <span>{formatCurrencyINR(pendingOrder.finalAmount)}</span>
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Click &ldquo;Verify Demo Payment&rdquo; to simulate an approved payment and activate your tier.</span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleVerifyDemo('success')}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition"
              >
                <Sparkles className="w-4 h-4" />
                {busy ? 'Verifying...' : 'Verify Demo Payment'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleVerifyDemo('cancel')}
                className="px-4 py-2.5 rounded-xl bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-300 text-sm font-medium transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionPage;
