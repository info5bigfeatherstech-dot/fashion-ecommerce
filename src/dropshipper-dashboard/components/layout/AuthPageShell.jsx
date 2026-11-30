import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

/**
 * Scrollable shell for public dropshipper auth & registration pages.
 */
export const AuthPageShell = ({
  children,
  className = '',
  backTo = '/',
  backLabel = 'Back to FabUniqo Store',
}) => (
  <div
    className={`min-h-screen w-full bg-[#FAF7F2] text-[#14120F] font-sans antialiased ${className}`}
  >
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10">
      {/* Top Brand Bar */}
      <div className="flex items-center justify-between pb-4 mb-8 border-b border-[#EDE7DD]">
        <Link
          to={backTo}
          className="inline-flex items-center gap-2 text-xs font-semibold text-stone-600 hover:text-[#14120F] transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 text-[#D1A743] group-hover:-translate-x-0.5 transition-transform" />
          <span>{backLabel}</span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-xs text-stone-500 hidden sm:inline">Already an authorized partner?</span>
          <Link
            to="/dropshipper/login"
            className="text-xs font-bold text-[#14120F] hover:text-[#D1A743] px-4 py-2 rounded-xl border border-[#EDE7DD] bg-white hover:bg-stone-50 shadow-2xs hover:shadow-xs transition-all"
          >
            Partner Login
          </Link>
        </div>
      </div>

      {children}
    </div>
  </div>
);

export default AuthPageShell;
