import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { StatusBadge } from '../components/common/StatusBadge';
import { StatCard } from '../components/common/StatCard';
import { EmptyState } from '../components/common/EmptyState';
import { formatCurrency, formatDate } from '../utils/formatters';
import { downloadOrderPDF, downloadOrderCSV } from '../utils/exportUtils';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Card } from '../components/ui/card';
import { ordersService } from '../services/ordersService';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '../components/ui/table';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  Truck,
  Search,
  Eye,
  FileText,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  MoreHorizontal,
  Download,
  Copy,
  ChevronDown,
  RefreshCw,
  Loader2
} from 'lucide-react';

export const OrdersPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const newlyCreatedOrderId = location.state?.newlyCreatedOrderId;
  const {
    setSelectedOrderForDetail,
    addToast
  } = useStore();

  const [apiOrders, setApiOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [apiTotal, setApiTotal] = useState(0);
  const [apiTotalPages, setApiTotalPages] = useState(1);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 7;

  const fetchOrders = useCallback(async (page, silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    try {
      const result = await ordersService.getOrders({ page, limit: pageSize });
      setApiOrders(result.orders);
      setApiTotal(result.total);
      setApiTotalPages(result.totalPages);
      useStore.getState().setOrders?.(result.orders);
      useStore.getState().setTotalOrdersCount?.(result.total);
    } catch (err) {
      console.error('Failed to load orders:', err);
      addToast({ type: 'error', title: 'Failed to Load Orders', message: 'Could not fetch orders from server.' });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [pageSize, addToast]);

  useEffect(() => {
    fetchOrders(currentPage);
  }, [currentPage, fetchOrders]);

  const totalOrdersCount = apiTotal;
  const pendingCount = apiOrders.filter((o) => o.status === 'pending').length;
  const approvedCount = apiOrders.filter((o) => o.status === 'approved').length;
  const shippedOrDeliveredCount = apiOrders.filter(
    (o) => o.status === 'shipped' || o.status === 'delivered'
  ).length;

  const filteredOrders = useMemo(() => {
    let result = [...apiOrders];

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter(
        (o) =>
          o.orderNumber?.toLowerCase().includes(q) ||
          o.customer?.name?.toLowerCase().includes(q) ||
          o.customer?.email?.toLowerCase().includes(q) ||
          o.item?.productName?.toLowerCase().includes(q) ||
          o.item?.sku?.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter((o) => o.status === statusFilter);
    }

    if (dateRange !== 'all') {
      const now = new Date().getTime();
      const oneDay = 24 * 60 * 60 * 1000;
      if (dateRange === 'today') {
        result = result.filter((o) => now - new Date(o.createdAt).getTime() <= oneDay);
      } else if (dateRange === '7days') {
        result = result.filter((o) => now - new Date(o.createdAt).getTime() <= 7 * oneDay);
      } else if (dateRange === '30days') {
        result = result.filter((o) => now - new Date(o.createdAt).getTime() <= 30 * oneDay);
      }
    }

    return result;
  }, [apiOrders, search, statusFilter, dateRange]);

  const isFiltered = search.trim() || statusFilter !== 'all' || dateRange !== 'all';
  const paginatedOrders = isFiltered ? filteredOrders : apiOrders;
  const totalPages = isFiltered ? Math.ceil(filteredOrders.length / pageSize) || 1 : apiTotalPages;

  const handleQuickDownloadPDF = (e, order) => {
    e.stopPropagation();
    try {
      downloadOrderPDF(order);
      addToast({
        type: 'success',
        title: 'PDF Export Ready',
        message: `Saved ${order.orderNumber}_Details.pdf`
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Download Failed',
        message: 'Could not export PDF.'
      });
    }
  };

  const handleQuickDownloadCSV = (order) => {
    try {
      downloadOrderCSV(order);
      addToast({
        type: 'success',
        title: 'CSV Export Ready',
        message: `Saved ${order.orderNumber}_export.csv`
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Download Failed',
        message: 'Could not export CSV.'
      });
    }
  };

  const handleCopyId = (orderNumber) => {
    navigator.clipboard.writeText(orderNumber);
    addToast({
      type: 'info',
      title: 'Order Number Copied',
      message: `${orderNumber} copied to clipboard.`
    });
  };

  const statusChips = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending Approval' },
    { key: 'approved', label: 'Approved' },
    { key: 'shipped', label: 'Shipped' },
    { key: 'delivered', label: 'Delivered' },
    { key: 'rejected', label: 'Rejected' }
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-serif font-bold tracking-tight text-[#14120F]">
              All Orders
            </h2>
            <Badge variant="secondary" className="font-semibold text-[#D1A743] bg-amber-50 border-amber-200">
              {totalOrdersCount} Total
            </Badge>
          </div>
          <p className="text-sm text-stone-500 mt-1">
            Real-time fulfillment tracking, verification states, and on-demand dispatch.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchOrders(currentPage, true)}
            disabled={isRefreshing}
            className="rounded-xl shadow-xs gap-1.5 text-xs font-semibold text-stone-700 border-[#EDE7DD]"
            title="Refresh orders"
          >
            {isRefreshing
              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
              : <RefreshCw className="w-3.5 h-3.5" />}
          </Button>

          <Button
            variant="outline"
            onClick={() => navigate('/dropshipper/orders/serviceability')}
            className="rounded-xl shadow-xs gap-1.5 text-xs font-semibold text-stone-700 border-[#EDE7DD] hover:text-[#D1A743]"
          >
            <Truck className="w-3.5 h-3.5 text-[#D1A743]" />
            <span>Check Serviceability</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="rounded-xl shadow-xs gap-1.5 text-xs font-semibold text-stone-700 border-[#EDE7DD]">
                <Download className="w-3.5 h-3.5 text-[#D1A743]" />
                <span>Export</span>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-white border-[#EDE7DD]">
              <DropdownMenuLabel>Data Exports</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-[#EDE7DD]" />
              <DropdownMenuItem
                onClick={() => {
                  if (filteredOrders.length > 0) {
                    handleQuickDownloadCSV(filteredOrders[0]);
                  }
                }}
              >
                <FileText className="w-4 h-4 text-[#D1A743] mr-2" />
                <span>Export CSV Data</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={(e) => {
                  if (filteredOrders.length > 0) {
                    handleQuickDownloadPDF(e, filteredOrders[0]);
                  }
                }}
              >
                <Download className="w-4 h-4 text-[#D1A743] mr-2" />
                <span>Download Sample PDF</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            onClick={() => navigate('/dropshipper/orders/create')}
            className="rounded-xl bg-[#14120F] hover:bg-[#2b2723] text-white shadow-sm"
          >
            <PlusCircle className="w-4 h-4 mr-1.5" />
            <span>Create Order</span>
          </Button>
        </div>
      </div>

      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Orders"
          value={totalOrdersCount}
          subtext="All customer bookings"
          icon={<ShoppingBag className="w-5 h-5" />}
          accent="gold"
          isActive={statusFilter === 'all'}
          onClick={() => {
            setStatusFilter('all');
            setCurrentPage(1);
          }}
        />

        <StatCard
          label="Pending Approval"
          value={pendingCount}
          subtext="Waiting for admin hold"
          icon={<Clock className="w-5 h-5" />}
          accent="amber"
          isActive={statusFilter === 'pending'}
          onClick={() => {
            setStatusFilter('pending');
            setCurrentPage(1);
          }}
        />

        <StatCard
          label="Approved"
          value={approvedCount}
          subtext="Dispatched to warehouse"
          icon={<CheckCircle2 className="w-5 h-5" />}
          accent="emerald"
          isActive={statusFilter === 'approved'}
          onClick={() => {
            setStatusFilter('approved');
            setCurrentPage(1);
          }}
        />

        <StatCard
          label="Shipped / Delivered"
          value={shippedOrDeliveredCount}
          subtext="In transit or finished"
          icon={<Truck className="w-5 h-5" />}
          accent="blue"
          isActive={statusFilter === 'shipped' || statusFilter === 'delivered'}
          onClick={() => {
            setStatusFilter('shipped');
            setCurrentPage(1);
          }}
        />
      </div>

      {/* Filters */}
      <Card className="p-4 shadow-sm border-[#EDE7DD] bg-white space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              placeholder="Search by order #, customer, email or product SKU..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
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

          <div className="w-full sm:w-44">
            <Select
              value={statusFilter}
              onValueChange={(val) => {
                setStatusFilter(val);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-full bg-[#FAF7F2] border-[#EDE7DD]">
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent className="bg-white border-[#EDE7DD]">
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending Approval</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="w-full sm:w-40">
            <Select
              value={dateRange}
              onValueChange={(val) => {
                setDateRange(val);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-full bg-[#FAF7F2] border-[#EDE7DD]">
                <SelectValue placeholder="Date Range" />
              </SelectTrigger>
              <SelectContent className="bg-white border-[#EDE7DD]">
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Last 24 Hours</SelectItem>
                <SelectItem value="7days">Last 7 Days</SelectItem>
                <SelectItem value="30days">Last 30 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Status Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 no-scrollbar">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider mr-1 shrink-0">
            Status:
          </span>
          {statusChips.map((chip) => (
            <button
              key={chip.key}
              onClick={() => {
                setStatusFilter(chip.key);
                setCurrentPage(1);
              }}
              className={`text-xs px-3 py-1 rounded-lg shrink-0 transition-colors ${
                statusFilter === chip.key
                  ? 'bg-[#14120F] text-[#D1A743] font-semibold shadow-xs'
                  : 'bg-[#FAF7F2] text-stone-600 hover:bg-stone-200 border border-[#EDE7DD]'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Orders Table */}
      <Card className="shadow-sm border-[#EDE7DD] bg-white overflow-hidden">
        {isLoading ? (
          <div className="divide-y divide-[#EDE7DD]">
            {Array.from({ length: pageSize }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-4 animate-pulse">
                <div className="w-24 h-4 bg-stone-200 rounded" />
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-10 h-10 bg-stone-200 rounded-xl shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="w-48 h-3.5 bg-stone-200 rounded" />
                    <div className="w-24 h-3 bg-stone-100 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : paginatedOrders.length === 0 ? (
          <EmptyState
            title="No Orders Found"
            description="We couldn't find any orders matching your search or filters."
            actionLabel="Create New Order"
            onAction={() => navigate('/dropshipper/orders/create')}
          />
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow className="border-b border-[#EDE7DD] bg-[#FAF7F2]">
                  <TableHead className="py-3.5 px-4 sm:px-6">Order ID</TableHead>
                  <TableHead className="py-3.5 px-4">Product Details</TableHead>
                  <TableHead className="py-3.5 px-4 hidden md:table-cell">Customer</TableHead>
                  <TableHead className="py-3.5 px-4 hidden sm:table-cell">Date</TableHead>
                  <TableHead className="py-3.5 px-4">Amount</TableHead>
                  <TableHead className="py-3.5 px-4">Status</TableHead>
                  <TableHead className="py-3.5 px-4 sm:px-6 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedOrders.map((order) => {
                  const isNewlyCreated = Boolean(
                    newlyCreatedOrderId &&
                      (order.orderNumber === newlyCreatedOrderId || order.id === newlyCreatedOrderId)
                  );

                  return (
                    <TableRow
                      key={order.id}
                      onClick={() => setSelectedOrderForDetail(order)}
                      className={`cursor-pointer group transition-colors border-b border-[#EDE7DD] hover:bg-[#FAF7F2] ${
                        isNewlyCreated
                          ? 'bg-amber-50/80 hover:bg-amber-100/70 border-l-4 border-l-[#D1A743]'
                          : ''
                      }`}
                    >
                      <TableCell className="font-mono font-bold text-[#D1A743] whitespace-nowrap px-4 sm:px-6">
                        <div className="flex items-center gap-2">
                          <span>{order.orderNumber}</span>
                          {isNewlyCreated && (
                            <Badge className="bg-[#D1A743] text-white text-[9px] font-bold uppercase tracking-wider py-0 px-1.5">
                              Just Placed
                            </Badge>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="px-4">
                        {(() => {
                          const items = order.items && order.items.length > 0 ? order.items : [order.item];
                          const hasMultiple = items.length > 1;
                          const totalQty = items.reduce((acc, it) => acc + (it?.quantity || 1), 0);

                          return (
                            <div className="flex items-center gap-3 min-w-[200px]">
                              <div className="relative shrink-0">
                                <img
                                  src={order.item?.image || (order.items?.[0]?.product?.thumbnail)}
                                  alt=""
                                  className="w-10 h-10 rounded-xl object-cover border border-[#EDE7DD]"
                                />
                                {hasMultiple && (
                                  <span className="absolute -top-1.5 -right-1.5 bg-[#14120F] text-[#D1A743] font-bold text-[9px] px-1.5 py-0.5 rounded-full shadow-sm">
                                    +{items.length - 1}
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-stone-900 truncate max-w-[220px]">
                                  {order.item?.productName || order.items?.[0]?.product?.name || 'Dropship Item'}
                                  {hasMultiple && (
                                    <span className="ml-1.5 text-xs font-normal text-[#D1A743]">
                                      (+{items.length - 1} more)
                                    </span>
                                  )}
                                </p>
                                <span className="text-[11px] text-stone-400 font-mono">
                                  {hasMultiple ? `${totalQty} units` : `Qty: ${order.item?.quantity || 1}`}
                                </span>
                              </div>
                            </div>
                          );
                        })()}
                      </TableCell>

                      <TableCell className="px-4 hidden md:table-cell">
                        <div>
                          <p className="font-medium text-stone-800">
                            {order.customer?.name}
                          </p>
                          <p className="text-[11px] text-stone-400 truncate max-w-[150px]">
                            {order.customer?.email || order.customer?.phone || '—'}
                          </p>
                        </div>
                      </TableCell>

                      <TableCell className="px-4 hidden sm:table-cell text-stone-500 whitespace-nowrap">
                        {formatDate(order.createdAt)}
                      </TableCell>

                      <TableCell className="px-4 font-bold text-[#14120F] whitespace-nowrap">
                        {formatCurrency(
                          order.totalAmount ??
                          (order.items && order.items.length > 0
                            ? order.items.reduce((acc, it) => acc + (it.total || 0), 0) + (order.shippingCharges || 0)
                            : (order.item?.total || 0) + (order.shippingCharges || 0))
                        )}
                      </TableCell>

                      <TableCell className="px-4 whitespace-nowrap">
                        <StatusBadge status={order.status} size="sm" />
                      </TableCell>

                      <TableCell className="px-4 sm:px-6 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedOrderForDetail(order)}
                            className="h-8 w-8 text-stone-400 hover:text-[#D1A743]"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-stone-400 hover:text-stone-800"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44 bg-white border-[#EDE7DD]">
                              <DropdownMenuItem onClick={() => setSelectedOrderForDetail(order)}>
                                <Eye className="w-4 h-4 text-[#D1A743]" />
                                <span>View Details</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={(e) => handleQuickDownloadPDF(e, order)}>
                                <FileText className="w-4 h-4 text-[#D1A743]" />
                                <span>Download PDF</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleQuickDownloadCSV(order)}>
                                <Download className="w-4 h-4 text-[#D1A743]" />
                                <span>Export CSV</span>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator className="bg-[#EDE7DD]" />
                              <DropdownMenuItem onClick={() => handleCopyId(order.orderNumber)}>
                                <Copy className="w-4 h-4 text-stone-500" />
                                <span>Copy Order ID</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {/* Pagination Footer */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-t border-[#EDE7DD] bg-[#FAF7F2] text-xs text-stone-500">
              <div>
                Showing{' '}
                <span className="font-semibold text-stone-700">
                  {isFiltered
                    ? Math.min((currentPage - 1) * pageSize + 1, filteredOrders.length)
                    : Math.min((currentPage - 1) * pageSize + 1, apiTotal)}
                </span>{' '}
                to{' '}
                <span className="font-semibold text-stone-700">
                  {isFiltered
                    ? Math.min(currentPage * pageSize, filteredOrders.length)
                    : Math.min(currentPage * pageSize, apiTotal)}
                </span>{' '}
                of{' '}
                <span className="font-semibold text-stone-700">
                  {isFiltered ? filteredOrders.length : apiTotal}
                </span>{' '}
                orders
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => { setCurrentPage((p) => Math.max(1, p - 1)); }}
                  disabled={currentPage === 1 || isLoading}
                  className="h-8 w-8 p-0 border-[#EDE7DD]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-xs font-semibold px-2">
                  {currentPage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="h-8 w-8 p-0 border-[#EDE7DD]"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};

export default OrdersPage;
