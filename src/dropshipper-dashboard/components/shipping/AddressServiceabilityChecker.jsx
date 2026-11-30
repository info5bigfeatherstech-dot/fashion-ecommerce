import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  serviceabilityService,
  DEFAULT_WAREHOUSE_PINCODE
} from '../../services/serviceabilityService';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Card } from '../ui/card';
import {
  Truck,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCw,
  MapPin,
  CreditCard,
  Banknote,
  Package,
  ArrowRight,
  ShieldCheck,
  Check,
  Calendar,
  Sparkles,
  Navigation
} from 'lucide-react';
import { formatCurrency, calculateDeliveryDate } from '../../utils/formatters';

const QUICK_TEST_PINCODES = [
  { pincode: '110001', city: 'New Delhi', state: 'Delhi', address: 'Connaught Place' },
  { pincode: '400001', city: 'Mumbai', state: 'Maharashtra', address: 'Fort, South Mumbai' },
  { pincode: '560001', city: 'Bangalore', state: 'Karnataka', address: 'MG Road, Central' },
  { pincode: '700001', city: 'Kolkata', state: 'West Bengal', address: 'BBD Bagh' },
  { pincode: '600001', city: 'Chennai', state: 'Tamil Nadu', address: 'George Town' }
];

export const AddressServiceabilityChecker = ({ showBanner = false }) => {
  const navigate = useNavigate();

  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [customerPincode, setCustomerPincode] = useState('');

  const [warehousePincode, setWarehousePincode] = useState(DEFAULT_WAREHOUSE_PINCODE);
  const [weightKg, setWeightKg] = useState(0.5);
  const [lengthCm, setLengthCm] = useState(10);
  const [widthCm, setWidthCm] = useState(10);
  const [heightCm, setHeightCm] = useState(5);
  const [orderAmount, setOrderAmount] = useState(999);

  const [selectedQuoteType, setSelectedQuoteType] = useState('prepaid');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [result, setResult] = useState(null);

  const handleCheckServiceability = async (e) => {
    if (e) e.preventDefault();

    const cleanPin = customerPincode.trim();
    if (!/^\d{6}$/.test(cleanPin)) {
      setErrorMsg('Please enter a valid 6-digit customer destination pincode (e.g. 110001).');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const response = await serviceabilityService.checkServiceability({
        customerPincode: cleanPin,
        warehousePincode,
        weightKg: Math.max(0.05, Number(weightKg) || 0.5),
        lengthCm: Math.max(1, Number(lengthCm) || 10),
        widthCm: Math.max(1, Number(widthCm) || 10),
        heightCm: Math.max(1, Number(heightCm) || 5),
        paymentMode: 'both',
        orderAmount: Math.max(1, Number(orderAmount) || 999)
      });

      setResult(response);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to check route serviceability. Please try again.');
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const cleanPin = customerPincode.trim();
    if (/^\d{6}$/.test(cleanPin)) {
      const timer = setTimeout(() => {
        handleCheckServiceability();
      }, 350);
      return () => clearTimeout(timer);
    } else {
      if (cleanPin.length === 0) {
        setResult(null);
        setErrorMsg(null);
      }
    }
  }, [customerPincode, warehousePincode, weightKg, lengthCm, widthCm, heightCm, orderAmount]);

  const handleQuickFill = (preset) => {
    setCustomerPincode(preset.pincode);
    setCity(preset.city);
    setStateName(preset.state);
    if (!addressLine) setAddressLine(preset.address);
  };

  const isDeliverable = result?.isDeliverable;
  const prepaidQuote = result?.quotes?.prepaid;
  const codQuote = result?.quotes?.cod;
  const selectedQuote = selectedQuoteType === 'prepaid' ? prepaidQuote : codQuote;
  const estimatedDays = result?.estimatedDays || selectedQuote?.estimatedDays || '3 Days';
  const expectedDeliveryDate = calculateDeliveryDate(estimatedDays);

  const selectedWarehouse = warehousePincode ? { pincode: warehousePincode, name: `Warehouse (${warehousePincode})` } : null;

  const fullAddressString = [
    addressLine.trim(),
    city.trim(),
    stateName.trim(),
    customerPincode.trim() ? `PIN: ${customerPincode.trim()}` : ''
  ]
    .filter(Boolean)
    .join(', ');

  const handleProceedToCreateOrder = () => {
    navigate('/dropshipper/orders/create', {
      state: {
        prefillPincode: customerPincode,
        prefillWarehouse: warehousePincode,
        prefillAddress: addressLine,
        prefillCity: city,
        prefillState: stateName,
        prefillWeight: weightKg,
        prefillSelectedQuote: selectedQuoteType === 'prepaid' ? prepaidQuote : codQuote
      }
    });
  };

  return (
    <div className="space-y-4 sm:space-y-5 font-['Montserrat',sans-serif]">
      {showBanner && (
        <div className="bg-white rounded-2xl border border-[#EDE7DD] p-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#EDE7DD] text-[#D1A743] flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#14120F] font-['Playfair_Display',serif]">
                  Customer Location & Serviceability Checker
                </h3>
                <p className="text-xs text-[#6B6560] mt-0.5">
                  Check whether the product can be delivered to the customer address and view estimated delivery days.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-6 space-y-4">
          <Card className="p-4 sm:p-5 border-[#EDE7DD] shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#EDE7DD]">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#D1A743]" />
                <h4 className="text-sm font-bold text-[#14120F] font-['Playfair_Display',serif]">
                  1. Customer Delivery Location
                </h4>
              </div>
              <span className="text-[11px] font-medium text-[#6B6560]">Step 1 of 2</span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#14120F] block mb-1">
                  Customer Street Address / Area
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Flat 302, Green Avenue, Connaught Place"
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="text-xs font-semibold text-[#14120F] block mb-1">
                    City
                  </label>
                  <Input
                    type="text"
                    placeholder="New Delhi"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#14120F] block mb-1">
                    State
                  </label>
                  <Input
                    type="text"
                    placeholder="Delhi"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#14120F] block mb-1">
                    Pincode *
                  </label>
                  <Input
                    type="text"
                    maxLength={6}
                    placeholder="110001"
                    value={customerPincode}
                    onChange={(e) => setCustomerPincode(e.target.value.replace(/[^\d]/g, '').slice(0, 6))}
                    className="text-xs font-mono font-bold tracking-wider"
                    required
                  />
                </div>
              </div>

              <div className="pt-0.5">
                {isLoading && (
                  <div className="inline-flex items-center gap-1.5 text-xs text-[#14120F] bg-[#FAF7F2] px-2.5 py-1 rounded-lg">
                    <RotateCw className="w-3.5 h-3.5 animate-spin text-[#D1A743]" />
                    <span>Checking courier deliverability for pincode {customerPincode}...</span>
                  </div>
                )}
                {!isLoading && result && isDeliverable && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Delivery Available • Est. Delivery in {estimatedDays}</span>
                  </div>
                )}
                {!isLoading && result && !isDeliverable && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg">
                    <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span>Delivery Not Available to Pincode {customerPincode}</span>
                  </div>
                )}
              </div>
            </div>
          </Card>

          <Card className="p-4 sm:p-5 border-[#EDE7DD] shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#EDE7DD]">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-[#D1A743]" />
                <h4 className="text-sm font-bold text-[#14120F] font-['Playfair_Display',serif]">
                  2. Warehouse & Package Specifications
                </h4>
              </div>
              <span className="text-[11px] font-medium text-[#6B6560]">Step 2 of 2</span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#14120F] block mb-1">
                  Origin Fulfillment Warehouse Pincode
                </label>
                <Input
                  type="text"
                  maxLength={6}
                  value={warehousePincode}
                  onChange={(e) => setWarehousePincode(e.target.value.replace(/[^\d]/g, '').slice(0, 6))}
                  placeholder="e.g. 421004"
                  className="h-9 text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                <div>
                  <label className="text-[11px] text-[#6B6560] block mb-1 font-medium">Weight (Kg)</label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0.05"
                    value={weightKg}
                    onChange={(e) => setWeightKg(parseFloat(e.target.value) || 0.5)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#6B6560] block mb-1 font-medium">Length (cm)</label>
                  <Input
                    type="number"
                    min="1"
                    value={lengthCm}
                    onChange={(e) => setLengthCm(parseInt(e.target.value, 10) || 10)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#6B6560] block mb-1 font-medium">Width (cm)</label>
                  <Input
                    type="number"
                    min="1"
                    value={widthCm}
                    onChange={(e) => setWidthCm(parseInt(e.target.value, 10) || 10)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#6B6560] block mb-1 font-medium">Height (cm)</label>
                  <Input
                    type="number"
                    min="1"
                    value={heightCm}
                    onChange={(e) => setHeightCm(parseInt(e.target.value, 10) || 5)}
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#14120F] block mb-1">
                  Estimated Order Value (₹) — For COD fee calculation
                </label>
                <Input
                  type="number"
                  min="1"
                  value={orderAmount}
                  onChange={(e) => setOrderAmount(parseFloat(e.target.value) || 999)}
                  className="text-xs font-mono"
                />
              </div>
            </div>

            <Button
              type="button"
              onClick={() => handleCheckServiceability()}
              disabled={isLoading || customerPincode.trim().length !== 6}
              className="w-full mt-2 h-10 gap-2 bg-[#14120F] hover:bg-[#2A2620] text-[#FAF7F2] font-semibold text-xs rounded-xl shadow-sm"
            >
              {isLoading ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin text-[#D1A743]" />
                  <span>Checking Carrier Coverage & Calculating Rates...</span>
                </>
              ) : (
                <>
                  <Truck className="w-4 h-4 text-[#D1A743]" />
                  <span>Check Location Serviceability & Rates</span>
                </>
              )}
            </Button>

            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-6 flex flex-col space-y-4">
          {!result && !isLoading && (
            <Card className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 border-dashed border-2 border-[#DDD7CC] text-center space-y-4 bg-white min-h-[380px]">
              <div className="w-14 h-14 rounded-2xl bg-[#EDE7DD] text-[#D1A743] flex items-center justify-center mx-auto">
                <Navigation className="w-7 h-7" />
              </div>
              <div>
                <h4 className="text-base font-bold text-[#14120F] font-['Playfair_Display',serif]">
                  Check Delivery Availability & Estimated Days
                </h4>
                <p className="text-xs text-[#6B6560] max-w-md mx-auto mt-1 leading-relaxed">
                  Enter the customer delivery address and 6-digit destination pincode on the left to verify courier deliverability and calculate the exact estimated delivery days.
                </p>
              </div>

              <div className="pt-2 w-full max-w-md">
                <span className="text-[11px] font-semibold text-[#6B6560] uppercase tracking-wider block mb-2">
                  Quick Test Common Pincodes:
                </span>
                <div className="flex flex-wrap gap-2 justify-center">
                  {QUICK_TEST_PINCODES.map((preset) => (
                    <button
                      key={preset.pincode}
                      type="button"
                      onClick={() => handleQuickFill(preset)}
                      className="text-xs px-3 py-1.5 rounded-xl bg-[#FAF7F2] border border-[#EDE7DD] hover:border-[#D1A743] hover:text-[#14120F] font-medium text-[#14120F] transition-all shadow-xs"
                    >
                      {preset.pincode} ({preset.city})
                    </button>
                  ))}
                </div>
              </div>
            </Card>
          )}

          {isLoading && (
            <Card className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 border-[#EDE7DD] text-center space-y-3 min-h-[380px]">
              <RotateCw className="w-9 h-9 text-[#D1A743] animate-spin mx-auto" />
              <h4 className="text-sm font-bold text-[#14120F] font-['Playfair_Display',serif]">
                Checking Deliverability to {customerPincode}...
              </h4>
              <p className="text-xs text-[#6B6560]">
                Querying carrier logistics engine for route {warehousePincode} ➔ {customerPincode}
              </p>
            </Card>
          )}

          {result && !isLoading && (
            <div className="space-y-4 animate-in fade-in-50">
              {isDeliverable ? (
                <div className="rounded-2xl border border-emerald-300 bg-white p-5 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EDE7DD]">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                        <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-emerald-950 font-['Playfair_Display',serif]">
                            Delivery Available to this Address
                          </h3>
                          <Badge className="bg-emerald-600 text-white text-[10px] py-0 px-2 uppercase font-mono font-bold">
                            Serviceable
                          </Badge>
                        </div>
                        <p className="text-xs text-[#6B6560] mt-1 font-medium">
                          {fullAddressString || `Pincode: ${result.customerPincode}`}
                        </p>
                      </div>
                    </div>

                    <div className="text-right sm:self-center">
                      <span className="text-[10px] uppercase font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full inline-block">
                        Verified Carrier Route
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-[#FAF7F2] rounded-xl border border-[#EDE7DD]">
                    <div className="space-y-0.5">
                      <span className="text-[11px] font-semibold text-[#6B6560] uppercase tracking-wider block flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-emerald-600" />
                        Estimated Delivery
                      </span>
                      <div className="text-2xl font-bold text-emerald-900 tracking-tight">
                        {estimatedDays}
                      </div>
                      <span className="text-[11px] text-emerald-700 font-medium block">
                        Standard Courier Transit
                      </span>
                    </div>

                    <div className="space-y-0.5 sm:border-l sm:border-[#EDE7DD] sm:pl-3">
                      <span className="text-[11px] font-semibold text-[#6B6560] uppercase tracking-wider block flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#D1A743]" />
                        Expected Arrival
                      </span>
                      <div className="text-lg font-bold text-[#14120F] tracking-tight">
                        {expectedDeliveryDate}
                      </div>
                      <span className="text-[11px] text-[#6B6560] font-medium block">
                        Direct Doorstep Dispatch
                      </span>
                    </div>

                    <div className="space-y-0.5 sm:border-l sm:border-[#EDE7DD] sm:pl-3">
                      <span className="text-[11px] font-semibold text-[#6B6560] uppercase tracking-wider block flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5 text-[#6B6560]" />
                        Courier Partner
                      </span>
                      <div className="text-sm font-bold text-[#14120F] truncate">
                        {prepaidQuote?.courierName || result.shippingProvider}
                      </div>
                      <span className="text-[11px] text-[#6B6560] font-medium block">
                        Surface / Air Express
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-5 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3.5 text-xs text-rose-900 shadow-sm">
                  <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                    <XCircle className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-bold text-rose-950 font-['Playfair_Display',serif]">
                        Delivery Not Available to this Address
                      </h4>
                      <Badge className="bg-rose-600 text-white text-[10px] py-0 px-2 uppercase font-mono">
                        Not Serviceable
                      </Badge>
                    </div>
                    <p className="text-rose-700 text-xs leading-relaxed">
                      {result.message || `No courier partner is able to fulfill delivery to destination pincode ${result.customerPincode} from origin warehouse ${warehousePincode}.`}
                    </p>
                  </div>
                </div>
              )}

              {isDeliverable && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#14120F]">
                      Rate Comparison: Prepaid vs Cash on Delivery (COD)
                    </label>
                    <span className="text-[11px] text-[#6B6560]">
                      Click option to select
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {prepaidQuote && (
                      <div
                        onClick={() => setSelectedQuoteType('prepaid')}
                        className={`relative p-4 rounded-2xl border transition-all cursor-pointer select-none ${
                          selectedQuoteType === 'prepaid'
                            ? 'bg-[#FAF7F2] border-[#D1A743] ring-2 ring-[#D1A743]/20 shadow-sm'
                            : 'bg-white border-[#EDE7DD] hover:border-[#DDD7CC]'
                        } ${!prepaidQuote.isDeliverable ? 'opacity-60 cursor-not-allowed' : ''}`}
                      >
                        {selectedQuoteType === 'prepaid' && (
                          <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#D1A743] text-[#14120F] flex items-center justify-center">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}

                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7 h-7 rounded-lg bg-[#EDE7DD] text-[#14120F] flex items-center justify-center">
                            <CreditCard className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-[#14120F] block">
                              Prepaid Shipping
                            </span>
                            <span className="text-[9px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                              Lowest Cost
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-[#EDE7DD] flex items-baseline justify-between">
                          <div>
                            <span className="text-xl font-bold text-[#14120F]">
                              {formatCurrency(prepaidQuote.deliveryCharges)}
                            </span>
                            <span className="text-[10px] text-[#6B6560] ml-1">total rate</span>
                          </div>
                          <span className="text-xs font-semibold text-[#14120F] flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#6B6560]" />
                            {prepaidQuote.estimatedDays}
                          </span>
                        </div>

                        <div className="mt-2.5 text-[11px] text-[#6B6560] space-y-1">
                          <div className="flex justify-between">
                            <span>Base Freight:</span>
                            <span className="font-mono">{formatCurrency(prepaidQuote.freightInr)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>COD Fee:</span>
                            <span className="font-mono text-emerald-600">₹0 (Free)</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {codQuote && (
                      <div
                        onClick={() => setSelectedQuoteType('cod')}
                        className={`relative p-4 rounded-2xl border transition-all cursor-pointer select-none ${
                          selectedQuoteType === 'cod'
                            ? 'bg-[#FAF7F2] border-amber-500 ring-2 ring-amber-500/20 shadow-sm'
                            : 'bg-white border-[#EDE7DD] hover:border-[#DDD7CC]'
                        } ${!codQuote.isDeliverable ? 'opacity-60 cursor-not-allowed' : ''}`}
                      >
                        {selectedQuoteType === 'cod' && (
                          <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}

                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                            <Banknote className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-[#14120F] block">
                              Cash on Delivery (COD)
                            </span>
                            <span className="text-[9px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                              Pay on Delivery
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-[#EDE7DD] flex items-baseline justify-between">
                          <div>
                            <span className="text-xl font-bold text-[#14120F]">
                              {formatCurrency(codQuote.deliveryCharges)}
                            </span>
                            <span className="text-[10px] text-[#6B6560] ml-1">total rate</span>
                          </div>
                          <span className="text-xs font-semibold text-[#14120F] flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#6B6560]" />
                            {codQuote.estimatedDays}
                          </span>
                        </div>

                        <div className="mt-2.5 text-[11px] text-[#6B6560] space-y-1">
                          <div className="flex justify-between">
                            <span>Base Freight:</span>
                            <span className="font-mono">{formatCurrency(codQuote.freightInr)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>COD Collection Fee:</span>
                            <span className="font-mono text-amber-700">{formatCurrency(codQuote.codFeeInr)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-2">
                    <Button
                      type="button"
                      onClick={handleProceedToCreateOrder}
                      className="w-full h-11 bg-[#14120F] hover:bg-[#2A2620] text-[#FAF7F2] font-semibold text-xs rounded-xl gap-2 shadow-sm"
                    >
                      <Sparkles className="w-4 h-4 text-[#D1A743]" />
                      <span>Proceed to Create Order for this Address ({selectedQuoteType.toUpperCase()})</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddressServiceabilityChecker;
