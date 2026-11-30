import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { StockBadge } from './StatusBadge';
import { formatCurrency, calculateMargin } from '../../utils/formatters';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  Eye,
  PlusCircle,
  ArrowUpRight,
  MoreVertical,
  Download,
  Images,
  Layers,
  FileText,
  MessageCircle,
  Loader2
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '../ui/dropdown-menu';
import { useStore } from '../../store/useStore';
import {
  downloadProductImage,
  downloadAllProductImages,
  downloadProductPDF
} from '../../utils/exportUtils';
import { shareProductToWhatsApp } from '../../utils/whatsappShare';
import { ProductImageDownloadModal } from '../products/ProductImageDownloadModal';

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';

export const ProductCard = React.memo(({
  product,
  viewMode = 'grid',
  onViewDetails,
  onCreateOrder
}) => {
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isSharingWhatsApp, setIsSharingWhatsApp] = useState(false);
  const addToast = useStore((state) => state.addToast);

  const dropshipPrice = Number(product.dropshipPrice || 0);
  const suggestedRetailPrice = Number(
    product.suggestedRetailPrice ||
      (dropshipPrice > 0 ? Math.round(dropshipPrice * 1.5) : 0)
  );
  const categoryLabel =
    typeof product.category === 'object' && product.category !== null
      ? product.category?.name || product.category?.slug || 'General'
      : product.category || 'General';

  const fulfillmentTime = product.specs?.fulfillmentTime || '24-48 Hours';
  const thumbnail = product.thumbnail || DEFAULT_IMAGE;

  const rawImages = [
    ...(Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : []),
    thumbnail
  ].filter(Boolean);
  const productImages = Array.from(new Set(rawImages));

  const { profit, percentage } = calculateMargin(
    dropshipPrice,
    suggestedRetailPrice
  );

  const handleShareWhatsApp = async (e) => {
    if (e) e.stopPropagation();
    if (isSharingWhatsApp) return;
    setIsSharingWhatsApp(true);
    try {
      addToast({
        type: 'info',
        title: 'Preparing WhatsApp Share',
        message: 'Fetching photo and formatting product details...'
      });
      await shareProductToWhatsApp(product, {
        onToast: (toast) => addToast(toast)
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Share Failed',
        message: err?.message || 'Could not initiate WhatsApp share.'
      });
    } finally {
      setIsSharingWhatsApp(false);
    }
  };

  const handleDownloadPDF = async (e) => {
    if (e) e.stopPropagation();
    try {
      addToast({
        type: 'info',
        title: 'Generating PDF',
        message: `Creating ${product.sku} product PDF with image & details...`
      });
      const ok = await downloadProductPDF(product, { includePrice: false });
      if (ok) {
        addToast({
          type: 'success',
          title: 'PDF Downloaded',
          message: `${product.sku} product sheet saved to downloads.`
        });
      } else {
        addToast({
          type: 'error',
          title: 'PDF Generation Failed',
          message: 'Could not generate product PDF.'
        });
      }
    } catch {
      addToast({
        type: 'error',
        title: 'PDF Generation Failed',
        message: 'Error generating product PDF.'
      });
    }
  };

  const handleDownloadMainImage = async (e) => {
    if (e) e.stopPropagation();
    try {
      addToast({
        type: 'info',
        title: 'Downloading Image',
        message: `Saving ${product.sku} primary image...`
      });
      const ok = await downloadProductImage(
        productImages[0],
        `${product.sku}_main`,
        thumbnail
      );
      if (ok) {
        addToast({
          type: 'success',
          title: 'Image Downloaded',
          message: `${product.sku} main image saved to your downloads.`
        });
      } else {
        addToast({
          type: 'error',
          title: 'Download Failed',
          message: 'Could not download product image.'
        });
      }
    } catch {
      addToast({
        type: 'error',
        title: 'Download Failed',
        message: 'Error downloading image.'
      });
    }
  };

  const handleDownloadAllImages = async (e) => {
    if (e) e.stopPropagation();
    try {
      addToast({
        type: 'info',
        title: 'Downloading All Images',
        message: `Starting download of ${productImages.length} images...`
      });
      const count = await downloadAllProductImages(product);
      if (count > 0) {
        addToast({
          type: 'success',
          title: 'All Images Downloaded',
          message: `Saved ${count} images for ${product.sku}.`
        });
      } else {
        addToast({
          type: 'error',
          title: 'Download Failed',
          message: 'Could not download product images.'
        });
      }
    } catch {
      addToast({
        type: 'error',
        title: 'Download Failed',
        message: 'Error downloading images.'
      });
    }
  };

  if (viewMode === 'list') {
    return (
      <>
        <motion.div
          layout
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="group bg-white border border-[#EDE7DD] rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-['Montserrat',sans-serif]"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-[#FAF7F2] border border-[#EDE7DD] shrink-0">
              <img
                src={thumbnail}
                alt={product.name || 'Product'}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
                onError={(e) => {
                  e.target.src = DEFAULT_IMAGE;
                }}
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <Badge
                  variant="secondary"
                  className="font-semibold text-[#14120F] bg-[#EDE7DD]"
                >
                  {categoryLabel}
                </Badge>
                <span className="text-xs text-[#6B6560] font-mono">
                  {product.sku || 'SKU-INVENTORY'}
                </span>
              </div>
              <h4
                onClick={() => onViewDetails(product)}
                className="text-sm sm:text-base font-bold text-[#14120F] font-['Playfair_Display',serif] truncate cursor-pointer hover:text-[#D1A743] transition-colors"
              >
                {product.name || 'Untitled Product'}
              </h4>
              <div className="flex items-center gap-3 mt-1.5">
                <StockBadge
                  status={product.stockStatus || 'in_stock'}
                  count={product.stock ?? 10}
                />
                <span className="text-xs text-[#6B6560] hidden md:inline">
                  Fulfillment: {fulfillmentTime}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-[#EDE7DD]">
            <div className="text-left sm:text-right">
              <p className="text-[11px] font-semibold text-[#6B6560] uppercase tracking-wider">
                Dropship Price
              </p>
              <p className="text-lg font-bold text-[#D1A743]">
                {formatCurrency(dropshipPrice)}
              </p>
              <p className="text-xs text-[#6B6560]">
                MSRP {formatCurrency(suggestedRetailPrice)}{' '}
                <span className="text-[#3B7A57] font-semibold">
                  (+{formatCurrency(profit)})
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onViewDetails(product)}
                title="View details"
                className="h-9 w-9 p-0 rounded-xl"
              >
                <Eye className="w-4 h-4" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    title="Download images"
                    className="h-9 w-9 p-0 rounded-xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical className="w-4 h-4 text-[#14120F]" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 p-1.5 z-50">
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadMainImage(e);
                    }}
                    className="flex items-center gap-2.5 py-2 cursor-pointer rounded-xl"
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#FAF7F2] text-[#14120F] flex items-center justify-center shrink-0">
                      <Download className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-xs text-[#14120F]">
                        Download One Image
                      </p>
                      <p className="text-[10px] text-[#6B6560]">Save primary main photo</p>
                    </div>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsImageModalOpen(true);
                    }}
                    className="flex items-center gap-2.5 py-2 cursor-pointer rounded-xl"
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#D1A743]/15 text-[#D1A743] flex items-center justify-center shrink-0">
                      <Images className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-xs text-[#14120F]">
                        Download Selected Images
                      </p>
                      <p className="text-[10px] text-[#6B6560]">
                        Select & pick photos ({productImages.length})
                      </p>
                    </div>
                  </DropdownMenuItem>

                  {productImages.length > 1 && (
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadAllImages(e);
                      }}
                      className="flex items-center gap-2.5 py-2 cursor-pointer rounded-xl"
                    >
                      <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <Layers className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-xs text-[#14120F]">
                          Download All Images
                        </p>
                        <p className="text-[10px] text-[#6B6560]">
                          Save all {productImages.length} gallery photos
                        </p>
                      </div>
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadPDF(e);
                    }}
                    className="flex items-center gap-2.5 py-2 cursor-pointer rounded-xl border-t border-[#EDE7DD] mt-1 pt-2"
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#EDE7DD] text-[#14120F] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-xs text-[#14120F]">
                        Download Product PDF
                      </p>
                      <p className="text-[10px] text-[#6B6560]">
                        Photo & specs sheet (no prices)
                      </p>
                    </div>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      handleShareWhatsApp(e);
                    }}
                    disabled={isSharingWhatsApp}
                    className="flex items-center gap-2.5 py-2 cursor-pointer rounded-xl border-t border-[#EDE7DD] mt-1 pt-2"
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      {isSharingWhatsApp ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <MessageCircle className="w-4 h-4" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-xs text-[#14120F] flex items-center gap-1.5">
                        <span>Share to WhatsApp</span>
                        <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          Image + Specs
                        </span>
                      </p>
                      <p className="text-[10px] text-[#6B6560]">
                        Send photo & customer description
                      </p>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                variant="outline"
                size="sm"
                onClick={handleShareWhatsApp}
                disabled={isSharingWhatsApp}
                title="Share Product with Photo & Specs to WhatsApp"
                className="rounded-xl text-xs font-semibold text-emerald-700 border-emerald-200 hover:bg-emerald-50 shadow-xs gap-1"
              >
                {isSharingWhatsApp ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                ) : (
                  <MessageCircle className="w-3.5 h-3.5" />
                )}
                <span>Share</span>
              </Button>

              <Button
                size="sm"
                onClick={() => onCreateOrder(product)}
                disabled={product.stockStatus === 'out_of_stock'}
                className="rounded-xl shadow-sm bg-[#14120F] text-[#FAF7F2] hover:bg-[#2A2620]"
              >
                <PlusCircle className="w-4 h-4 mr-1" />
                <span>Create Order</span>
              </Button>
            </div>
          </div>
        </motion.div>

        <ProductImageDownloadModal
          product={product}
          isOpen={isImageModalOpen}
          onClose={() => setIsImageModalOpen(false)}
        />
      </>
    );
  }

  // Grid view
  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4 }}
        transition={{ duration: 0.2 }}
        className="group bg-white border border-[#EDE7DD] rounded-2xl overflow-hidden shadow-sm hover:shadow-md flex flex-col justify-between font-['Montserrat',sans-serif]"
      >
        <div>
          <div
            onClick={() => onViewDetails(product)}
            className="relative aspect-[4/3] overflow-hidden bg-[#FAF7F2] cursor-pointer"
          >
            <img
              src={thumbnail}
              alt={product.name || 'Product'}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
              onError={(e) => {
                e.target.src = DEFAULT_IMAGE;
              }}
            />

            <div className="absolute top-3 left-3 z-20">
              <StockBadge
                status={product.stockStatus || 'in_stock'}
                count={product.stock ?? 10}
              />
            </div>

            <div
              className="absolute top-3 right-3 z-20"
              onClick={(e) => e.stopPropagation()}
            >
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    onClick={(e) => e.stopPropagation()}
                    className="w-7 h-7 rounded-lg bg-white/95 text-[#14120F] hover:text-[#D1A743] hover:bg-white shadow-xs backdrop-blur-md flex items-center justify-center transition-all border border-[#EDE7DD] cursor-pointer"
                    title="Download options"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 p-1.5 z-50">
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadMainImage(e);
                    }}
                    className="flex items-center gap-2.5 py-2 cursor-pointer rounded-xl"
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#FAF7F2] text-[#14120F] flex items-center justify-center shrink-0">
                      <Download className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-xs text-[#14120F]">
                        Download One Image
                      </p>
                      <p className="text-[10px] text-[#6B6560]">Save primary main photo</p>
                    </div>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsImageModalOpen(true);
                    }}
                    className="flex items-center gap-2.5 py-2 cursor-pointer rounded-xl"
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#D1A743]/15 text-[#D1A743] flex items-center justify-center shrink-0">
                      <Images className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-xs text-[#14120F]">
                        Download Selected Images
                      </p>
                      <p className="text-[10px] text-[#6B6560]">
                        Select & pick photos ({productImages.length})
                      </p>
                    </div>
                  </DropdownMenuItem>

                  {productImages.length > 1 && (
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadAllImages(e);
                      }}
                      className="flex items-center gap-2.5 py-2 cursor-pointer rounded-xl"
                    >
                      <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <Layers className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-xs text-[#14120F]">
                          Download All Images
                        </p>
                        <p className="text-[10px] text-[#6B6560]">
                          Save all {productImages.length} gallery photos
                        </p>
                      </div>
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadPDF(e);
                    }}
                    className="flex items-center gap-2.5 py-2 cursor-pointer rounded-xl border-t border-[#EDE7DD] mt-1 pt-2"
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#EDE7DD] text-[#14120F] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-xs text-[#14120F]">
                        Download Product PDF
                      </p>
                      <p className="text-[10px] text-[#6B6560]">
                        Photo & specs sheet (no prices)
                      </p>
                    </div>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      handleShareWhatsApp(e);
                    }}
                    disabled={isSharingWhatsApp}
                    className="flex items-center gap-2.5 py-2 cursor-pointer rounded-xl border-t border-[#EDE7DD] mt-1 pt-2"
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      {isSharingWhatsApp ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <MessageCircle className="w-4 h-4" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-xs text-[#14120F] flex items-center gap-1.5">
                        <span>Share to WhatsApp</span>
                        <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          Image + Specs
                        </span>
                      </p>
                      <p className="text-[10px] text-[#6B6560]">
                        Send photo & customer description
                      </p>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="absolute inset-0 bg-[#14120F]/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/95 text-xs font-semibold text-[#14120F] backdrop-blur shadow-md transform translate-y-2 group-hover:translate-y-0 transition-transform">
                <Eye className="w-3.5 h-3.5 text-[#D1A743]" />
                Quick Preview
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <Badge
                variant="secondary"
                title={categoryLabel}
                className="font-semibold text-[10px] tracking-wider uppercase px-2 py-0.5 rounded-md bg-[#EDE7DD] text-[#14120F] border border-[#DDD7CC] truncate max-w-[170px]"
              >
                {categoryLabel}
              </Badge>
              <span className="text-xs text-[#6B6560] font-mono shrink-0">
                {product.sku || 'SKU-INVENTORY'}
              </span>
            </div>

            <h3
              onClick={() => onViewDetails(product)}
              className="text-base font-bold text-[#14120F] font-['Playfair_Display',serif] line-clamp-1 hover:text-[#D1A743] transition-colors cursor-pointer"
              title={product.name}
            >
              {product.name || 'Untitled Product'}
            </h3>

            <p className="text-xs text-[#6B6560] line-clamp-2 mt-1.5 mb-4 leading-relaxed">
              {product.description || 'Verified supplier catalog inventory.'}
            </p>

            <div className="bg-[#FAF7F2] rounded-xl p-3 border border-[#EDE7DD]">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#6B6560] tracking-wider">
                    Dropship Price
                  </span>
                  <div className="text-xl font-bold text-[#D1A743]">
                    {formatCurrency(dropshipPrice)}
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-[#6B6560]">MSRP</span>
                  <div className="text-xs font-medium text-[#6B6560] line-through">
                    {formatCurrency(suggestedRetailPrice)}
                  </div>
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-[#EDE7DD] flex items-center justify-between text-xs">
                <span className="text-[#6B6560] flex items-center gap-1 font-medium">
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#3B7A57]" />
                  Your Margin
                </span>
                <span className="font-bold text-[#3B7A57]">
                  +{formatCurrency(profit)} ({percentage}%)
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0 flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewDetails(product)}
            className="flex-1 text-xs font-semibold"
          >
            <Eye className="w-3.5 h-3.5 mr-1 text-[#6B6560]" />
            <span>Details</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleShareWhatsApp}
            disabled={isSharingWhatsApp}
            title="Share Product with Photo & Specs to WhatsApp"
            className="px-2.5 text-xs font-semibold text-emerald-700 border-emerald-200 hover:bg-emerald-50 transition-colors shadow-xs"
          >
            {isSharingWhatsApp ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <MessageCircle className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline ml-1 font-medium">Share</span>
          </Button>

          <Button
            size="sm"
            onClick={() => onCreateOrder(product)}
            disabled={product.stockStatus === 'out_of_stock'}
            className="flex-1 text-xs font-semibold bg-[#14120F] text-[#FAF7F2] hover:bg-[#2A2620]"
          >
            <PlusCircle className="w-3.5 h-3.5 mr-1" />
            <span>Order</span>
          </Button>
        </div>
      </motion.div>

      <ProductImageDownloadModal
        product={product}
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
      />
    </>
  );
});
