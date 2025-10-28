import React from 'react';
import { Link } from 'react-router-dom';
import { Coffee, Heart, Github, Twitter, Mail, MapPin } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    product: [
      { label: 'Discover Cafes', href: '/' },
      { label: 'How it Works', href: '/how-it-works' },
      { label: 'Features', href: '/features' },
      { label: 'Pricing', href: '/pricing' },
    ],
    company: [
      { label: 'About Us', href: '/about' },
      { label: 'Blog', href: '/blog' },
      { label: 'Careers', href: '/careers' },
      { label: 'Contact', href: '/contact' },
    ],
    support: [
      { label: 'Help Center', href: '/help' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Cookie Policy', href: '/cookies' },
    ],
  };

  return (
    <footer className="bg-gradient-coffee text-cream py-responsive border-t border-golden-hour/20">
      <div className="container-responsive">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-12">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-golden-hour to-caramel rounded-full flex items-center justify-center shadow-warm">
                <Coffee className="w-6 h-6 text-coffee-bean" />
              </div>
              <span className="text-2xl font-bold font-serif text-golden-hour">
                Cafe Analyzer
              </span>
            </div>
            <p className="text-cream/80 leading-relaxed mb-6">
              Discover your perfect coffee experience with intelligent matching, 
              real-time location services, and community-driven insights.
            </p>
            <div className="flex items-center gap-4">
              <a 
                href="https://github.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-golden-hour hover:text-coffee-bean transition-all duration-300 hover:scale-110"
              >
                <Github className="w-5 h-5" />
              </a>
              <a 
                href="https://twitter.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-golden-hour hover:text-coffee-bean transition-all duration-300 hover:scale-110"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a 
                href="mailto:hello@cafeanalyzer.com"
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-golden-hour hover:text-coffee-bean transition-all duration-300 hover:scale-110"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h3 className="text-lg font-semibold text-golden-hour mb-4 font-serif">
              Product
            </h3>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-cream/80 hover:text-golden-hour transition-colors duration-300 hover:translate-x-1 transform inline-block"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="text-lg font-semibold text-golden-hour mb-4 font-serif">
              Company
            </h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-cream/80 hover:text-golden-hour transition-colors duration-300 hover:translate-x-1 transform inline-block"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="text-lg font-semibold text-golden-hour mb-4 font-serif">
              Support
            </h3>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-cream/80 hover:text-golden-hour transition-colors duration-300 hover:translate-x-1 transform inline-block"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Newsletter Section */}
        <div className="bg-white/5 rounded-xl p-6 sm:p-8 mb-12 border border-golden-hour/20">
          <div className="text-center max-w-2xl mx-auto">
            <h3 className="text-xl font-bold text-golden-hour mb-3 font-serif">
              Stay Updated
            </h3>
            <p className="text-cream/80 mb-6">
              Get the latest cafe discoveries, features, and coffee culture insights delivered to your inbox.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-cream placeholder-cream/60 focus:outline-none focus:ring-2 focus:ring-golden-hour focus:border-transparent"
              />
              <button className="px-6 py-3 bg-golden-hour text-coffee-bean font-semibold rounded-lg hover:bg-caramel transition-colors duration-300 hover:scale-105 transform">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-white/10">
          <div className="flex items-center gap-2 text-cream/60">
            <span>© {currentYear} Cafe Analyzer. Made with</span>
            <Heart className="w-4 h-4 text-red-400 fill-current animate-pulse-soft" />
            <span>for coffee lovers.</span>
          </div>
          
          <div className="flex items-center gap-6 text-sm text-cream/60">
            <Link to="/privacy" className="hover:text-golden-hour transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-golden-hour transition-colors">
              Terms
            </Link>
            <Link to="/cookies" className="hover:text-golden-hour transition-colors">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}