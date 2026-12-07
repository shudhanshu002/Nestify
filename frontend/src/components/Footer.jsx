import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { toast } from '../context/ToastContext';
import { 
  ShieldCheck, MapPin, Mail, Phone, 
  Lock, FileText, Headphones
} from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#0B0D11] text-gray-300 border-t border-white/[0.08] mt-24">
      {/* 1. TOP TRUST & VALUE BAR */}
      <div className="border-b border-white/[0.06] bg-[#0E1014]/70">
        <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] text-[#D91E2A] flex items-center justify-center shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">100% Physical Audits</h4>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">Every listed residence is physically inspected for security, hygiene, and room specifications.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] text-emerald-400 flex items-center justify-center shrink-0">
              <Lock size={19} />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">Zero Brokerage & Escrow</h4>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">Book directly with verified property owners. Your token is held in escrow until move-in.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] text-blue-400 flex items-center justify-center shrink-0">
              <FileText size={19} />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">Digital Rental Agreements</h4>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">Legally structured rental agreements and itemized GST tax invoices with zero paperwork.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] text-amber-400 flex items-center justify-center shrink-0">
              <Headphones size={19} />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">Dedicated Service Desk</h4>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">In-app maintenance ticketing with live owner status tracking and satisfaction ratings.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN FOOTER DIRECTORY */}
      <div className="max-w-7xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Brand Column (4 Cols) */}
          <div className="lg:col-span-4 space-y-5">
            <Logo size="md" />
            
            <p className="text-sm text-gray-400 leading-relaxed">
              India's executive co-living and student residency platform. Engineered with curated suites, verified hosts, transparent tariffs, and end-to-end digital lease management.
            </p>

            <div className="space-y-2.5 pt-1">
              <div className="flex items-center gap-2.5 text-xs text-gray-300">
                <MapPin size={15} className="text-[#D91E2A] shrink-0" />
                <span>HQ: Cyber City Tower B, DLF Phase 2, Gurugram, India</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-gray-300">
                <Mail size={15} className="text-[#D91E2A] shrink-0" />
                <span>care@nestify.com • official@nestify.com</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-gray-300">
                <Phone size={15} className="text-[#D91E2A] shrink-0" />
                <span className="tabular-nums">+91 (011) 4920-8000 • Mon - Sat (9:00 AM - 8:00 PM)</span>
              </div>
            </div>

            {/* Newsletter Subscription */}
            <div className="pt-4 border-t border-white/[0.08]">
              <span className="text-xs font-medium text-gray-300 block mb-2.5">
                Priority alerts on new residences & corporate tariffs
              </span>
              <form onSubmit={(e) => { e.preventDefault(); toast.success("Subscribed to Nestify priority availability alerts."); e.target.reset(); }} className="flex gap-2">
                <input 
                  type="email" 
                  required
                  placeholder="Enter your email address" 
                  className="bg-[#15181E] border border-white/[0.1] rounded-lg px-3.5 py-2 text-xs text-white placeholder-gray-500 outline-none focus:border-white/30 flex-1"
                />
                <button 
                  type="submit" 
                  className="btn-executive px-4 py-2 rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>

          {/* Directory Links (8 Cols) */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8">
            
            {/* Column 1: Top City Hubs */}
            <div className="space-y-3.5">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-gray-200 border-b border-white/[0.08] pb-2">
                Key City Hubs
              </h5>
              <ul className="space-y-2.5 text-xs">
                {[
                  { name: 'Noida (Sector 62 & IT Parks)', city: 'Noida' },
                  { name: 'Delhi NCR (North & South Campus)', city: 'Delhi NCR' },
                  { name: 'Gurugram (Cyber City & DLF)', city: 'Gurugram' },
                  { name: 'Bengaluru (Koramangala & HSR)', city: 'Bengaluru' },
                  { name: 'Pune (Hinjewadi & Viman Nagar)', city: 'Pune' },
                  { name: 'Kota (Landmark City & Allen)', city: 'Kota' },
                  { name: 'Mumbai (Powai & Andheri East)', city: 'Mumbai' },
                  { name: 'Hyderabad (HITEC City & Gachibowli)', city: 'Hyderabad' }
                ].map((item) => (
                  <li key={item.name}>
                    <Link 
                      to={`/search?city=${encodeURIComponent(item.city)}`}
                      className="text-gray-400 hover:text-white inline-block transition-colors duration-150"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2: Resident Services */}
            <div className="space-y-3.5">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-gray-200 border-b border-white/[0.08] pb-2">
                Resident Services
              </h5>
              <ul className="space-y-2.5 text-xs">
                {[
                  { label: 'Browse Verified Stays', to: '/search' },
                  { label: 'Student Stays Under ₹8,500', to: '/search?collection=BUDGET' },
                  { label: 'Executive Flagships', to: '/search?collection=LUXURY' },
                  { label: 'Interactive Map Explorer', to: '/search?view=map' },
                  { label: 'My Bookings & Stays', to: '/my-bookings' },
                  { label: 'Extend Stay Online', to: '/my-bookings' },
                  { label: 'Maintenance Support Desk', to: '/my-bookings' },
                  { label: 'GST Invoices & Receipts', to: '/my-bookings' }
                ].map((link) => (
                  <li key={link.label}>
                    <Link 
                      to={link.to}
                      className="text-gray-400 hover:text-white inline-block transition-colors duration-150"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Landlords & Corporate */}
            <div className="space-y-3.5">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-gray-200 border-b border-white/[0.08] pb-2">
                Partners & Platform
              </h5>
              <ul className="space-y-2.5 text-xs">
                {[
                  { label: 'List Your Property', to: '/owner/add-property' },
                  { label: 'Owner Management Console', to: '/owner/dashboard' },
                  { label: 'Identity & KYC Hub', to: '/verify-identity' },
                  { label: 'Move-In Guarantee Policy', to: '/help' },
                  { label: 'Safety & Hygiene Standard', to: '/help' },
                  { label: 'Escrow Protection Terms', to: '/help' },
                  { label: 'Privacy Policy', to: '/help' },
                  { label: 'Terms of Service', to: '/help' }
                ].map((link) => (
                  <li key={link.label}>
                    <Link 
                      to={link.to}
                      className="text-gray-400 hover:text-white inline-block transition-colors duration-150"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>
      </div>

      {/* 3. COMPLIANCE & BOTTOM COPYRIGHT BAR */}
      <div className="border-t border-white/[0.06] bg-[#08090C]">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-gray-400 font-medium">© 2026 Nestify Technologies Pvt. Ltd.</span>
            <span className="hidden sm:inline text-gray-700">•</span>
            <span className="font-mono text-[11px]">CIN: U72900DL2024PTC392810</span>
            <span className="hidden sm:inline text-gray-700">•</span>
            <span className="font-mono text-[11px]">GSTIN: 07AABCN8934L1Z1</span>
          </div>

          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              All Systems Operational
            </span>
            <span className="text-gray-700">|</span>
            <span className="text-gray-400">256-bit TLS Encrypted</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
