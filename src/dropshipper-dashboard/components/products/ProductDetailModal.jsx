import React, { useState, useRef } from 'react';
import { Drawer } from '../common/Drawer';
import { StockBadge } from '../common/StatusBadge';
import { formatCurrency, calculateMargin } from '../../utils/formatters';
import {
  ShoppingBag,
  ShieldCheck,
  Truck,
  Box,
  CheckCircle,
  ChevronRight
} from 'lucide-react';

export const ProductDetailModal = ({
  product: propProduct,
  isOpen,
  onClose,
  onCreateOrder
}) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const lastProductRef = useRef(propProduct);
  if (propProduct) {
    lastProductRef.current = propProduct;
  }
  const product = propProduct || lastProductRef.current;
  if (!product) return null;

  const dropshipPrice = Number(product.dropshipPrice || 0);
  const suggestedRetailPrice = Number(product.suggestedRetailPrice || (dropshipPrice > 0 ? Math.round(dropshipPrice * 1.5) : 0));

  const { profit, percentage } = calculateMargin(
    dropshipPrice,
    suggestedRetailPrice
  );

  const images = (product.images && product.images.length > 0) ? product.images : [product.thumbnail || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'];
  const activeImage = images[selectedImageIndex] || product.thumbnail || images[0];

  const handleCreateOrderClick = () => {
    onCreateOrder(product);
    onClose();
  };

  const origin = product.specs?.origin || 'India';
  const fulfillmentTime = product.specs?.fulfillmentTime || '24-48 Hours';
  const dimensions = product.specs?.dimensions || '15 x 10 x 5 cm';
  const weight = product.specs?.weight || '0.5 kg';
  const material = product.specs?.material || 'Supplier Assured Grade';
  const warranty = product.specs?.warranty || 'Supplier Assured';

  return (
    <Drawer
      isOpen={isOpen && Boolean(propProduct)}
      onClose={onClose}
      title={product.name || 'Product Details'}
      subtitle={`SKU: ${product.sku || 'N/A'} • Sourced from ${origin}`}
      width="max-w-2xl"
    >
      <div className="space-y-6 font-['Montserrat',sans-serif]">
        {/* Gallery Section */}
        <div className="space-y-3">
          <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-white border border-[#EDE7DD] group">
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute top-3 right-3">
              <StockBadge status={product.stockStatus} count={product.stock} />
            </div>
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                    selectedImageIndex === idx
                      ? 'border-[#D1A743] scale-95 ring-2 ring-[#D1A743]/20'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Pricing & Margin Banner */}
        <div className="bg-[#FAF7F2] p-5 rounded-2xl border border-[#EDE7DD] shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center sm:text-left">
            <div>
              <span className="text-xs font-semibold text-[#6B6560] uppercase tracking-wider">
                Dropship Price
              </span>
              <p className="text-2xl font-bold text-[#D1A743] mt-0.5">
                {formatCurrency(product.dropshipPrice)}
              </p>
              <span className="text-[11px] text-[#6B6560]">Admin-Approved Cost</span>
            </div>

            <div>
              <span className="text-xs font-semibold text-[#6B6560] uppercase tracking-wider">
                Suggested Retail
              </span>
              <p className="text-2xl font-bold text-[#14120F] mt-0.5">
                {formatCurrency(product.suggestedRetailPrice)}
              </p>
              <span className="text-[11px] text-[#6B6560]">Recommended MSRP</span>
            </div>

            <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 flex flex-col justify-center">
              <span className="text-xs font-bold text-emerald-800 uppercase">
                Estimated Net Margin
              </span>
              <p className="text-xl font-bold text-emerald-700 mt-0.5">
                +{formatCurrency(profit)}
              </p>
              <span className="text-[11px] text-emerald-700 font-semibold">
                {percentage}% Profit Return
              </span>
            </div>
          </div>
        </div>

        {/* Primary CTA */}
        <button
          onClick={handleCreateOrderClick}
          disabled={product.stockStatus === 'out_of_stock'}
          className="w-full py-3.5 px-5 rounded-xl bg-[#14120F] hover:bg-[#2A2620] text-[#FAF7F2] font-semibold shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          <ShoppingBag className="w-4 h-4 text-[#D1A743]" />
          <span>Create Order with this Product</span>
          <ChevronRight className="w-4 h-4 ml-auto" />
        </button>

        {/* Description */}
        <div>
          <h4 className="text-sm font-bold text-[#14120F] font-['Playfair_Display',serif] uppercase tracking-wider mb-2">
            Product Overview
          </h4>
          <p className="text-sm text-[#6B6560] leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Key Features */}
        {product.features && product.features.length > 0 && (
          <div>
            <h4 className="text-sm font-bold text-[#14120F] font-['Playfair_Display',serif] uppercase tracking-wider mb-3">
              Highlights & Features
            </h4>
            <ul className="grid grid-cols-1 gap-2.5">
              {product.features.map((feat, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-[#14120F] bg-white p-2.5 rounded-xl border border-[#EDE7DD]"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Logistics & Specifications Table */}
        <div>
          <h4 className="text-sm font-bold text-[#14120F] font-['Playfair_Display',serif] uppercase tracking-wider mb-3">
            Fulfillment & Specifications
          </h4>
          <div className="border border-[#EDE7DD] rounded-xl overflow-hidden divide-y divide-[#EDE7DD] text-xs">
            <div className="flex items-center justify-between p-3 bg-white">
              <span className="text-[#6B6560] flex items-center gap-2">
                <Truck className="w-3.5 h-3.5 text-[#D1A743]" /> Fulfillment Turnaround
              </span>
              <span className="font-semibold text-[#14120F]">
                {fulfillmentTime}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#FAF7F2]">
              <span className="text-[#6B6560] flex items-center gap-2">
                <Box className="w-3.5 h-3.5 text-[#D1A743]" /> Dispatch Warehouse
              </span>
              <span className="font-semibold text-[#14120F]">
                {origin}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-white">
              <span className="text-[#6B6560]">Dimensions</span>
              <span className="font-semibold text-[#14120F]">
                {dimensions}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#FAF7F2]">
              <span className="text-[#6B6560]">Package Weight</span>
              <span className="font-semibold text-[#14120F]">
                {weight}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-white">
              <span className="text-[#6B6560]">Material</span>
              <span className="font-semibold text-[#14120F]">
                {material}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#FAF7F2]">
              <span className="text-[#6B6560] flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#D1A743]" /> Supplier Warranty
              </span>
              <span className="font-semibold text-[#14120F]">
                {warranty}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Drawer>
  );
};
