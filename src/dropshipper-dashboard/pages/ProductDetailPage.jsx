import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { productsService } from '../services/productsService';
import { StockBadge } from '../components/common/StatusBadge';
import { ProductCard } from '../components/common/ProductCard';
import { formatCurrency, calculateMargin } from '../utils/formatters';
import {
  downloadProductImage,
  downloadProductPDF,
  downloadProductCSV,
  downloadProductJSON,
  downloadProductText,
  downloadAllProductImages
} from '../utils/exportUtils';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card } from '../components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import {
  ArrowLeft,
  ShoppingBag,
  Plus,
  Minus,
  ShieldCheck,
  Truck,
  Box,
  CheckCircle2,
  Copy,
  Sparkles,
  Star,
  ArrowUpRight,
  Package,
  Layers,
  Check,
  Share2,
  Download,
  FileText,
  Table,
  FileCode,
  Images,
  ChevronDown
} from 'lucide-react';
import { ServiceabilityCheckerModal } from '../components/shipping/ServiceabilityCheckerModal';

export const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    products,
    setSelectedProductForCreate,
    addToast
  } = useStore();

  const storeProduct = useMemo(() => {
    return products.find((p) => p.id === id || p.slug === id) || null;
  }, [products, id]);

  const [fetchedProduct, setFetchedProduct] = useState(null);
  const [loadingProduct, setLoadingProduct] = useState(false);

  useEffect(() => {
    if (!storeProduct && id) {
      let isMounted = true;
      setLoadingProduct(true);
      productsService.getProductBySlug(id).then((p) => {
        if (isMounted) {
          setFetchedProduct(p);
          setLoadingProduct(false);
        }
      }).catch(() => {
        if (isMounted) setLoadingProduct(false);
      });
      return () => { isMounted = false; };
    }
  }, [storeProduct, id]);

  const product = storeProduct || fetchedProduct;

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [calculatorQty, setCalculatorQty] = useState(1);
  const [copiedSku, setCopiedSku] = useState(false);
  const [isDownloadingImage, setIsDownloadingImage] = useState(false);
  const [isDownloadingAllImages, setIsDownloadingAllImages] = useState(false);
  const [showServiceabilityModal, setShowServiceabilityModal] = useState(false);

  if (loadingProduct) {
    return (
      <div className="py-24 text-center max-w-md mx-auto">
        <div className="w-10 h-10 border-2 border-[#D1A743] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <h3 className="text-base font-serif font-semibold text-[#14120F]">Loading catalog item...</h3>
        <p className="text-xs text-stone-500 mt-1">Retrieving supplier verified specs and real-time inventory</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-16 text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-stone-100 flex items-center justify-center mx-auto mb-4 text-stone-400">
          <Package className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-serif font-bold text-[#14120F] mb-2">Product Not Found</h2>
        <p className="text-sm text-stone-500 mb-6">
          The requested catalog product with ID "{id}" could not be located in active inventory.
        </p>
        <Button onClick={() => navigate('/dropshipper/products')} className="rounded-xl bg-[#14120F] text-white">
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          <span>Return to Catalog</span>
        </Button>
      </div>
    );
  }

  const { profit, percentage } = calculateMargin(
    product.dropshipPrice,
    product.suggestedRetailPrice
  );

  const images = product.images && product.images.length > 0 ? product.images : [product.thumbnail];
  const activeImage = images[selectedImageIndex] || product.thumbnail;

  const totalDropshipCost = +(product.dropshipPrice * calculatorQty).toFixed(2);
  const totalSuggestedRevenue = +(product.suggestedRetailPrice * calculatorQty).toFixed(2);
  const totalEstimatedProfit = +(totalSuggestedRevenue - totalDropshipCost).toFixed(2);

  const handleCreateOrderClick = () => {
    setSelectedProductForCreate(product);
    navigate('/dropshipper/orders/create');
  };

  const handleCopySku = () => {
    navigator.clipboard.writeText(product.sku);
    setCopiedSku(true);
    addToast({
      type: 'info',
      title: 'SKU Copied',
      message: `${product.sku} copied to clipboard.`
    });
    setTimeout(() => setCopiedSku(false), 2000);
  };

  const handleShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    addToast({
      type: 'info',
      title: 'Link Copied',
      message: 'Product URL copied to clipboard.'
    });
  };

  const handleDownloadActiveImage = async () => {
    setIsDownloadingImage(true);
    addToast({
      type: 'info',
      title: 'Downloading Image',
      message: `Fetching image ${selectedImageIndex + 1} for ${product.name}...`
    });
    const ok = await downloadProductImage(
      activeImage,
      `${product.sku}_image_${selectedImageIndex + 1}`,
      product.thumbnail
    );
    setIsDownloadingImage(false);
    if (ok) {
      addToast({
        type: 'success',
        title: 'Image Downloaded',
        message: `${product.sku} image ${selectedImageIndex + 1} saved.`
      });
    }
  };

  const handleDownloadSpecificImage = async (e, imgUrl, idx) => {
    e.stopPropagation();
    addToast({
      type: 'info',
      title: 'Downloading Image',
      message: `Fetching image ${idx + 1}...`
    });
    const ok = await downloadProductImage(
      imgUrl,
      `${product.sku}_image_${idx + 1}`,
      product.thumbnail
    );
    if (ok) {
      addToast({
        type: 'success',
        title: 'Image Downloaded',
        message: `Image ${idx + 1} saved.`
      });
    }
  };

  const handleDownloadAllImages = async () => {
    setIsDownloadingAllImages(true);
    addToast({
      type: 'info',
      title: 'Downloading Gallery',
      message: `Downloading ${images.length} images for ${product.sku}...`
    });
    const count = await downloadAllProductImages(product);
    setIsDownloadingAllImages(false);
    addToast({
      type: 'success',
      title: 'Gallery Downloaded',
      message: `Successfully saved ${count} images.`
    });
  };

  const handleDownloadPDF = () => {
    try {
      downloadProductPDF(product);
      addToast({
        type: 'success',
        title: 'PDF Spec Sheet Downloaded',
        message: `${product.sku}_Product_Details.pdf generated.`
      });
    } catch {
      addToast({
        type: 'error',
        title: 'PDF Export Failed',
        message: 'Could not generate product PDF document.'
      });
    }
  };

  const handleDownloadCSV = () => {
    try {
      downloadProductCSV(product);
      addToast({
        type: 'success',
        title: 'CSV File Downloaded',
        message: `${product.sku}_details.csv exported.`
      });
    } catch {
      addToast({
        type: 'error',
        title: 'CSV Export Failed',
        message: 'Could not export CSV.'
      });
    }
  };

  const handleDownloadJSON = () => {
    try {
      downloadProductJSON(product);
      addToast({
        type: 'success',
        title: 'JSON Data Downloaded',
        message: `${product.sku}_data.json saved.`
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Export Failed',
        message: 'Could not export JSON.'
      });
    }
  };

  const handleDownloadText = () => {
    try {
      downloadProductText(product);
      addToast({
        type: 'success',
        title: 'Listing Copy Downloaded',
        message: `${product.sku}_listing.txt saved.`
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Export Failed',
        message: 'Could not export text.'
      });
    }
  };

  const categoryName =
    typeof product.category === 'object' && product.category !== null
      ? product.category?.name || product.category?.slug || 'General'
      : product.category || 'General';

  const relatedProducts = products
    .filter((p) => {
      const pCat = typeof p.category === 'object' && p.category !== null ? p.category?.name : p.category;
      return pCat === categoryName && p.id !== product.id;
    })
    .slice(0, 3);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Header & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#EDE7DD]">
        <div>
          <button
            onClick={() => navigate('/dropshipper/products')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-[#14120F] transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sourcing Catalog</span>
          </button>

          <div className="flex items-center gap-2 text-xs text-stone-400">
            <span>Products</span>
            <span>/</span>
            <span className="text-stone-600 font-medium">{categoryName}</span>
            <span>/</span>
            <span className="font-mono text-stone-500">{product.sku}</span>
          </div>
        </div>

        {/* Top Action Buttons */}
        <div className="flex items-center flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadActiveImage}
            disabled={isDownloadingImage}
            className="rounded-xl text-xs font-medium h-9 border-[#EDE7DD] hover:bg-[#FAF7F2]"
          >
            {isDownloadingImage ? (
              <div className="w-3.5 h-3.5 mr-1.5 border-2 border-stone-400 border-t-stone-800 rounded-full animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5 mr-1.5 text-[#D1A743]" />
            )}
            <span>Download Image</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl text-xs font-semibold h-9 border-[#EDE7DD] text-stone-800"
              >
                <Download className="w-3.5 h-3.5 mr-1.5 text-[#D1A743]" />
                <span>Download Details</span>
                <ChevronDown className="w-3 h-3 ml-1 text-stone-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 bg-white border-[#EDE7DD]">
              <DropdownMenuLabel className="text-[11px] text-stone-400 font-bold uppercase tracking-wider">
                Product Specifications
              </DropdownMenuLabel>
              <DropdownMenuItem onClick={handleDownloadPDF} className="cursor-pointer gap-2 py-2">
                <FileText className="w-4 h-4 text-[#D1A743] shrink-0" />
                <div className="flex flex-col flex-1">
                  <span className="font-semibold text-xs text-stone-800">PDF Spec Sheet</span>
                  <span className="text-[10px] text-stone-400">Complete branded datasheet</span>
                </div>
                <Badge variant="outline" className="text-[10px] text-[#D1A743] border-amber-200 bg-amber-50">
                  PDF
                </Badge>
              </DropdownMenuItem>

              <DropdownMenuItem onClick={handleDownloadCSV} className="cursor-pointer gap-2 py-2">
                <Table className="w-4 h-4 text-emerald-600 shrink-0" />
                <div className="flex flex-col flex-1">
                  <span className="font-semibold text-xs text-stone-800">CSV Spreadsheet</span>
                  <span className="text-[10px] text-stone-400">Store import format</span>
                </div>
                <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-200 bg-emerald-50">
                  CSV
                </Badge>
              </DropdownMenuItem>

              <DropdownMenuItem onClick={handleDownloadText} className="cursor-pointer gap-2 py-2">
                <FileCode className="w-4 h-4 text-amber-600 shrink-0" />
                <div className="flex flex-col flex-1">
                  <span className="font-semibold text-xs text-stone-800">Listing Copy (.txt)</span>
                  <span className="text-[10px] text-stone-400">Title & description</span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuItem onClick={handleDownloadJSON} className="cursor-pointer gap-2 py-2">
                <FileCode className="w-4 h-4 text-stone-600 shrink-0" />
                <div className="flex flex-col flex-1">
                  <span className="font-semibold text-xs text-stone-800">Raw JSON Data</span>
                  <span className="text-[10px] text-stone-400">Complete API structure</span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuSeparator className="bg-[#EDE7DD]" />

              <DropdownMenuItem onClick={handleDownloadAllImages} className="cursor-pointer gap-2 py-2">
                <Images className="w-4 h-4 text-[#D1A743] shrink-0" />
                <div className="flex flex-col flex-1">
                  <span className="font-semibold text-xs text-stone-800">Download All {images.length} Photos</span>
                  <span className="text-[10px] text-stone-400">Batch save photos</span>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="outline"
            size="sm"
            onClick={handleShareLink}
            className="rounded-xl text-xs font-medium h-9 border-[#EDE7DD]"
          >
            <Share2 className="w-3.5 h-3.5 mr-1.5 text-stone-400" />
            <span>Share</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleCopySku}
            className="rounded-xl text-xs font-mono h-9 border-[#EDE7DD]"
          >
            {copiedSku ? (
              <>
                <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 mr-1.5 text-stone-400" />
                <span>{product.sku}</span>
              </>
            )}
          </Button>

          <Button
            size="sm"
            onClick={handleCreateOrderClick}
            disabled={product.stockStatus === 'out_of_stock'}
            className="rounded-xl text-xs font-semibold bg-[#14120F] hover:bg-[#2b2723] text-white shadow-sm h-9"
          >
            <ShoppingBag className="w-3.5 h-3.5 mr-1.5" />
            <span>Create Order</span>
          </Button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-4 sm:p-5 shadow-sm border-[#EDE7DD] bg-white overflow-hidden">
            <div className="relative aspect-[16/11] rounded-2xl overflow-hidden bg-stone-100 border border-[#EDE7DD] group">
              <img
                src={activeImage}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              <div className="absolute top-4 left-4 flex flex-col gap-2">
                <Badge className="bg-white/95 text-stone-900 shadow-sm border-none font-semibold text-xs px-3 py-1">
                  {categoryName}
                </Badge>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/90 text-white text-[11px] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified Supplier Batch</span>
                </div>
              </div>

              <div className="absolute top-4 right-4">
                <StockBadge status={product.stockStatus} count={product.stock} />
              </div>

              <div className="absolute bottom-4 left-4">
                <span className="px-2.5 py-1 rounded-lg bg-stone-900/70 text-white text-[11px] font-medium">
                  Photo {selectedImageIndex + 1} of {images.length}
                </span>
              </div>

              <div className="absolute bottom-4 right-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadActiveImage}
                  disabled={isDownloadingImage}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900/85 hover:bg-stone-900 text-white text-xs font-semibold transition-all"
                >
                  <Download className="w-3.5 h-3.5 text-[#D1A743]" />
                  <span>Download Image</span>
                </button>
              </div>
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-3 mt-4 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <div key={idx} className="relative group/thumb shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all block ${
                        selectedImageIndex === idx
                          ? 'border-[#D1A743] ring-2 ring-[#D1A743]/30 scale-95'
                          : 'border-[#EDE7DD] hover:border-stone-300 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleDownloadSpecificImage(e, img, idx)}
                      className="absolute top-1 right-1 p-1 rounded-md bg-stone-900/80 hover:bg-[#D1A743] text-white opacity-0 group-hover/thumb:opacity-100 transition-opacity"
                    >
                      <Download className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Product Overview & Features */}
          <Card className="p-6 shadow-sm border-[#EDE7DD] bg-white space-y-6">
            <div>
              <h3 className="text-sm font-serif font-bold text-[#14120F] uppercase tracking-wider mb-2.5">
                Product Description
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                {product.description}
              </p>
            </div>

            {product.features && product.features.length > 0 && (
              <div>
                <h3 className="text-sm font-serif font-bold text-[#14120F] uppercase tracking-wider mb-3">
                  Key Specifications & Value Highlights
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {product.features.map((feat, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3 rounded-xl bg-[#FAF7F2] border border-[#EDE7DD] text-xs sm:text-sm text-stone-700 font-medium"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="text-sm font-serif font-bold text-[#14120F] uppercase tracking-wider mb-3">
                Logistics & Carrier Compliance
              </h3>
              <div className="border border-[#EDE7DD] rounded-xl overflow-hidden divide-y divide-[#EDE7DD] text-xs">
                <div className="flex items-center justify-between p-3.5 bg-white">
                  <span className="text-stone-500 flex items-center gap-2 font-medium">
                    <Truck className="w-4 h-4 text-[#D1A743]" /> Dispatch Turnaround
                  </span>
                  <span className="font-semibold text-stone-900">
                    {product.specs?.fulfillmentTime || '24-48 Hours'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3.5 bg-[#FAF7F2]">
                  <span className="text-stone-500 flex items-center gap-2 font-medium">
                    <Box className="w-4 h-4 text-[#D1A743]" /> Fulfillment Origin Hub
                  </span>
                  <span className="font-semibold text-stone-900">
                    {product.specs?.origin || 'India'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3.5 bg-white">
                  <span className="text-stone-500 font-medium">Parcel Dimensions</span>
                  <span className="font-semibold text-stone-900">
                    {product.specs?.dimensions || '15 x 10 x 5 cm'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3.5 bg-[#FAF7F2]">
                  <span className="text-stone-500 font-medium">Gross Weight</span>
                  <span className="font-semibold text-stone-900">
                    {product.specs?.weight || '0.5 kg'}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <Card className="p-6 shadow-sm border-[#EDE7DD] bg-white space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-stone-400">
                  {product.sku}
                </span>
                <div className="flex items-center gap-1 text-xs font-semibold text-amber-500 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{product.rating}</span>
                </div>
              </div>

              <h1 className="text-2xl font-serif font-bold text-[#14120F] tracking-tight leading-snug">
                {product.name}
              </h1>
            </div>

            {/* Wholesale Pricing & Margin Banner */}
            <div className="bg-[#FAF7F2] p-5 rounded-2xl border border-[#EDE7DD] space-y-4">
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#EDE7DD]">
                <div>
                  <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                    Wholesale Dropship
                  </span>
                  <p className="text-3xl font-serif font-bold text-[#D1A743] mt-0.5">
                    {formatCurrency(product.dropshipPrice)}
                  </p>
                  <span className="text-[11px] text-stone-500">Locked Supplier Cost</span>
                </div>

                <div className="text-right">
                  <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                    Suggested MSRP
                  </span>
                  <p className="text-3xl font-serif font-bold text-[#14120F] mt-0.5">
                    {formatCurrency(product.suggestedRetailPrice)}
                  </p>
                  <span className="text-[11px] text-stone-500">Recommended Retail</span>
                </div>
              </div>

              <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-800 uppercase flex items-center gap-1">
                    <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />
                    Estimated Net Margin
                  </span>
                  <p className="text-xl font-bold text-emerald-600 mt-0.5">
                    +{formatCurrency(profit)}
                  </p>
                </div>
                <Badge variant="outline" className="bg-white border-emerald-300 text-emerald-700 font-bold px-3 py-1">
                  {percentage}% Return
                </Badge>
              </div>
            </div>

            {/* Simulator */}
            <div className="space-y-3 pt-2 border-t border-[#EDE7DD]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#14120F] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#D1A743]" />
                  Order Volume Simulator
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#EDE7DD] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-stone-600">Simulate Units:</span>
                  <div className="flex items-center gap-2 bg-white border border-[#EDE7DD] rounded-lg p-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setCalculatorQty(Math.max(1, calculatorQty - 1))}
                      className="h-7 w-7 rounded-lg"
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="w-8 text-center text-xs font-bold text-[#14120F]">
                      {calculatorQty}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setCalculatorQty(Math.min(product.stock || 50, calculatorQty + 1))}
                      className="h-7 w-7 rounded-lg"
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#EDE7DD] text-xs">
                  <div className="flex justify-between text-stone-500">
                    <span>Wholesale Dropship Outlay:</span>
                    <span className="font-semibold text-stone-800">
                      {formatCurrency(totalDropshipCost)}
                    </span>
                  </div>
                  <div className="flex justify-between text-stone-500">
                    <span>Customer Retail Revenue:</span>
                    <span className="font-semibold text-stone-800">
                      {formatCurrency(totalSuggestedRevenue)}
                    </span>
                  </div>
                  <div className="flex justify-between text-emerald-700 font-bold pt-1.5 border-t border-[#EDE7DD]">
                    <span>Your Total Estimated Profit:</span>
                    <span className="text-sm font-extrabold text-emerald-600">
                      +{formatCurrency(totalEstimatedProfit)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <Button
                onClick={handleCreateOrderClick}
                disabled={product.stockStatus === 'out_of_stock'}
                className="w-full py-3.5 h-auto rounded-xl text-sm font-bold bg-[#14120F] hover:bg-[#2b2723] text-white shadow-sm"
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                <span>Create Order with this Product</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => setShowServiceabilityModal(true)}
                className="w-full py-2.5 h-auto rounded-xl text-xs font-semibold border-amber-200 text-[#D1A743] bg-amber-50/50 hover:bg-amber-100/70 transition-colors"
              >
                <Truck className="w-3.5 h-3.5 mr-2 text-[#D1A743]" />
                <span>Check Delivery & Shipping Quotes</span>
              </Button>

              <Button
                variant="outline"
                onClick={() => navigate('/dropshipper/products')}
                className="w-full py-2.5 h-auto rounded-xl text-xs font-semibold border-[#EDE7DD]"
              >
                <Layers className="w-3.5 h-3.5 mr-1.5 text-stone-400" />
                <span>Browse More Sourcing Products</span>
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Route Serviceability Modal */}
      <ServiceabilityCheckerModal
        isOpen={showServiceabilityModal}
        onClose={() => setShowServiceabilityModal(false)}
        defaultWeightKg={
          product.specs?.weight?.toLowerCase().endsWith('kg')
            ? parseFloat(product.specs.weight) || 0.5
            : product.specs?.weight?.toLowerCase().endsWith('g')
            ? (parseFloat(product.specs.weight) || 500) / 1000
            : 0.5
        }
        defaultOrderAmount={product.dropshipPrice}
      />
    </div>
  );
};

export default ProductDetailPage;
