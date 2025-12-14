/**
 * Coming Soon Badge Component
 * Used to clearly indicate features that are not yet implemented
 */
import React from 'react';
import { Clock } from 'lucide-react';

export const ComingSoonBadge = ({ className = '' }) => (
  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs font-medium ${className}`}>
    <Clock className="w-3 h-3" />
    Coming Soon
  </span>
);

export const ComingSoonBanner = ({ message = "This feature is coming soon", className = '' }) => (
  <div className={`p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center gap-3 ${className}`}>
    <Clock className="w-5 h-5 text-yellow-400 flex-shrink-0" />
    <div>
      <p className="text-yellow-300 font-medium">{message}</p>
      <p className="text-yellow-400/60 text-sm">We're working on bringing this to you soon.</p>
    </div>
  </div>
);

export const MockDataNotice = ({ tool = 'This tool', className = '' }) => (
  <div className={`p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 ${className}`}>
    <p className="text-blue-300 text-sm">
      <strong>Note:</strong> {tool} is using mock data for demonstration. 
      Real AI processing will be available soon.
    </p>
  </div>
);

export default ComingSoonBadge;
