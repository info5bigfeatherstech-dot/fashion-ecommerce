import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { productsService } from '../services/productsService';
import { ProductCard } from '../components/common/ProductCard';
import { ProductCardSkeleton } from '../components/common/Skeletons';
import { EmptyState } from '../components/common/EmptyState';
import { useStore } from '../store/useStore';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Card } from '../components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Search,
  LayoutGrid,
  List,
  PackageSearch
} from 'lucide-react';

export const ProductsPage = () => {
  const navigate = useNavigate();
  const {
    setSelectedProductForCreate,
    setActiveOrderTab
  } = useStore();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState(['all']);
  const [sortBy, setSortBy] = useState('newest');
  const [stockFilter, setStockFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      setLoading(true);
      try {
        const [cats, prods] = await Promise.all([
          productsService.getCategories(),
          productsService.getProducts({
            search,
            category: selectedCategory,
            sort: sortBy,
            stockStatus: stockFilter
          })
        ]);
        if (isMounted) {
          const prodCats = Array.from(new Set(prods.map(p => typeof p.category === 'object' ? p.category?.name : p.category).filter(Boolean)));
          const merged = Array.from(new Set(['all', ...cats.filter(c => c !== 'all'), ...prodCats]));
          setCategories(merged);
          setProducts(prods);
        }
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadData();
    return () => {
      isMounted = false;
    };
  }, [search, selectedCategory, sortBy, stockFilter]);

  const handleCreateOrder = (product) => {
    setSelectedProductForCreate(product);
    setActiveOrderTab('create');
    navigate('/dropshipper/orders/create');
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setStockFilter('all');
    setSortBy('newest');
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-serif font-bold tracking-tight text-[#14120F]">
              Sourcing Catalog
            </h2>
            <Badge variant="secondary" className="font-semibold text-[#D1A743] bg-amber-50 border-amber-200">
              {products.length} Products
            </Badge>
          </div>
          <p className="text-sm text-stone-500 mt-1">
            Supplier verified items ready for on-demand dispatch with guaranteed wholesale pricing.
          </p>
        </div>

        {/* View mode toggle */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className="flex items-center p-1 bg-white rounded-xl border border-[#EDE7DD]">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setViewMode('grid')}
              className={`h-8 w-8 rounded-lg ${
                viewMode === 'grid'
                  ? 'bg-[#FAF7F2] text-[#D1A743] shadow-xs'
                  : 'text-stone-500 hover:text-[#14120F]'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setViewMode('list')}
              className={`h-8 w-8 rounded-lg ${
                viewMode === 'list'
                  ? 'bg-[#FAF7F2] text-[#D1A743] shadow-xs'
                  : 'text-stone-500 hover:text-[#14120F]'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card className="p-4 shadow-sm border-[#EDE7DD] bg-white space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder="Search product name, SKU or tag..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-8 bg-[#FAF7F2] border-[#EDE7DD] focus:border-[#D1A743]"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-600"
              >
                ✕
              </button>
            )}
          </div>

          <div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full capitalize bg-[#FAF7F2] border-[#EDE7DD]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent className="bg-white border-[#EDE7DD]">
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat} className="capitalize">
                    {cat === 'all' ? 'All Categories' : cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Select value={stockFilter} onValueChange={setStockFilter}>
              <SelectTrigger className="w-full bg-[#FAF7F2] border-[#EDE7DD]">
                <SelectValue placeholder="Availability" />
              </SelectTrigger>
              <SelectContent className="bg-white border-[#EDE7DD]">
                <SelectItem value="all">All Availability</SelectItem>
                <SelectItem value="in_stock">In Stock Only</SelectItem>
                <SelectItem value="low_stock">Low Stock Alerts</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full bg-[#FAF7F2] border-[#EDE7DD]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent className="bg-white border-[#EDE7DD]">
                <SelectItem value="newest">Newest Arrival</SelectItem>
                <SelectItem value="price_asc">Price (Low to High)</SelectItem>
                <SelectItem value="price_desc">Price (High to Low)</SelectItem>
                <SelectItem value="margin_desc">Highest Margin (₹)</SelectItem>
                <SelectItem value="name_asc">Product Title (A-Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Quick Category Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 no-scrollbar">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider mr-1 shrink-0">
            Popular:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs px-3 py-1 rounded-lg shrink-0 transition-colors capitalize ${
                selectedCategory === cat
                  ? 'bg-[#14120F] text-[#D1A743] font-semibold shadow-xs'
                  : 'bg-[#FAF7F2] text-stone-600 hover:bg-stone-200 border border-[#EDE7DD]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </Card>

      {/* Product Grid / List Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={<PackageSearch className="w-8 h-8 text-[#D1A743]" />}
          title="No Products Found"
          description="We couldn't find any products matching your active filters. Try searching with different keywords or clearing filters."
          actionLabel="Clear All Filters"
          onAction={handleResetFilters}
        />
      ) : (
        <motion.div
          initial="hidden"
          animate="show"
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: {
                staggerChildren: 0.05
              }
            }
          }}
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5'
              : 'space-y-3'
          }
        >
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              viewMode={viewMode}
              onViewDetails={(p) => navigate(`/dropshipper/products/${p.id}`)}
              onCreateOrder={handleCreateOrder}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default ProductsPage;
