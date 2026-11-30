import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../../store/useStore';
import { downloadProductImage } from '../../utils/exportUtils';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  X,
  Download,
  Check,
  RotateCw,
  Eye,
  CheckSquare,
  Square,
  Images,
  MessageCircle
} from 'lucide-react';
import { shareProductToWhatsApp } from '../../utils/whatsappShare';

const DEFAULT_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';

export const ProductImageDownloadModal = ({
  product,
  isOpen,
  onClose
}) => {
  const addToast = useStore((state) => state.addToast);

  const rawImages = product
    ? [
        ...(Array.isArray(product.images) && product.images.length > 0
          ? product.images
          : []),
        product.thumbnail
      ].filter(Boolean)
    : [];

  const images = Array.from(new Set(rawImages));
  if (images.length === 0 && product) {
    images.push(DEFAULT_FALLBACK_IMAGE);
  }

  const [selectedIndices, setSelectedIndices] = useState(() => {
    return new Set(images.map((_, idx) => idx));
  });

  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharingWhatsApp, setIsSharingWhatsApp] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    if (isOpen && images.length > 0) {
      setSelectedIndices(new Set(images.map((_, idx) => idx)));
      setDownloadProgress(null);
      setIsDownloading(false);
      setPreviewImage(null);
    }
  }, [isOpen, product?.id]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (previewImage) {
          setPreviewImage(null);
        } else {
          onClose();
        }
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, previewImage]);

  if (!isOpen || !product) return null;

  const toggleSelect = (index) => {
    setSelectedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    setSelectedIndices(new Set(images.map((_, idx) => idx)));
  };

  const handleDeselectAll = () => {
    setSelectedIndices(new Set());
  };

  const handleDownloadSingle = async (url, index, e) => {
    if (e) e.stopPropagation();
    try {
      addToast({
        type: 'info',
        title: 'Downloading Image',
        message: `Saving ${product.sku} image ${index + 1}...`
      });
      const success = await downloadProductImage(
        url,
        `${product.sku}_image_${index + 1}`,
        product.thumbnail || DEFAULT_FALLBACK_IMAGE
      );
      if (success) {
        addToast({
          type: 'success',
          title: 'Image Downloaded',
          message: `${product.sku} image ${index + 1} saved to your downloads.`
        });
      } else {
        addToast({
          type: 'error',
          title: 'Download Failed',
          message: 'Could not download this image. Please try again.'
        });
      }
    } catch {
      addToast({
        type: 'error',
        title: 'Download Failed',
        message: 'Network error while downloading image.'
      });
    }
  };

  const handleDownloadSelected = async () => {
    if (selectedIndices.size === 0) return;

    setIsDownloading(true);
    const sortedIndices = Array.from(selectedIndices).sort((a, b) => a - b);
    setDownloadProgress({ current: 0, total: sortedIndices.length });

    addToast({
      type: 'info',
      title: 'Downloading Images',
      message: `Starting download of ${sortedIndices.length} image(s)...`
    });

    let successCount = 0;
    for (let i = 0; i < sortedIndices.length; i++) {
      const idx = sortedIndices[i];
      setDownloadProgress({ current: i + 1, total: sortedIndices.length });

      const ok = await downloadProductImage(
        images[idx],
        `${product.sku}_image_${idx + 1}`,
        product.thumbnail || DEFAULT_FALLBACK_IMAGE
      );
      if (ok) successCount++;

      if (i < sortedIndices.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
    }

    setIsDownloading(false);
    setDownloadProgress(null);

    if (successCount > 0) {
      addToast({
        type: 'success',
        title: 'Download Complete',
        message: `Successfully saved ${successCount} product image(s).`
      });
      onClose();
    } else {
      addToast({
        type: 'error',
        title: 'Download Failed',
        message: 'Could not download the selected images.'
      });
    }
  };

  const handleDownloadAll = async () => {
    handleSelectAll();
    setIsDownloading(true);
    setDownloadProgress({ current: 0, total: images.length });

    addToast({
      type: 'info',
      title: 'Downloading All Images',
      message: `Starting download of all ${images.length} images...`
    });

    let successCount = 0;
    for (let i = 0; i < images.length; i++) {
      setDownloadProgress({ current: i + 1, total: images.length });
      const ok = await downloadProductImage(
        images[i],
        `${product.sku}_image_${i + 1}`,
        product.thumbnail || DEFAULT_FALLBACK_IMAGE
      );
      if (ok) successCount++;
      if (i < images.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
    }

    setIsDownloading(false);
    setDownloadProgress(null);

    if (successCount > 0) {
      addToast({
        type: 'success',
        title: 'All Images Downloaded',
        message: `Successfully saved ${successCount} product images.`
      });
      onClose();
    }
  };

  const handleShareSelectedWhatsApp = async () => {
    if (!product || isNoneSelected || isSharingWhatsApp || isDownloading) return;
    setIsSharingWhatsApp(true);
    const selectedImages = Array.from(selectedIndices)
      .map((idx) => images[idx])
      .filter(Boolean);

    addToast({
      type: 'info',
      title: 'Preparing WhatsApp Share',
      message: `Fetching ${selectedImages.length} image(s) for WhatsApp...`
    });

    try {
      const ok = await shareProductToWhatsApp(product, {
        images: selectedImages,
        onToast: (toast) => addToast(toast)
      });
      if (ok) {
        onClose();
      }
    } catch {
      addToast({
        type: 'error',
        title: 'Share Failed',
        message: 'Could not share selected images.'
      });
    } finally {
      setIsSharingWhatsApp(false);
    }
  };

  const isAllSelected = selectedIndices.size === images.length;
  const isNoneSelected = selectedIndices.size === 0;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#14120F]/60 backdrop-blur-xs font-['Montserrat',sans-serif]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-[#EDE7DD] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EDE7DD] flex items-center justify-between bg-[#FAF7F2]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#14120F] text-[#FAF7F2] flex items-center justify-center shadow-sm shrink-0">
              <Images className="w-5 h-5 text-[#D1A743]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-[#14120F] font-['Playfair_Display',serif] truncate">
                Download Product Gallery Photos
              </h3>
              <p className="text-xs text-[#6B6560] truncate">
                {product.name} • <span className="font-mono">{product.sku}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#6B6560] hover:text-[#14120F] hover:bg-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="px-6 py-3 border-b border-[#EDE7DD] bg-white flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-[#14120F]">
              {selectedIndices.size} of {images.length} Selected
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleSelectAll}
                className="text-[#D1A743] hover:underline flex items-center gap-1 font-medium"
              >
                <CheckSquare className="w-3.5 h-3.5" /> Select All
              </button>
              <span className="text-[#DDD7CC]">|</span>
              <button
                onClick={handleDeselectAll}
                className="text-[#6B6560] hover:text-[#14120F] flex items-center gap-1 font-medium"
              >
                <Square className="w-3.5 h-3.5" /> Deselect All
              </button>
            </div>
          </div>

          <Badge variant="outline" className="text-[11px] font-mono">
            High Resolution • Commercial
          </Badge>
        </div>

        {/* Grid of Images */}
        <div className="p-6 overflow-y-auto flex-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 bg-[#FAF7F2]">
          {images.map((url, index) => {
            const isSelected = selectedIndices.has(index);
            return (
              <div
                key={index}
                onClick={() => toggleSelect(index)}
                className={`group relative rounded-2xl overflow-hidden bg-white border-2 transition-all cursor-pointer shadow-xs ${
                  isSelected
                    ? 'border-[#D1A743] ring-2 ring-[#D1A743]/20'
                    : 'border-[#EDE7DD] opacity-80 hover:opacity-100 hover:border-[#DDD7CC]'
                }`}
              >
                <div className="aspect-square relative">
                  <img
                    src={url}
                    alt={`Product photo ${index + 1}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      e.target.src = DEFAULT_FALLBACK_IMAGE;
                    }}
                  />

                  {/* Selection Checkbox Pill */}
                  <div className="absolute top-2.5 left-2.5 z-10">
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors shadow-xs ${
                        isSelected
                          ? 'bg-[#D1A743] text-[#14120F]'
                          : 'bg-white/90 border border-[#DDD7CC] text-transparent hover:border-[#D1A743]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  </div>

                  {/* Single Image Quick Actions */}
                  <div className="absolute bottom-2 right-2 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewImage(url);
                      }}
                      className="w-7 h-7 rounded-lg bg-white/95 text-[#14120F] hover:text-[#D1A743] shadow-sm flex items-center justify-center backdrop-blur-xs"
                      title="Preview full size"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleDownloadSingle(url, index, e)}
                      className="w-7 h-7 rounded-lg bg-white/95 text-[#14120F] hover:text-[#D1A743] shadow-sm flex items-center justify-center backdrop-blur-xs"
                      title="Download this photo"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="p-2 border-t border-[#EDE7DD] bg-white flex items-center justify-between text-[11px] text-[#6B6560]">
                  <span>Photo #{index + 1}</span>
                  {index === 0 && (
                    <span className="font-bold text-[#D1A743] text-[10px]">
                      MAIN
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-6 border-t border-[#EDE7DD] bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="w-full sm:w-auto text-center sm:text-left">
            {downloadProgress && (
              <p className="text-xs font-semibold text-[#D1A743] flex items-center gap-2">
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
                Downloading ({downloadProgress.current} / {downloadProgress.total})...
              </p>
            )}
            {!downloadProgress && (
              <p className="text-xs text-[#6B6560]">
                Photos will be saved directly into your device's Downloads folder.
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={handleShareSelectedWhatsApp}
              disabled={isNoneSelected || isSharingWhatsApp || isDownloading}
              className="text-emerald-700 border-emerald-200 hover:bg-emerald-50 text-xs font-semibold"
            >
              <MessageCircle className="w-4 h-4 mr-1 text-emerald-600" />
              <span>Share to WhatsApp ({selectedIndices.size})</span>
            </Button>

            <Button
              size="sm"
              onClick={handleDownloadSelected}
              disabled={isNoneSelected || isDownloading}
              className="bg-[#14120F] text-[#FAF7F2] hover:bg-[#2A2620] text-xs font-semibold"
            >
              <Download className="w-4 h-4 mr-1 text-[#D1A743]" />
              <span>Download Selected ({selectedIndices.size})</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Lightbox Preview */}
      {previewImage && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <img
              src={previewImage}
              alt="Full preview"
              className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl"
            />
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-black flex items-center justify-center shadow-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
};
