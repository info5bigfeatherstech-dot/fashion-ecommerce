import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import {
  Search,
  Bell,
  CheckCheck,
  Package,
  ShoppingBag,
  ChevronDown,
  Shield,
  LogOut,
  Sparkles,
  Truck
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { ServiceabilityCheckerModal } from '../shipping/ServiceabilityCheckerModal';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator
} from '../ui/dropdown-menu';
import { dropshipperAuthService } from '../../services/dropshipperAuthService';
import { getDropshipperUser } from '../../lib/api';

export const TopBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    notifications,
    markNotificationAsRead,
    markAllNotificationsRead,
    products,
    orders,
    totalOrdersCount,
    setSelectedOrderForDetail
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showServiceabilityModal, setShowServiceabilityModal] = useState(false);
  const [userProfile, setUserProfile] = useState(() => getDropshipperUser());

  useEffect(() => {
    dropshipperAuthService
      .me()
      .then((data) => {
        if (data?.dropshipper || data?.user) {
          setUserProfile(data.dropshipper || data.user);
        }
      })
      .catch(() => {});
  }, []);

  const searchRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isProducts = location.pathname.startsWith('/dropshipper/products');
  const isServiceability = location.pathname === '/dropshipper/orders/serviceability';
  const isCreateOrder = location.pathname === '/dropshipper/orders/create';

  const pageTitle = isProducts
    ? 'Product Catalog'
    : isServiceability
      ? 'Route Serviceability & Rates'
      : isCreateOrder
        ? 'Create New Order'
        : 'Orders & Fulfillment';

  const pageSubtitle = isProducts
    ? 'Browse verified supplier inventory with locked wholesale dropship prices'
    : isServiceability
      ? 'Verify carrier delivery availability, calculate exact freight costs & compare rates'
      : isCreateOrder
        ? 'Dispatch supplier verified inventory directly to your end customer'
        : 'Track customer orders, review approval status, and submit new shipments';

  const unreadCount = notifications.filter((n) => !n.read).length;

  const q = searchQuery.toLowerCase().trim();
  const matchedProducts = q
    ? products
        .filter((p) => {
          const catName = typeof p.category === 'object' && p.category !== null ? p.category?.name || '' : (p.category || '');
          return (
            (p.name || '').toLowerCase().includes(q) ||
            (p.sku || '').toLowerCase().includes(q) ||
            catName.toLowerCase().includes(q)
          );
        })
        .slice(0, 3)
    : [];

  const matchedOrders = q
    ? orders
        .filter((o) =>
          o.orderNumber?.toLowerCase().includes(q) ||
          o.customer?.name?.toLowerCase().includes(q) ||
          o.item?.productName?.toLowerCase().includes(q)
        )
        .slice(0, 3)
    : [];

  const hasSearchResults = matchedProducts.length > 0 || matchedOrders.length > 0;

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-[#EDE7DD] bg-white/90 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between gap-4">
      {/* Page Title */}
      <div className="min-w-0">
        <h1 className="text-base sm:text-lg font-serif font-bold text-[#14120F] truncate">
          {pageTitle}
        </h1>
        <p className="text-xs text-stone-500 hidden lg:block truncate max-w-lg">
          {pageSubtitle}
        </p>
      </div>

      {/* Center/Right Actions */}
      <div className="flex items-center gap-3">
        {/* Global Search Bar */}
        <div ref={searchRef} className="relative hidden sm:block w-48 md:w-72 lg:w-80">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search products or orders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-[#FAF7F2] border border-[#EDE7DD] focus:border-[#D1A743] focus:bg-white text-[#14120F] placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-[#D1A743] transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Search Popover */}
          {searchFocused && searchQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-[#EDE7DD] rounded-xl shadow-lg p-3 z-50 text-xs">
              {!hasSearchResults ? (
                <p className="text-center py-4 text-stone-400">
                  No matching products or orders found
                </p>
              ) : (
                <div className="space-y-3">
                  {matchedProducts.length > 0 && (
                    <div>
                      <p className="font-semibold text-stone-400 uppercase text-[10px] tracking-wider mb-1.5 px-2">
                        Products ({matchedProducts.length})
                      </p>
                      <div className="space-y-1">
                        {matchedProducts.map((p) => (
                          <div
                            key={p.id}
                            onClick={() => {
                              navigate(`/dropshipper/products/${p.id}`);
                              setSearchFocused(false);
                            }}
                            className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-[#FAF7F2] cursor-pointer transition-colors"
                          >
                            <img
                              src={p.thumbnail}
                              alt=""
                              className="w-7 h-7 rounded-lg object-cover border border-[#EDE7DD]"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-stone-800 truncate">
                                {p.name}
                              </p>
                              <span className="text-[10px] text-[#D1A743] font-semibold">
                                {formatCurrency(p.dropshipPrice)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {matchedOrders.length > 0 && (
                    <div className="pt-2 border-t border-[#EDE7DD]">
                      <p className="font-semibold text-stone-400 uppercase text-[10px] tracking-wider mb-1.5 px-2">
                        Orders ({matchedOrders.length})
                      </p>
                      <div className="space-y-1">
                        {matchedOrders.map((o) => (
                          <div
                            key={o.id}
                            onClick={() => {
                              setSelectedOrderForDetail(o);
                              setSearchFocused(false);
                            }}
                            className="flex items-center justify-between p-2 rounded-lg hover:bg-[#FAF7F2] cursor-pointer transition-colors"
                          >
                            <div>
                              <p className="font-mono font-semibold text-[#14120F]">
                                {o.orderNumber}
                              </p>
                              <p className="text-stone-500 text-[11px]">
                                {o.customer?.name}
                              </p>
                            </div>
                            <span className="text-stone-400 text-[10px] uppercase">
                              {o.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick Route Serviceability Check Button */}
        <button
          type="button"
          onClick={() => setShowServiceabilityModal(true)}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#EDE7DD] text-xs font-semibold text-stone-700 hover:text-[#D1A743] hover:border-[#D1A743] hover:bg-[#FAF7F2] transition-colors"
          title="Check Delivery Serviceability"
        >
          <Truck className="w-3.5 h-3.5 text-[#D1A743]" />
          <span>Check Delivery</span>
        </button>

        {/* Notifications Bell */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl border border-[#EDE7DD] text-stone-600 hover:bg-[#FAF7F2] transition-colors"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#D1A743] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white border border-[#EDE7DD] rounded-xl shadow-lg p-4 z-50">
              <div className="flex items-center justify-between pb-3 border-b border-[#EDE7DD]">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-serif font-bold text-[#14120F]">
                    Notifications
                  </h4>
                  {unreadCount > 0 && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-[#D1A743] font-semibold">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-xs text-[#D1A743] hover:underline flex items-center gap-1 font-medium"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="mt-3 space-y-2 max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-center py-4 text-xs text-stone-400">
                    No notifications yet
                  </p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationAsRead(n.id)}
                      className={`p-3 rounded-lg transition-colors cursor-pointer text-xs ${
                        !n.read
                          ? 'bg-[#FAF7F2] border border-[#EDE7DD]'
                          : 'hover:bg-stone-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-stone-800">
                          {n.title}
                        </span>
                        <span className="text-[10px] text-stone-400 font-mono">
                          {n.time}
                        </span>
                      </div>
                      <p className="text-stone-500 mt-1 leading-relaxed">
                        {n.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 p-1.5 pl-2 rounded-xl border border-[#EDE7DD] hover:bg-[#FAF7F2] transition-colors focus:outline-none">
              <div className="w-7 h-7 rounded-lg bg-[#14120F] text-[#D1A743] flex items-center justify-center font-bold text-xs uppercase">
                {userProfile?.fullName ? userProfile.fullName.slice(0, 2) : 'DS'}
              </div>
              <div className="hidden sm:block text-left pr-1">
                <p className="text-xs font-semibold text-[#14120F] leading-tight truncate max-w-[120px]">
                  {userProfile?.fullName || 'Dropshipper'}
                </p>
                <p className="text-[10px] text-stone-400 leading-none">Verified Partner</p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-60 p-1.5 border-[#EDE7DD] bg-white shadow-lg">
            <div className="p-2 border-b border-[#EDE7DD] mb-1">
              <p className="font-bold text-[#14120F] text-xs truncate">
                {userProfile?.fullName || 'Active Dropshipper'}
              </p>
              <p className="text-stone-400 text-[11px] truncate">
                {userProfile?.email || userProfile?.phone || 'partner@fabuniqo.com'}
              </p>
              <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold border border-emerald-200">
                <Shield className="w-3 h-3" /> Active Partner
              </div>
            </div>

            <DropdownMenuItem onClick={() => navigate('/dropshipper/products')}>
              <Package className="w-4 h-4 text-[#D1A743]" />
              <span>Sourcing Catalog</span>
            </DropdownMenuItem>

            <DropdownMenuItem onClick={() => navigate('/dropshipper/orders')} className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#D1A743]" />
                <span>All Orders</span>
              </div>
              {(totalOrdersCount > 0 || orders.length > 0) && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#FAF7F2] text-stone-600">
                  {totalOrdersCount > 0 ? totalOrdersCount : orders.length}
                </span>
              )}
            </DropdownMenuItem>

            <DropdownMenuItem onClick={() => navigate('/dropshipper/orders/create')}>
              <Sparkles className="w-4 h-4 text-[#D1A743]" />
              <span>Quick Order Entry</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator className="bg-[#EDE7DD]" />

            <DropdownMenuItem
              onClick={async () => {
                try {
                  await dropshipperAuthService.logout();
                } catch {
                  // ignore
                }
                navigate('/dropshipper/login', { replace: true });
              }}
              className="text-rose-600 hover:text-rose-700 focus:text-rose-700 focus:bg-rose-50 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ServiceabilityCheckerModal
        isOpen={showServiceabilityModal}
        onClose={() => setShowServiceabilityModal(false)}
      />
    </header>
  );
};

export default TopBar;
