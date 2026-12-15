const Subscription = require('../models/Subscription');
const Coupon = require('../models/Coupon');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { SUBSCRIPTION_PLANS } = require('../config/plans');

const evaluateCoupon = async (couponCode, baseAmount, billingCycle) => {
  if (!couponCode || !couponCode.trim()) {
    return { coupon: null, discountAmount: 0 };
  }

  const normalized = couponCode.trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: normalized });

  if (!coupon) {
    const error = new Error('Coupon code not found');
    error.statusCode = 404;
    throw error;
  }

  if (!coupon.isActive) {
    const error = new Error('This coupon code is currently inactive');
    error.statusCode = 400;
    throw error;
  }

  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    const error = new Error('This coupon code has expired');
    error.statusCode = 400;
    throw error;
  }

  if (
    Array.isArray(coupon.applicableCycles) &&
    coupon.applicableCycles.length > 0 &&
    !coupon.applicableCycles.includes(billingCycle)
  ) {
    const error = new Error(
      `Coupon ${coupon.code} is only valid for ${coupon.applicableCycles.join(', ')} billing`
    );
    error.statusCode = 400;
    throw error;
  }

  const rawDiscount = Math.round((baseAmount * coupon.discountPercent) / 100);
  const discountAmount = Math.min(rawDiscount, coupon.maxDiscountAmount || rawDiscount, baseAmount);

  return { coupon, discountAmount };
};

// @desc    Get subscription plans
// @route   GET /api/subscriptions/plans
// @access  Public
const getPlans = async (req, res) => {
  res.status(200).json({
    success: true,
    isDemoOnly: true,
    notice: 'Subscriptions and payment verification are demonstration features only. No real charges are made.',
    data: SUBSCRIPTION_PLANS,
  });
};

// @desc    Get current user's active/latest subscription
// @route   GET /api/subscriptions/my
// @access  Private
const getMySubscription = async (req, res, next) => {
  try {
    const subscriptions = await Subscription.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    const active = subscriptions.find((s) => s.status === 'active') || null;

    res.status(200).json({
      success: true,
      activeSubscription: active,
      history: subscriptions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Validate coupon code for a selected plan & cycle
// @route   POST /api/subscriptions/validate-coupon
// @access  Private
const validateCoupon = async (req, res, next) => {
  try {
    const { code, planId, billingCycle = 'monthly' } = req.body;
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);

    if (!plan) {
      return res.status(400).json({ success: false, message: 'Invalid plan selected' });
    }

    const baseAmount = billingCycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice;
    const { coupon, discountAmount } = await evaluateCoupon(code, baseAmount, billingCycle);

    if (!coupon) {
      return res.status(400).json({ success: false, message: 'Please enter a coupon code' });
    }

    res.status(200).json({
      success: true,
      message: `Coupon ${coupon.code} applied (${coupon.discountPercent}% off)`,
      data: {
        code: coupon.code,
        discountPercent: coupon.discountPercent,
        baseAmount,
        discountAmount,
        finalAmount: Math.max(0, baseAmount - discountAmount),
      },
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    next(error);
  }
};

// @desc    Create a pending demo subscription checkout
// @route   POST /api/subscriptions
// @access  Private
const createSubscription = async (req, res, next) => {
  try {
    const { planId, billingCycle = 'monthly', couponCode } = req.body;
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);

    if (!plan) {
      return res.status(400).json({
        success: false,
        message: 'Invalid subscription plan',
      });
    }

    if (!['monthly', 'yearly'].includes(billingCycle)) {
      return res.status(400).json({
        success: false,
        message: 'Billing cycle must be monthly or yearly',
      });
    }

    const baseAmount = billingCycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice;
    const { coupon, discountAmount } = await evaluateCoupon(couponCode, baseAmount, billingCycle);
    const finalAmount = Math.max(0, baseAmount - discountAmount);

    const durationDays = billingCycle === 'yearly' ? 365 : 30;
    const endDate = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);

    const subscription = await Subscription.create({
      user: req.user._id,
      planId: plan.id,
      planName: plan.name,
      billingCycle,
      baseAmount,
      discountAmount,
      finalAmount,
      couponCode: coupon ? coupon.code : null,
      status: plan.id === 'free' ? 'active' : 'pending_demo',
      isDemoPayment: true,
      demoTransactionRef: `DEMO-${Date.now().toString(36).toUpperCase()}`,
      startDate: new Date(),
      endDate,
    });

    if (plan.id === 'free') {
      await User.findByIdAndUpdate(req.user._id, { subscriptionTier: 'free' });
    }

    res.status(201).json({
      success: true,
      message:
        plan.id === 'free'
          ? 'Switched to Free Starter plan'
          : 'Demo checkout created. Complete demo verification to activate.',
      isDemoOnly: true,
      data: subscription,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    next(error);
  }
};

// @desc    Demo payment verification (No real money processed)
// @route   POST /api/subscriptions/verify-demo
// @access  Private
const verifyDemoPayment = async (req, res, next) => {
  try {
    const { subscriptionId, simulateOutcome = 'success' } = req.body;

    if (!subscriptionId) {
      return res.status(400).json({
        success: false,
        message: 'subscriptionId is required',
      });
    }

    const subscription = await Subscription.findOne({
      _id: subscriptionId,
      user: req.user._id,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription order not found',
      });
    }

    if (simulateOutcome !== 'success') {
      subscription.status = 'cancelled';
      await subscription.save();
      return res.status(400).json({
        success: false,
        message: 'Demo payment simulation cancelled/declined. No plan was activated.',
        data: subscription,
      });
    }

    await Subscription.updateMany(
      { user: req.user._id, _id: { $ne: subscription._id }, status: 'active' },
      { $set: { status: 'expired' } }
    );

    subscription.status = 'active';
    subscription.isDemoPayment = true;
    subscription.demoTransactionRef =
      subscription.demoTransactionRef || `DEMO-${Date.now().toString(36).toUpperCase()}`;
    await subscription.save();

    if (subscription.couponCode) {
      await Coupon.findOneAndUpdate(
        { code: subscription.couponCode },
        { $inc: { usageCount: 1 } }
      );
    }

    await User.findByIdAndUpdate(req.user._id, {
      subscriptionTier: subscription.planId,
    });

    await Notification.create({
      user: req.user._id,
      title: `${subscription.planName} Activated (Demo)`,
      message: `Your demo ${subscription.billingCycle} plan is now active. Ref: ${subscription.demoTransactionRef}`,
      type: 'subscription',
    });

    res.status(200).json({
      success: true,
      isDemoOnly: true,
      message: 'Demo payment verified! Your demonstration subscription is now active.',
      data: subscription,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPlans,
  getMySubscription,
  validateCoupon,
  createSubscription,
  verifyDemoPayment,
};
