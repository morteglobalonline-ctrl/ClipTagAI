import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/button';
import { Check, Sparkles, Zap, Crown } from 'lucide-react';
import { pricingPlans } from '../../data/mock';

const PlanIcon = ({ type }) => {
  switch (type) {
    case 'starter':
      return <Zap className="w-6 h-6" />;
    case 'pro':
      return <Sparkles className="w-6 h-6" />;
    case 'premium':
      return <Crown className="w-6 h-6" />;
    default:
      return <Zap className="w-6 h-6" />;
  }
};

const Pricing = () => {
  const [billingPeriod, setBillingPeriod] = useState('monthly');
  const plans = pricingPlans[billingPeriod];

  return (
    <section id="pricing" className="py-24 relative">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0b] via-[#0f0f12] to-[#0a0a0b]" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            Start Creating with{' '}
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              ClipTek AI
            </span>
            {' '}Today!
          </h2>
          <p className="text-gray-400 text-lg">
            Cancel anytime — no long-term commitment and no hidden fees
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-4 mb-12">
          <button
            onClick={() => setBillingPeriod('monthly')}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
              billingPeriod === 'monthly'
                ? 'bg-white text-black'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingPeriod('annual')}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
              billingPeriod === 'annual'
                ? 'bg-white text-black'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Annual
            <span className="text-xs px-2 py-0.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              -50%
            </span>
          </button>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative p-6 rounded-2xl border transition-all ${
                plan.popular
                  ? 'bg-gradient-to-b from-purple-500/10 to-pink-500/10 border-purple-500/30 scale-105'
                  : 'bg-white/[0.02] border-white/5 hover:border-white/10'
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="px-4 py-1 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-medium">
                    Popular
                  </span>
                </div>
              )}

              {/* Plan Icon */}
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 ${
                plan.popular
                  ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white'
                  : 'bg-white/5 text-gray-400'
              }`}>
                <PlanIcon type={plan.icon} />
              </div>

              {/* Plan Name */}
              <h3 className="text-lg font-medium text-gray-400 mb-2">{plan.name}</h3>

              {/* Price */}
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl font-bold text-white">${plan.price}</span>
                <span className="text-gray-500">{plan.period}</span>
              </div>

              {/* Description */}
              <p className="text-gray-500 text-sm mb-6">{plan.description}</p>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <Check className={`w-5 h-5 flex-shrink-0 ${
                      plan.popular ? 'text-purple-400' : 'text-gray-500'
                    }`} />
                    <span className="text-gray-300 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Link to="/dashboard">
                <Button
                  className={`w-full py-6 font-medium transition-all hover:scale-105 ${
                    plan.popular
                      ? 'bg-white text-black hover:bg-gray-100'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  Try ClipTek AI
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
