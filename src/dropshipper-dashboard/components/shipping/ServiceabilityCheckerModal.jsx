import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  serviceabilityService,
  DEFAULT_WAREHOUSE_PINCODE
} from '../../services/serviceabilityService';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import {
  Truck,
  X,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCw,
  CreditCard,
  Banknote,
  Code2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const ServiceabilityCheckerModal = ({
  isOpen,
  onClose,
  defaultCustomerPincode = '110001',
  defaultWeightKg = 0.5,
  defaultOrderAmount = 999
}) => {
  const [customerPin, setCustomerPin] = useState(defaultCustomerPincode);
  const [warehousePin, setWarehousePin] = useState(DEFAULT_WAREHOUSE_PINCODE);
  const [weightKg, setWeightKg] = useState(defaultWeightKg);
  const [lengthCm, setLengthCm] = useState(10);
  const [widthCm, setWidthCm] = useState(10);
  const [heightCm, setHeightCm] = useState(5);
  const [orderAmount, setOrderAmount] = useState(defaultOrderAmount);
  const [storefront, setStorefront] = useState('ecomm');

  const [staffToken, setStaffToken] = useState(() => serviceabilityService.getStaffToken());
  const [showTokenBar, setShowTokenBar] = useState(false);
  const [showRawJson, setShowRawJson] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [result, setResult] = useState(null);
  const [selectedQuoteMode, setSelectedQuoteMode] = useState('prepaid');

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleRunCheck = async () => {
    if (!/^\d{6}$/.test(customerPin.trim())) {
      setErrorMsg('Customer pincode must be exactly 6 digits.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const resp = await serviceabilityService.checkServiceability({
        customerPincode: customerPin.trim(),
        warehousePincode: warehousePin.trim(),
        weightKg,
        lengthCm,
        widthCm,
        heightCm,
        paymentMode: 'both',
        orderAmount,
        storefront
      });

      setResult(resp);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to check serviceability.');
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveToken = () => {
    serviceabilityService.setStaffToken(staffToken);
    setShowTokenBar(false);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#14120F]/60 backdrop-blur-xs font-['Montserrat',sans-serif]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#EDE7DD] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EDE7DD] flex items-center justify-between bg-[#FAF7F2]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#14120F] text-[#FAF7F2] flex items-center justify-center shadow-sm">
              <Truck className="w-5 h-5 text-[#D1A743]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#14120F] font-['Playfair_Display',serif]">
                Route Serviceability & Rates
              </h3>
              <p className="text-xs text-[#6B6560]">
                Check courier deliverability, ETA SLA, and shipping rates
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#6B6560] hover:text-[#14120F] hover:bg-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 flex-1 bg-white">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#14120F]">
                Customer Delivery Pincode *
              </label>
              <Input
                type="text"
                maxLength={6}
                placeholder="e.g. 110001"
                value={customerPin}
                onChange={(e) => setCustomerPin(e.target.value.replace(/[^\d]/g, '').slice(0, 6))}
                className="font-mono font-bold tracking-wider"
              />
              <div className="flex items-center gap-1.5 flex-wrap pt-1 text-[10px]">
                <span className="text-[#6B6560]">Try:</span>
                {[
                  { pin: '110001', label: 'Delhi' },
                  { pin: '400001', label: 'Mumbai' },
                  { pin: '560001', label: 'Bangalore' },
                  { pin: '999999', label: 'Undeliverable' }
                ].map((item) => (
                  <button
                    key={item.pin}
                    type="button"
                    onClick={() => setCustomerPin(item.pin)}
                    className="font-mono px-1.5 py-0.5 rounded bg-[#FAF7F2] border border-[#EDE7DD] text-[#14120F] hover:border-[#D1A743] transition-colors"
                  >
                    {item.pin} ({item.label})
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#14120F]">
                Warehouse Pickup Pincode *
              </label>
              <Input
                type="text"
                maxLength={6}
                value={warehousePin}
                onChange={(e) => setWarehousePin(e.target.value.replace(/[^\d]/g, '').slice(0, 6))}
                placeholder="e.g. 421004"
                className="font-mono text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#14120F]">
                Weight (Kg)
              </label>
              <Input
                type="number"
                step="0.05"
                min="0.05"
                value={weightKg}
                onChange={(e) => setWeightKg(Math.max(0.05, parseFloat(e.target.value) || 0.5))}
                className="font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#14120F]">
                Order Value (₹) — for COD fees
              </label>
              <Input
                type="number"
                min="0"
                value={orderAmount}
                onChange={(e) => setOrderAmount(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="font-mono"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-semibold text-[#14120F]">
                Package Dimensions (L × W × H in cm)
              </label>
              <div className="grid grid-cols-3 gap-2">
                <Input
                  type="number"
                  placeholder="Length"
                  min="1"
                  value={lengthCm}
                  onChange={(e) => setLengthCm(Math.max(1, parseInt(e.target.value, 10) || 10))}
                  className="font-mono text-xs"
                />
                <Input
                  type="number"
                  placeholder="Width"
                  min="1"
                  value={widthCm}
                  onChange={(e) => setWidthCm(Math.max(1, parseInt(e.target.value, 10) || 10))}
                  className="font-mono text-xs"
                />
                <Input
                  type="number"
                  placeholder="Height"
                  min="1"
                  value={heightCm}
                  onChange={(e) => setHeightCm(Math.max(1, parseInt(e.target.value, 10) || 5))}
                  className="font-mono text-xs"
                />
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <Button
            onClick={handleRunCheck}
            disabled={isLoading || customerPin.trim().length !== 6}
            className="w-full h-11 gap-2 font-bold shadow-sm bg-[#14120F] text-[#FAF7F2] hover:bg-[#2A2620]"
          >
            {isLoading ? (
              <>
                <RotateCw className="w-4 h-4 animate-spin text-[#D1A743]" />
                <span>Checking Route Serviceability...</span>
              </>
            ) : (
              <>
                <Truck className="w-4 h-4 text-[#D1A743]" />
                <span>Check Delivery & Get Quotes</span>
              </>
            )}
          </Button>

          {result && (
            <div className="pt-2 border-t border-[#EDE7DD] space-y-4 animate-in fade-in-50">
              {result.isDeliverable ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                        Route Serviceable ({result.warehousePincode} ➔ {result.customerPincode})
                      </span>
                      <p className="text-[11px] text-emerald-700">
                        {result.message} via {result.shippingProvider?.toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 bg-emerald-100 px-3 py-1.5 rounded-xl">
                    <Clock className="w-3.5 h-3.5 text-emerald-700" />
                    <span>ETA: {result.estimatedDays} Days</span>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                    <XCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-rose-950">
                      Destination Not Serviceable
                    </span>
                    <p className="text-[11px] text-rose-700">{result.message}</p>
                  </div>
                </div>
              )}

              {result.isDeliverable && result.quotes && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#14120F]">
                    Carrier Rate Quotes Comparison
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {result.quotes.prepaid && (
                      <div
                        onClick={() => setSelectedQuoteMode('prepaid')}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                          selectedQuoteMode === 'prepaid'
                            ? 'bg-[#FAF7F2] border-[#D1A743] ring-2 ring-[#D1A743]/20'
                            : 'bg-white border-[#EDE7DD] hover:border-[#DDD7CC]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-[#14120F] flex items-center gap-1.5">
                            <CreditCard className="w-3.5 h-3.5 text-[#D1A743]" />
                            Prepaid Delivery
                          </span>
                          {selectedQuoteMode === 'prepaid' && (
                            <Badge className="bg-[#14120F] text-[#FAF7F2] text-[10px]">
                              Active
                            </Badge>
                          )}
                        </div>
                        <div className="text-xl font-bold text-[#14120F]">
                          {formatCurrency(result.quotes.prepaid.deliveryCharges)}
                        </div>
                        <div className="mt-2 text-[11px] text-[#6B6560] space-y-0.5">
                          <div className="flex justify-between">
                            <span>Freight:</span>
                            <span className="font-mono text-[#14120F]">{formatCurrency(result.quotes.prepaid.freightInr)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>COD Fee:</span>
                            <span className="font-mono text-emerald-600">₹0</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Courier:</span>
                            <span className="font-medium truncate max-w-[120px] text-[#14120F]">
                              {result.quotes.prepaid.courierName}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>ETA:</span>
                            <span className="font-medium text-[#14120F]">{result.quotes.prepaid.estimatedDays} Days</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {result.quotes.cod && (
                      <div
                        onClick={() => setSelectedQuoteMode('cod')}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                          selectedQuoteMode === 'cod'
                            ? 'bg-[#FAF7F2] border-amber-500 ring-2 ring-amber-500/20'
                            : 'bg-white border-[#EDE7DD] hover:border-[#DDD7CC]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-[#14120F] flex items-center gap-1.5">
                            <Banknote className="w-3.5 h-3.5 text-amber-600" />
                            Cash on Delivery (COD)
                          </span>
                          {selectedQuoteMode === 'cod' && (
                            <Badge className="bg-[#14120F] text-[#FAF7F2] text-[10px]">
                              Active
                            </Badge>
                          )}
                        </div>
                        <div className="text-xl font-bold text-[#14120F]">
                          {formatCurrency(result.quotes.cod.deliveryCharges)}
                        </div>
                        <div className="mt-2 text-[11px] text-[#6B6560] space-y-0.5">
                          <div className="flex justify-between">
                            <span>Freight:</span>
                            <span className="font-mono text-[#14120F]">{formatCurrency(result.quotes.cod.freightInr)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>COD Fee:</span>
                            <span className="font-mono font-semibold text-amber-700">
                              +{formatCurrency(result.quotes.cod.codFeeInr)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Courier:</span>
                            <span className="font-medium truncate max-w-[120px] text-[#14120F]">
                              {result.quotes.cod.courierName}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>ETA:</span>
                            <span className="font-medium text-[#14120F]">{result.quotes.cod.estimatedDays} Days</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 bg-[#FAF7F2] border-t border-[#EDE7DD] flex justify-end">
          <Button variant="outline" onClick={onClose} className="rounded-xl text-xs">
            Close
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};
