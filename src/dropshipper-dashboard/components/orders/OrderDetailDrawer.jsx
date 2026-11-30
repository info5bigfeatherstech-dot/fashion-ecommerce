import React, { useState, useRef } from 'react';
import { Drawer } from '../common/Drawer';
import { StatusBadge } from '../common/StatusBadge';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import {
  downloadOrderPDF,
  downloadOrderCSV,
  downloadProductImage
} from '../../utils/exportUtils';
import { useStore } from '../../store/useStore';
import {
  FileText,
  Download,
  Image as ImageIcon,
  User,
  MapPin,
  Clock,
  CheckCircle2,
  Truck,
  PackageCheck,
  ZoomIn,
  AlertOctagon,
  Copy,
  Check
} from 'lucide-react';

export const OrderDetailDrawer = ({
  order: propOrder,
  isOpen,
  onClose
}) => {
  const { addToast } = useStore();
  const [copiedId, setCopiedId] = useState(false);
  const [isZoomingImage, setIsZoomingImage] = useState(false);

  const lastOrderRef = useRef(propOrder);
  if (propOrder) {
    lastOrderRef.current = propOrder;
  }
  const order = propOrder || lastOrderRef.current;
  if (!order) return null;

  const handleCopyOrderNumber = () => {
    navigator.clipboard.writeText(order.orderNumber);
    setCopiedId(true);
    addToast({
      type: 'info',
      title: 'Order ID Copied',
      message: `${order.orderNumber} copied to clipboard.`
    });
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleDownloadPDF = () => {
    try {
      downloadOrderPDF(order);
      addToast({
        type: 'success',
        title: 'PDF Export Ready',
        message: `Saved ${order.orderNumber}_Details.pdf to your device.`
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Download Failed',
        message: 'Could not generate PDF. Please try again.'
      });
    }
  };

  const handleDownloadCSV = () => {
    try {
      downloadOrderCSV(order);
      addToast({
        type: 'success',
        title: 'CSV Export Ready',
        message: `Saved ${order.orderNumber}_export.csv to your device.`
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Download Failed',
        message: 'Could not generate CSV file.'
      });
    }
  };

  const handleDownloadImage = async () => {
    addToast({
      type: 'info',
      title: 'Downloading Image',
      message: `Fetching asset for ${order.item?.productName}...`
    });
    const ok = await downloadProductImage(
      order.item?.image,
      `${order.orderNumber}_${order.item?.sku}`
    );
    if (ok) {
      addToast({
        type: 'success',
        title: 'Image Downloaded',
        message: 'Product thumbnail saved to your downloads.'
      });
    }
  };

  const steps = [
    { key: 'created', label: 'Created', icon: Clock },
    { key: 'pending', label: 'Pending Approval', icon: Clock },
    { key: 'approved', label: 'Approved', icon: CheckCircle2 },
    { key: 'shipped', label: 'Shipped', icon: Truck },
    { key: 'delivered', label: 'Delivered', icon: PackageCheck }
  ];

  const statusOrderIndex = {
    pending: 1,
    approved: 2,
    shipped: 3,
    delivered: 4,
    rejected: -1
  };

  const currentStepIdx = statusOrderIndex[order.status] ?? 1;
  const isRejected = order.status === 'rejected';

  return (
    <Drawer
      isOpen={isOpen && Boolean(propOrder)}
      onClose={onClose}
      title={`Order ${order.orderNumber}`}
      subtitle={`Submitted on ${formatDateTime(order.createdAt)}`}
      width="max-w-2xl"
    >
      <div className="space-y-6 font-['Montserrat',sans-serif]">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[#FAF7F2] rounded-2xl border border-[#EDE7DD]">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#14120F] font-mono font-bold">
              {order.orderNumber}
            </span>
            <button
              onClick={handleCopyOrderNumber}
              className="p-1 rounded-md text-[#6B6560] hover:text-[#14120F] transition-colors"
              title="Copy ID"
            >
              {copiedId ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <StatusBadge status={order.status} />
          </div>
        </div>

        <div className="bg-white border border-[#EDE7DD] rounded-2xl p-5 shadow-sm">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B6560] mb-4">
            Fulfillment Progress
          </h4>

          {isRejected ? (
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              <AlertOctagon className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
              <div>
                <p className="font-bold text-sm">Order Rejected by Admin</p>
                <p className="mt-1 leading-relaxed">
                  Reason: {order.rejectionReason || order.adminNote || 'Item allocation declined by supplier.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="relative">
              <div className="grid grid-cols-5 gap-1 text-center relative z-10">
                {steps.map((step, idx) => {
                  const isDone = idx <= currentStepIdx;
                  const isCurrent = idx === currentStepIdx;
                  const Icon = step.icon;

                  return (
                    <div key={step.key} className="flex flex-col items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                          isCurrent
                            ? 'bg-[#14120F] text-[#FAF7F2] ring-4 ring-[#D1A743]/20'
                            : isDone
                            ? 'bg-[#3B7A57] text-white'
                            : 'bg-[#EDE7DD] text-[#6B6560]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span
                        className={`text-[10px] mt-2 font-medium leading-tight max-w-[65px] ${
                          isCurrent
                            ? 'text-[#14120F] font-bold'
                            : isDone
                            ? 'text-[#14120F]'
                            : 'text-[#6B6560]'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="absolute top-4 left-6 right-6 h-0.5 bg-[#EDE7DD] -z-0">
                <div
                  className="h-full bg-[#3B7A57] transition-all duration-500"
                  style={{ width: `${(Math.min(currentStepIdx, 4) / 4) * 100}%` }}
                />
              </div>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-[#EDE7DD] space-y-2.5">
            <span className="text-[11px] font-semibold uppercase text-[#6B6560] tracking-wider">
              Activity History
            </span>
            {(order.timeline || []).map((event, i) => (
              <div key={i} className="flex items-start justify-between text-xs py-1">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D1A743] shrink-0" />
                  <span className="font-semibold text-[#14120F]">
                    {event.label}
                  </span>
                  {event.note && (
                    <span className="text-[#6B6560] hidden sm:inline">— {event.note}</span>
                  )}
                </div>
                <span className="text-[11px] text-[#6B6560] shrink-0 font-mono">
                  {formatDateTime(event.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#EDE7DD] rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#EDE7DD]">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B6560]">
              Ordered Products ({(order.items && order.items.length > 0 ? order.items : [order.item || {}]).length})
            </h4>
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadImage}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border border-[#DDD7CC] text-[#14120F] hover:bg-[#FAF7F2] transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5 text-[#D1A743]" />
                <span>Download Image</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {(order.items && order.items.length > 0 ? order.items : [order.item || {}]).map((it, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EDE7DD]"
              >
                <div
                  onClick={() => setIsZoomingImage(!isZoomingImage)}
                  className="relative w-16 h-16 rounded-xl overflow-hidden bg-white border border-[#EDE7DD] cursor-pointer group shrink-0"
                  title="Click to zoom image"
                >
                  <img
                    src={it.image}
                    alt={it.productName}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-[#14120F]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <ZoomIn className="w-4 h-4" />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <span className="text-xs font-mono text-[#6B6560]">{it.sku}</span>
                  <h5 className="text-sm font-bold text-[#14120F] font-['Playfair_Display',serif] mt-0.5 leading-snug">
                    {it.productName}
                  </h5>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-[#6B6560]">
                    <span>
                      Dropship Price:{' '}
                      <strong className="text-[#14120F]">
                        {formatCurrency(it.dropshipPrice)}
                      </strong>
                    </span>
                    <span>•</span>
                    <span>
                      Qty:{' '}
                      <strong className="text-[#14120F]">
                        {it.quantity}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="text-left sm:text-right pt-2 sm:pt-0 border-t sm:border-t-0 border-[#EDE7DD] w-full sm:w-auto">
                  <span className="text-[10px] font-semibold text-[#6B6560] uppercase">
                    Line Total
                  </span>
                  <p className="text-base font-bold text-[#D1A743]">
                    {formatCurrency(it.total)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {(order.items && order.items.length > 1) && (
            <div className="flex justify-between items-center pt-3 px-1 text-sm font-bold text-[#14120F] border-t border-[#EDE7DD]">
              <span className="text-[#6B6560] font-medium">
                Items Subtotal ({order.items.reduce((acc, i) => acc + (i.quantity || 1), 0)} units):
              </span>
              <span className="text-base text-[#D1A743] font-bold">
                {formatCurrency(order.items.reduce((acc, i) => acc + (i.total || 0), 0))}
              </span>
            </div>
          )}

          {isZoomingImage && (
            <div
              onClick={() => setIsZoomingImage(false)}
              className="mt-4 p-2 bg-white rounded-xl relative overflow-hidden group cursor-zoom-out border border-[#EDE7DD]"
            >
              <img
                src={order.item?.image}
                alt={order.item?.productName}
                className="w-full h-64 object-contain rounded-lg"
              />
              <p className="text-center text-xs text-[#6B6560] mt-1">
                Click anywhere to close preview
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-[#EDE7DD] rounded-2xl p-5 shadow-sm">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B6560] mb-3 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#D1A743]" />
              Customer Information
            </h4>
            <div className="space-y-1.5 text-xs">
              <p className="text-sm font-bold text-[#14120F]">
                {order.customer?.name}
              </p>
              <p className="text-[#6B6560]">
                Email: {order.customer?.email}
              </p>
              <p className="text-[#6B6560]">
                Phone: {order.customer?.phone}
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#EDE7DD] rounded-2xl p-5 shadow-sm">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B6560] mb-3 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#D1A743]" />
              Shipping Destination
            </h4>
            <div className="text-xs text-[#6B6560] space-y-1 leading-relaxed">
              <p className="font-semibold text-[#14120F]">
                {order.shippingAddress?.line1}
              </p>
              {order.shippingAddress?.line2 && <p>{order.shippingAddress.line2}</p>}
              <p>
                {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
                {order.shippingAddress?.postalCode}
              </p>
              <p className="font-medium text-[#6B6560]">
                {order.shippingAddress?.country || 'India'}
              </p>
            </div>
          </div>
        </div>

        {(order.shippingCharges !== undefined || order.shippingPaymentMode || order.shippingProvider) && (
          <div className="bg-white border border-[#EDE7DD] rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#EDE7DD]">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B6560] flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#D1A743]" />
                Courier Route & Fulfillment
              </h4>
              {order.shippingPaymentMode && (
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                    order.shippingPaymentMode === 'cod'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {order.shippingPaymentMode === 'cod' ? 'Cash on Delivery (COD)' : 'Prepaid Shipping'}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-[10px] text-[#6B6560] block">Shipping Charges</span>
                <span className="font-bold text-[#14120F]">
                  {order.shippingCharges !== undefined ? formatCurrency(order.shippingCharges) : '₹0.00'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#6B6560] block">Est. Delivery SLA</span>
                <span className="font-medium text-[#14120F]">
                  {order.estimatedDeliveryDays ? `${order.estimatedDeliveryDays} Days` : '3–5 Days'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#6B6560] block">Carrier Partner</span>
                <span className="font-medium text-[#14120F] uppercase">
                  {order.shippingProvider || 'Shipmozo'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#6B6560] block">Origin Warehouse</span>
                <span className="font-mono font-semibold text-[#14120F]">
                  {order.warehousePincode || '421004'}
                </span>
              </div>
            </div>
          </div>
        )}

        {(order.adminNote || order.notes || order.trackingNumber) && (
          <div className="bg-[#FAF7F2] border border-[#EDE7DD] rounded-2xl p-5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B6560]">
              Logistics & Remarks
            </h4>

            {order.trackingNumber && (
              <div className="flex items-center justify-between text-xs bg-white p-3 rounded-xl border border-[#EDE7DD]">
                <span className="text-[#6B6560] font-medium">Tracking Code:</span>
                <span className="font-mono font-bold text-[#D1A743]">
                  {order.trackingNumber} ({order.shippingCarrier || 'Ground'})
                </span>
              </div>
            )}

            {order.adminNote && (
              <div className="text-xs">
                <span className="font-semibold text-[#14120F]">
                  Admin Note:
                </span>{' '}
                <span className="text-[#6B6560]">
                  {order.adminNote}
                </span>
              </div>
            )}

            {order.notes && (
              <div className="text-xs">
                <span className="font-semibold text-[#14120F]">
                  Seller Instructions:
                </span>{' '}
                <span className="text-[#6B6560]">
                  {order.notes}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="pt-2 border-t border-[#EDE7DD] flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleDownloadPDF}
            className="flex-1 py-3 px-4 rounded-xl bg-[#14120F] hover:bg-[#2A2620] text-[#FAF7F2] font-semibold shadow-sm flex items-center justify-center gap-2 text-xs transition-colors"
          >
            <FileText className="w-4 h-4 text-[#D1A743]" />
            <span>Download PDF Details</span>
          </button>

          <button
            onClick={handleDownloadCSV}
            className="flex-1 py-3 px-4 rounded-xl border border-[#DDD7CC] text-[#14120F] hover:bg-[#FAF7F2] font-semibold flex items-center justify-center gap-2 text-xs transition-colors"
          >
            <Download className="w-4 h-4 text-[#6B6560]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>
    </Drawer>
  );
};
