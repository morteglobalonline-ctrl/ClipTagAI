import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#0a0a0b] border-t border-white/5 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">ClipTek AI</span>
            </Link>
            <p className="text-gray-500 text-sm max-w-md">
              The #1 AI Video Clipping Tool. Create viral faceless videos in minutes — so you can monetize without burnout.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Product</h4>
            <ul className="space-y-2">
              <li><Link to="/dashboard" className="text-gray-500 hover:text-white text-sm transition-colors">Dashboard</Link></li>
              <li><a href="#pricing" className="text-gray-500 hover:text-white text-sm transition-colors">Pricing</a></li>
              <li><a href="#features" className="text-gray-500 hover:text-white text-sm transition-colors">Features</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <ul className="space-y-2">
              <li><a href="#faq" className="text-gray-500 hover:text-white text-sm transition-colors">FAQ</a></li>
              <li><Link to="#" className="text-gray-500 hover:text-white text-sm transition-colors">Contact</Link></li>
              <li><Link to="#" className="text-gray-500 hover:text-white text-sm transition-colors">Terms of Service</Link></li>
              <li><Link to="#" className="text-gray-500 hover:text-white text-sm transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/5 text-center">
          <p className="text-gray-600 text-sm">
            © {new Date().getFullYear()} ClipTek AI. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
