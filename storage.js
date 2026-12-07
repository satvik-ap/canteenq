/**
 * CanteenQ LocalStorage Data Layer (Prototype Only)
 * Organizes users, active session, cart, and orders in separate keys.
 * Replace these helpers with fetch() calls when connecting a real backend.
 */
const CanteenStorage = (() => {
  const KEYS = {
    USERS: 'canteenq_users_v1',
    SESSION: 'canteenq_session_v1',
    CART: 'canteenq_cart_v1',
    ORDERS: 'canteenq_orders_v1',
  };

  const ORDER_STAGES = [
    'Order Placed',
    'Payment Confirmed',
    'Preparing',
    'Ready for Pickup',
    'Collected',
  ];

  // Clearly labelled demo accounts for prototype evaluation only
  const DEFAULT_USERS = [
    {
      id: 'stu-demo-1',
      name: 'Satvik Pujari',
      email: 'satvik.pujari@itm.edu',
      rollNumber: 'ITM-2026-042',
      password: 'password123',
      role: 'student',
      isDemo: true,
    },
    {
      id: 'staff-demo-1',
      name: 'Canteen Kitchen Desk',
      email: 'kitchen@itm.edu',
      rollNumber: 'STAFF-01',
      password: 'kitchen123',
      role: 'staff',
      isDemo: true,
    },
  ];

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }

  function getUsers() {
    const stored = readJSON(KEYS.USERS, null);
    if (!Array.isArray(stored) || !stored.length) {
      writeJSON(KEYS.USERS, DEFAULT_USERS);
      return [...DEFAULT_USERS];
    }
    return stored;
  }

  function saveUsers(users) {
    writeJSON(KEYS.USERS, users);
  }

  function getSession() {
    return readJSON(KEYS.SESSION, null);
  }

  function saveSession(user) {
    if (!user) {
      try {
        localStorage.removeItem(KEYS.SESSION);
      } catch {
        // Ignore
      }
      return;
    }
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      rollNumber: user.rollNumber,
      role: user.role,
    };
    writeJSON(KEYS.SESSION, safeUser);
  }

  function getCart() {
    const cart = readJSON(KEYS.CART, {});
    return cart && typeof cart === 'object' ? cart : {};
  }

  function saveCart(cart) {
    writeJSON(KEYS.CART, cart);
  }

  function getOrders() {
    const orders = readJSON(KEYS.ORDERS, []);
    return Array.isArray(orders) ? orders : [];
  }

  function saveOrders(orders) {
    writeJSON(KEYS.ORDERS, orders);
  }

  function createOrder(orderData) {
    const orders = getOrders();
    const num = String(Math.floor(1000 + Math.random() * 9000));
    const orderNumber = `CQ-2026-${num}`;
    const now = new Date().toISOString();
    const newOrder = {
      id: `ord-${Date.now()}-${num}`,
      orderNumber,
      studentId: orderData.studentId,
      studentName: orderData.studentName,
      studentEmail: orderData.studentEmail,
      rollNumber: orderData.rollNumber,
      items: orderData.items,
      total: orderData.total,
      pickupSlot: orderData.pickupSlot,
      paymentMethod: orderData.paymentMethod,
      paymentStatus: 'Demo Paid',
      status: 'Payment Confirmed',
      createdAt: now,
      updatedAt: now,
    };
    orders.unshift(newOrder);
    saveOrders(orders);
    return newOrder;
  }

  function updateOrderStatus(orderId, newStatus) {
    if (!ORDER_STAGES.includes(newStatus)) return null;
    const orders = getOrders();
    const target = orders.find(o => o.id === orderId);
    if (!target) return null;
    target.status = newStatus;
    target.updatedAt = new Date().toISOString();
    saveOrders(orders);
    return target;
  }

  return {
    KEYS,
    ORDER_STAGES,
    getUsers,
    saveUsers,
    getSession,
    saveSession,
    getCart,
    saveCart,
    getOrders,
    saveOrders,
    createOrder,
    updateOrderStatus,
  };
})();
