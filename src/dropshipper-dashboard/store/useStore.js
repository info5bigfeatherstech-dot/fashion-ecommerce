import { create } from 'zustand';

export const useStore = create((set, get) => {
  return {
    // Sidebar
    sidebarCollapsed: false,
    toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
    setSidebarCollapsed: (val) => set({ sidebarCollapsed: val }),
    mobileMenuOpen: false,
    setMobileMenuOpen: (val) => set({ mobileMenuOpen: val }),

    // Products & Orders Data
    products: [],
    setProducts: (products) => set({ products }),
    orders: [],
    setOrders: (orders) => set({ orders }),
    totalOrdersCount: 0,
    setTotalOrdersCount: (count) => set({ totalOrdersCount: count }),
    fetchOrders: async () => {
      try {
        const { ordersService } = await import('../services/ordersService');
        const res = await ordersService.getOrders({ page: 1, limit: 50 });
        set({
          orders: res.orders,
          totalOrdersCount: res.total
        });
      } catch (err) {
        console.warn('Failed to fetch orders from server API:', err);
      }
    },

    // Navigation / Pre-selection
    activeOrderTab: 'all',
    setActiveOrderTab: (tab) => set({ activeOrderTab: tab }),

    selectedProductForCreate: null,
    setSelectedProductForCreate: (product) => set({ selectedProductForCreate: product }),

    selectedOrderForDetail: null,
    setSelectedOrderForDetail: (order) => set({ selectedOrderForDetail: order }),

    selectedProductForModal: null,
    setSelectedProductForModal: (product) => set({ selectedProductForModal: product }),

    // Notifications
    notifications: [
      {
        id: 'notif-1',
        title: 'New Order Received',
        message: 'Order #ORD-94821 is waiting for admin verification.',
        time: '10m ago',
        read: false,
        type: 'order'
      },
      {
        id: 'notif-2',
        title: 'Supplier Restock Update',
        message: 'AeroPulse ANC inventory increased by +50 units.',
        time: '1h ago',
        read: false,
        type: 'system'
      },
      {
        id: 'notif-3',
        title: 'Order Delivered',
        message: 'Order #ORD-94814 signed & delivered in Jaipur.',
        time: '3h ago',
        read: true,
        type: 'approval'
      }
    ],

    markNotificationAsRead: (id) =>
      set((state) => ({
        notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
      })),

    markAllNotificationsRead: () =>
      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, read: true }))
      })),

    // Toasts
    toasts: [],
    addToast: (toast) => {
      const id = 'toast-' + Math.random().toString(36).substring(2, 9);
      const newToast = { ...toast, id, duration: toast.duration || 4000 };
      set((state) => ({ toasts: [...state.toasts, newToast] }));

      setTimeout(() => {
        get().removeToast(id);
      }, newToast.duration);
    },

    removeToast: (id) =>
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id)
      })),

    // Order Creation
    createOrder: (orderData, _isDraft = false) => {
      const randomDigits = Math.floor(10000 + Math.random() * 90000);
      const orderNumber = `ORD-${randomDigits}`;
      const now = new Date().toISOString();

      const orderItemsList = (orderData.items && orderData.items.length > 0)
        ? orderData.items.map((it) => ({
            productId: it.product?.id || it.productCode,
            productName: it.product?.name || it.productName || 'Product',
            sku: it.product?.sku || it.sku || 'SKU-INVENTORY',
            image: it.product?.thumbnail || it.product?.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
            dropshipPrice: Number(it.product?.dropshipPrice ?? it.unitPrice ?? 0),
            quantity: Number(it.quantity || 1),
            total: +(Number(it.product?.dropshipPrice ?? it.unitPrice ?? 0) * Number(it.quantity || 1)).toFixed(2)
          }))
        : orderData.product
          ? [
              {
                productId: orderData.product.id,
                productName: orderData.product.name,
                sku: orderData.product.sku,
                image: orderData.product.thumbnail,
                dropshipPrice: orderData.product.dropshipPrice,
                quantity: orderData.quantity || 1,
                total: +(orderData.product.dropshipPrice * (orderData.quantity || 1)).toFixed(2)
              }
            ]
          : [];

      const primaryItem = orderItemsList[0] || {
        productId: 'prod-unknown',
        productName: 'Custom Product',
        sku: 'SKU-CUSTOM',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        dropshipPrice: 0,
        quantity: 1,
        total: 0
      };

      const newOrder = {
        id: 'ord-' + Date.now(),
        orderNumber,
        customer: orderData.customer,
        shippingAddress: orderData.shippingAddress,
        item: primaryItem,
        items: orderItemsList,
        shippingCharges: orderData.shippingCharges,
        shippingPaymentMode: orderData.shippingPaymentMode,
        estimatedDeliveryDays: orderData.estimatedDeliveryDays,
        warehousePincode: orderData.warehousePincode,
        shippingProvider: orderData.shippingProvider,
        status: 'pending',
        notes: orderData.notes,
        createdAt: now,
        updatedAt: now,
        timeline: [
          {
            status: 'created',
            label: 'Order Placed by Seller',
            timestamp: now,
            note: 'Order submitted to admin queue'
          },
          {
            status: 'pending',
            label: 'Waiting for Admin Approval',
            timestamp: now,
            note: 'Verification batch queued'
          }
        ]
      };

      set((state) => ({
        orders: [newOrder, ...state.orders]
      }));

      const notifMsg = orderItemsList.length > 1
        ? `Awaiting admin approval for ${orderItemsList.length} products (${orderNumber}).`
        : `Awaiting admin approval for ${primaryItem.productName}.`;

      set((state) => ({
        notifications: [
          {
            id: 'notif-' + Date.now(),
            title: `Order Submitted (${orderNumber})`,
            message: notifMsg,
            time: 'Just now',
            read: false,
            type: 'order'
          },
          ...state.notifications
        ]
      }));

      return newOrder;
    },

    updateOrderStatus: (orderId, status, adminNote) => {
      const now = new Date().toISOString();
      set((state) => ({
        orders: state.orders.map((o) => {
          if (o.id !== orderId) return o;
          const statusLabels = {
            pending: 'Pending Admin Approval',
            approved: 'Approved by Admin',
            shipped: 'Shipped to Customer',
            delivered: 'Delivered',
            rejected: 'Rejected by Admin'
          };
          return {
            ...o,
            status,
            adminNote: adminNote || o.adminNote,
            rejectionReason: status === 'rejected' ? adminNote : o.rejectionReason,
            updatedAt: now,
            timeline: [
              ...(o.timeline || []),
              {
                status,
                label: statusLabels[status] || status,
                timestamp: now,
                note: adminNote
              }
            ]
          };
        }),
        selectedOrderForDetail:
          state.selectedOrderForDetail?.id === orderId
            ? {
                ...state.selectedOrderForDetail,
                status,
                adminNote: adminNote || state.selectedOrderForDetail.adminNote,
                rejectionReason:
                  status === 'rejected' ? adminNote : state.selectedOrderForDetail.rejectionReason,
                updatedAt: now,
                timeline: [
                  ...(state.selectedOrderForDetail.timeline || []),
                  {
                    status,
                    label:
                      status === 'approved'
                        ? 'Approved by Admin'
                        : status === 'rejected'
                          ? 'Rejected by Admin'
                          : status,
                    timestamp: now,
                    note: adminNote
                  }
                ]
              }
            : state.selectedOrderForDetail
      }));
    }
  };
});
