import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/button';
import { ChevronRight } from 'lucide-react';
import { steps } from '../../data/mock';

const HowItWorks = () => {
  return (
    <section className="py-24 relative">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0b] via-[#0f0f12] to-[#0a0a0b]" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            Post High-Performing Content in{' '}
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              3 Simple Steps
            </span>
          </h2>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {steps.map((step, index) => (
            <div key={step.number} className="relative">
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-12 left-[60%] w-full h-px bg-gradient-to-r from-purple-500/50 to-transparent" />
              )}

              <div className="relative p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all">
                {/* Step Number */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg">
                    {step.number}
                  </div>
                  <span className="text-xs text-gray-500 uppercase tracking-wider">Step {step.number}</span>
                </div>

                {/* Content */}
                <h3 className="text-xl font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-gray-500 text-sm">{step.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Preview Cards */}
        <div className="flex justify-center gap-4 mb-12 overflow-hidden">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="w-48 h-64 rounded-xl bg-gradient-to-br from-[#1a1a1d] to-[#0f0f11] border border-white/5 flex-shrink-0 flex items-center justify-center"
            >
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-white/5 mx-auto mb-3 flex items-center justify-center">
                  <div className="w-0 h-0 border-l-[8px] border-l-white border-y-[6px] border-y-transparent ml-1" />
                </div>
                <p className="text-gray-500 text-xs">Preview {i}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link to="/dashboard">
            <Button className="bg-white text-black hover:bg-gray-100 font-medium px-8 py-6 text-lg rounded-xl flex items-center gap-2 mx-auto transition-all hover:scale-105">
              Start Creating
              <ChevronRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
