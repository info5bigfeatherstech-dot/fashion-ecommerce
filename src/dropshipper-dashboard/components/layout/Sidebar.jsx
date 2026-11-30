import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../store/useStore';
import {
  Package,
  ShoppingBag,
  PlusCircle,
  ListOrdered,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Truck
} from 'lucide-react';

export const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { sidebarCollapsed, toggleSidebar, orders, totalOrdersCount, fetchOrders } = useStore();

  const isProductsActive = location.pathname.startsWith('/dropshipper/products');
  const isOrdersActive = location.pathname.startsWith('/dropshipper/orders');
  const isCreateOrderActive = location.pathname === '/dropshipper/orders/create';
  const isServiceabilityActive = location.pathname === '/dropshipper/orders/serviceability';
  const isAllOrdersActive = location.pathname === '/dropshipper/orders';

  const [ordersDropdownOpen, setOrdersDropdownOpen] = useState(true);

  useEffect(() => {
    fetchOrders?.();
  }, [fetchOrders, location.pathname]);

  useEffect(() => {
    if (isOrdersActive) {
      setOrdersDropdownOpen(true);
    }
  }, [location.pathname, isOrdersActive]);

  const orderCount = totalOrdersCount > 0 ? totalOrdersCount : orders.length;

  return (
    <aside
      className={`hidden md:flex flex-col h-full min-h-0 shrink-0 bg-white border-r border-[#EDE7DD] transition-all duration-300 z-30 select-none ${
        sidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 shrink-0 flex items-center justify-between px-5 border-b border-[#EDE7DD]">
        <div
          className="flex items-center gap-3 overflow-hidden cursor-pointer"
          onClick={() => navigate('/dropshipper/products')}
        >
          <div className="w-10 h-10 rounded-xl bg-[#14120F] text-[#D1A743] flex items-center justify-center border border-[#EDE7DD] shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <span className="font-serif font-bold text-base tracking-tight text-[#14120F] flex items-center gap-1.5">
                FabUniqo
                <span className="text-[10px] font-sans font-bold uppercase px-1.5 py-0.5 rounded bg-amber-50 text-[#D1A743] border border-amber-200">
                  Dropship
                </span>
              </span>
              <p className="text-[11px] text-stone-400 truncate">Wholesale Sourcing</p>
            </div>
          )}
        </div>

        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-[#FAF7F2] transition-colors"
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 min-h-0 py-5 px-3 space-y-2 overflow-y-auto overscroll-contain">
        {!sidebarCollapsed && (
          <p className="px-3 text-[11px] font-semibold text-stone-400 uppercase tracking-wider mb-2">
            Main Menu
          </p>
        )}

        {/* 1. Products */}
        <NavLink
          to="/dropshipper/products"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all group ${
              isActive || isProductsActive
                ? 'bg-[#FAF7F2] text-[#D1A743] border border-[#EDE7DD]'
                : 'text-stone-600 hover:text-[#14120F] hover:bg-[#FAF7F2]'
            } ${sidebarCollapsed ? 'justify-center px-0' : ''}`
          }
          title={sidebarCollapsed ? 'Products' : undefined}
        >
          <Package className="w-5 h-5 shrink-0 group-hover:scale-105 transition-transform" />
          {!sidebarCollapsed && <span className="flex-1 font-serif">Products</span>}
        </NavLink>

        {/* 2. Orders with Collapsible Sub-tabs */}
        <div className="space-y-1">
          <div
            onClick={() => {
              if (sidebarCollapsed) {
                toggleSidebar();
                setOrdersDropdownOpen(true);
              } else {
                setOrdersDropdownOpen(!ordersDropdownOpen);
              }
            }}
            className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer group select-none ${
              isOrdersActive
                ? 'bg-[#FAF7F2] text-[#D1A743] border border-[#EDE7DD]'
                : 'text-stone-600 hover:text-[#14120F] hover:bg-[#FAF7F2]'
            } ${sidebarCollapsed ? 'justify-center px-0' : ''}`}
            title={sidebarCollapsed ? 'Orders' : undefined}
          >
            <ShoppingBag className="w-5 h-5 shrink-0 group-hover:scale-105 transition-transform" />
            {!sidebarCollapsed && (
              <>
                <span className="flex-1 font-serif font-bold text-[#14120F]">Orders</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 font-normal">
                  {orderCount}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-stone-400 transition-transform duration-200 ${
                    ordersDropdownOpen ? 'rotate-180 text-[#D1A743]' : ''
                  }`}
                />
              </>
            )}
          </div>

          {!sidebarCollapsed && (
            <AnimatePresence initial={false}>
              {ordersDropdownOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className="ml-4 pl-3 border-l-2 border-[#D1A743]/50 space-y-1 pt-1 pb-1">
                    {/* Sub-tab 1: All Orders */}
                    <NavLink
                      to="/dropshipper/orders"
                      end
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                          isActive || isAllOrdersActive
                            ? 'bg-amber-50/90 text-[#14120F] border border-[#D1A743]/45 font-bold shadow-2xs'
                            : 'text-stone-600 hover:text-[#14120F] hover:bg-stone-100/80'
                        }`
                      }
                    >
                      <ListOrdered className={`w-4 h-4 shrink-0 ${isAllOrdersActive ? 'text-[#D1A743]' : ''}`} />
                      <span className="flex-1">All Orders</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold transition-all ${
                          isAllOrdersActive
                            ? 'bg-[#D1A743]/20 text-[#8C6B1F]'
                            : 'bg-stone-100 text-stone-500'
                        }`}
                      >
                        {orderCount}
                      </span>
                    </NavLink>

                    {/* Sub-tab 2: Create Order */}
                    <NavLink
                      to="/dropshipper/orders/create"
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                          isActive || isCreateOrderActive
                            ? 'bg-amber-50/90 text-[#14120F] border border-[#D1A743]/45 font-bold shadow-2xs'
                            : 'text-stone-600 hover:text-[#14120F] hover:bg-stone-100/80'
                        }`
                      }
                    >
                      <PlusCircle className={`w-4 h-4 shrink-0 ${isCreateOrderActive ? 'text-[#D1A743]' : ''}`} />
                      <span className="flex-1">Create Order</span>
                      <span
                        className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase ${
                          isCreateOrderActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        New
                      </span>
                    </NavLink>

                    {/* Sub-tab 3: Check Serviceability */}
                    <NavLink
                      to="/dropshipper/orders/serviceability"
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                          isActive || isServiceabilityActive
                            ? 'bg-amber-50/90 text-[#14120F] border border-[#D1A743]/45 font-bold shadow-2xs'
                            : 'text-stone-600 hover:text-[#14120F] hover:bg-stone-100/80'
                        }`
                      }
                    >
                      <Truck className={`w-4 h-4 shrink-0 ${isServiceabilityActive ? 'text-[#D1A743]' : ''}`} />
                      <span className="flex-1">Serviceability</span>
                      <span
                        className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase ${
                          isServiceabilityActive
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        Check
                      </span>
                    </NavLink>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* Footer Info Box */}
      {!sidebarCollapsed && (
        <div className="p-4 m-3 shrink-0 rounded-2xl bg-[#FAF7F2] border border-[#EDE7DD]">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-xs font-semibold text-stone-700">
              Supplier Network Active
            </span>
          </div>
          <p className="text-[11px] text-stone-500 leading-relaxed">
            All dropship items reflect verified real-time wholesale pricing.
          </p>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
