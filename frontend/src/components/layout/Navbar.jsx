import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '../ui/button';
import { Menu, X, Sparkles, ChevronRight } from 'lucide-react';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0b]/80 backdrop-blur-xl border-b border-white/5">
      {/* Promo Banner */}
      <div className="bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-purple-600/20 py-2 px-4 text-center">
        <Link to="/dashboard" className="text-sm text-gray-200 hover:text-white transition-colors flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 text-yellow-400" />
          <span>Limited Time: Annual Plan 50% Off</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">ClipTek AI</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {isHomePage && (
              <>
                <a href="#features" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Features
                </a>
                <a href="#testimonials" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Testimonials
                </a>
                <a href="#pricing" className="text-gray-400 hover:text-white transition-colors text-sm">
                  Pricing
                </a>
                <a href="#faq" className="text-gray-400 hover:text-white transition-colors text-sm">
                  FAQ
                </a>
              </>
            )}
          </div>

          {/* CTA Button */}
          <div className="hidden md:flex items-center gap-4">
            <Link to="/dashboard">
              <Button className="bg-white text-black hover:bg-gray-200 font-medium px-6 flex items-center gap-2 transition-all hover:scale-105">
                Start Creating
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-gray-400 hover:text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/10">
            <div className="flex flex-col gap-4">
              {isHomePage && (
                <>
                  <a href="#features" className="text-gray-400 hover:text-white transition-colors px-4 py-2">
                    Features
                  </a>
                  <a href="#testimonials" className="text-gray-400 hover:text-white transition-colors px-4 py-2">
                    Testimonials
                  </a>
                  <a href="#pricing" className="text-gray-400 hover:text-white transition-colors px-4 py-2">
                    Pricing
                  </a>
                  <a href="#faq" className="text-gray-400 hover:text-white transition-colors px-4 py-2">
                    FAQ
                  </a>
                </>
              )}
              <Link to="/dashboard" className="px-4">
                <Button className="w-full bg-white text-black hover:bg-gray-200 font-medium">
                  Start Creating
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
