import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AddressServiceabilityChecker } from '../components/shipping/AddressServiceabilityChecker';
import { Badge } from '../components/ui/badge';
import { ArrowLeft, Truck } from 'lucide-react';

export const ServiceabilityPage = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate('/dropshipper/orders')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-[#14120F] transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Orders</span>
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-[#D1A743] border border-amber-200 flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4" />
            </div>
            <h2 className="text-2xl font-serif font-bold tracking-tight text-[#14120F]">
              Serviceability & Rates
            </h2>
            <Badge variant="secondary" className="font-semibold text-[#D1A743] bg-amber-50 border-amber-200">
              Live Carrier Network
            </Badge>
          </div>
          <p className="text-sm text-stone-500 mt-1">
            Check real-time pincode courier coverage, transit turnaround, and calculate exact freight charges.
          </p>
        </div>
      </div>

      <AddressServiceabilityChecker />
    </div>
  );
};

export default ServiceabilityPage;
