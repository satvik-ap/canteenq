const foods = [
  {id:1,name:'Paneer Tikka Bowl',desc:'Smoky paneer, herbed rice & mint chutney',price:120,cat:'Meals',veg:true,rating:'4.8',badge:'STUDENT FAVOURITE',img:'paneer-tikka-bowl.png'},
  {id:2,name:'Classic Veg Thali',desc:'Dal, seasonal sabzi, rice & two rotis',price:95,cat:'Meals',veg:true,rating:'4.9',badge:'BEST VALUE',img:'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=85'},
  {id:3,name:'Crispy Chicken Wrap',desc:'Grilled chicken, crunchy slaw & house sauce',price:140,cat:'Meals',veg:false,rating:'4.7',badge:'MADE TO ORDER',img:'crispy-chicken-wrap.png'},
  {id:4,name:'Masala Dosa',desc:'Golden crisp dosa with sambar & coconut chutney',price:85,cat:'Meals',veg:true,rating:'4.8',badge:'CANTEEN CLASSIC',img:'masala-dosa.png'},
  {id:5,name:'Samosa (2 pcs)',desc:'Flaky pastry, spiced potato filling',price:30,cat:'Snacks',veg:true,rating:'4.6',badge:'QUICK BITE',img:'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=85'},
  {id:6,name:'Masala Chai',desc:'Ginger, cardamom & a little comfort',price:20,cat:'Drinks',veg:true,rating:'4.9',badge:'STUDENT FAVOURITE',img:'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=700&q=85'},
  {id:7,name:'Fresh Lime Soda',desc:'Fresh lime, fizz & a pinch of salt',price:35,cat:'Drinks',veg:true,rating:'4.5',badge:'REFRESHING',img:'lime-soda.svg'},
  {id:8,name:'Masala Fries',desc:'Crispy fries with our house spice blend',price:60,cat:'Snacks',veg:true,rating:'4.7',badge:'QUICK BITE',img:'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=700&q=85'}
];
const cart = typeof CanteenStorage !== 'undefined' ? CanteenStorage.getCart() : {};
let category = 'All';
let vegOnly = false;
let search = '';
let toastTimer;
const grid = document.getElementById('menuGrid');
const drawer = document.getElementById('drawer');
const scrim = document.getElementById('scrim');
const dialogBackdrop = document.getElementById('dialogBackdrop');

function render() {
  const list = foods.filter(food =>
    (category === 'All' || food.cat === category) &&
    (!vegOnly || food.veg) &&
    food.name.toLowerCase().includes(search.trim().toLowerCase())
  );
  grid.innerHTML = list.map(food => `
    <article class="food-card">
      <div class="food-image"><img src="${food.img}" alt="${food.name}" loading="lazy"><span class="food-badge">${food.veg ? '<span class="veg-dot"></span>' : ''}${food.badge}</span></div>
      <div class="food-details"><div class="food-title-line"><b class="food-title">${food.name}</b><span class="rating">★ ${food.rating}</span></div>
      <p class="food-desc">${food.desc}</p><div class="food-bottom"><span class="price">₹${food.price}</span>
      <button class="add-button" type="button" aria-label="Add ${food.name} to bag" data-id="${food.id}">${cart[food.id] ? `− ${cart[food.id]} +` : '+ Add'}</button></div></div>
    </article>`).join('') || '<p class="no-results">No items match. Try another search.</p>';
  updateCart();
}

function add(id, delta = 1) {
  const food = foods.find(item => item.id === id);
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  if (typeof CanteenStorage !== 'undefined') CanteenStorage.saveCart(cart);
  render();
  if (delta > 0) showToast(`${food.name} added to your bag`);
}

function updateCart() {
  const quantity = Object.values(cart).reduce((total, amount) => total + amount, 0);
  const total = foods.reduce((sum, food) => sum + (cart[food.id] || 0) * food.price, 0);
  document.getElementById('cartCount').textContent = quantity;
  document.getElementById('drawerQty').textContent = `(${quantity})`;
  document.getElementById('total').textContent = `₹${total}`;
  const items = foods.filter(food => cart[food.id]);
  document.getElementById('drawerItems').innerHTML = items.length ? items.map(food => `
    <div class="drawer-row"><img src="${food.img}" alt=""><div class="drawer-row-info"><b>${food.name}</b><small>₹${food.price} each</small></div>
    <div class="qty-controls"><button type="button" data-qty="-1" data-id="${food.id}" aria-label="Remove one ${food.name}">−</button><span>${cart[food.id]}</span><button type="button" data-qty="1" data-id="${food.id}" aria-label="Add one ${food.name}">+</button></div></div>`).join('') : '<div class="empty-bag">Your bag is waiting for something delicious.</div>';
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

function showDialog(title, message, mark = '✳') {
  document.getElementById('dialogTitle').textContent = title;
  document.getElementById('dialogMessage').textContent = message;
  document.getElementById('dialogMark').textContent = mark;
  dialogBackdrop.hidden = false;
  document.getElementById('dialogOk').focus();
}

function closeDialog() {
  dialogBackdrop.hidden = true;
}

function toggleDrawer(open) {
  drawer.classList.toggle('show', open);
  scrim.classList.toggle('show', open);
  document.getElementById('cartOpen').setAttribute('aria-expanded', String(open));
  if (open) document.getElementById('cartClose').focus();
}

document.getElementById('categories').addEventListener('click', event => {
  const button = event.target.closest('[data-cat]');
  if (!button) return;
  category = button.dataset.cat;
  document.querySelectorAll('.category').forEach(item => {
    const selected = item === button;
    item.classList.toggle('active', selected);
    item.setAttribute('aria-pressed', String(selected));
  });
  render();
});

grid.addEventListener('click', event => {
  const button = event.target.closest('.add-button');
  if (button) add(Number(button.dataset.id));
});
document.getElementById('drawerItems').addEventListener('click', event => {
  const button = event.target.closest('[data-qty]');
  if (button) add(Number(button.dataset.id), Number(button.dataset.qty));
});
document.getElementById('vegToggle').addEventListener('click', event => {
  vegOnly = !vegOnly;
  event.currentTarget.classList.toggle('on', vegOnly);
  event.currentTarget.setAttribute('aria-pressed', String(vegOnly));
  render();
});
document.getElementById('search').addEventListener('input', event => {
  search = event.target.value;
  render();
});
document.getElementById('pickup').addEventListener('change', event => {
  document.getElementById('pickupPreview').textContent = event.target.value.split(' – ')[0];
});
document.getElementById('cartOpen').addEventListener('click', () => toggleDrawer(true));
document.getElementById('cartClose').addEventListener('click', () => toggleDrawer(false));
scrim.addEventListener('click', () => toggleDrawer(false));
document.getElementById('checkout').addEventListener('click', () => {
  if (!Object.keys(cart).length) {
    showDialog('Your bag is empty', 'Add a menu item before previewing checkout.', '＋');
    return;
  }
  openCheckoutFlow();
});
document.getElementById('campusPicker').addEventListener('click', () => {
  showDialog('Your campus', 'ITM Skills University is the only campus available in this CanteenQ prototype.', '⌂');
});
document.getElementById('notifications').addEventListener('click', () => {
  showDialog('You’re all caught up', 'Order updates and pickup notifications will appear here.', '♧');
});
document.getElementById('dialogClose').addEventListener('click', closeDialog);
document.getElementById('dialogOk').addEventListener('click', closeDialog);
dialogBackdrop.addEventListener('click', event => {
  if (event.target === dialogBackdrop) closeDialog();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeDialog();
    closeAuthModal();
    closeCheckoutModal();
    toggleDrawer(false);
  }
});
document.querySelectorAll('.nav-item').forEach(link => link.addEventListener('click', () => {
  const view = link.dataset.view || 'order';
  switchView(view, link);
}));

const docs = [
  {title:'SRS Reference Style',cat:'SRS',folder:'01_SRS',file:'CanteenQ_SRS_Reference_Style.pdf',path:'docs/01_SRS/CanteenQ_SRS_Reference_Style.pdf'},
  {title:'SRS Compliance Check',cat:'SRS',folder:'01_SRS',file:'CanteenQ_SRS_Compliance_Check.pdf',path:'docs/01_SRS/CanteenQ_SRS_Compliance_Check.pdf'},
  {title:'UML Package Final',cat:'UML Package',folder:'02_UML_Package',file:'CanteenQ_UML_Package_Final.pdf',path:'docs/02_UML_Package/CanteenQ_UML_Package_Final.pdf'},
  {title:'UML Cohesion & Coupling Addendum',cat:'UML Package',folder:'02_UML_Package',file:'CanteenQ_UML_Cohesion_Coupling_Addendum.pdf',path:'docs/02_UML_Package/CanteenQ_UML_Cohesion_Coupling_Addendum.pdf'},
  {title:'Project Plan Revised',cat:'Project Plan',folder:'03_Project_Plan',file:'CanteenQ_Project_Plan_Revised.pdf',path:'docs/03_Project_Plan/CanteenQ_Project_Plan_Revised.pdf'},
  {title:'Project Plan Milestones',cat:'Project Plan',folder:'03_Project_Plan',file:'CanteenQ_Project_Plan_Milestones_Corrected.pdf',path:'docs/03_Project_Plan/CanteenQ_Project_Plan_Milestones_Corrected.pdf'},
  {title:'Estimation Workbook',cat:'Estimation',folder:'04_Estimation',file:'CanteenQ_Estimation_Workbook_Corrected.pdf',path:'docs/04_Estimation/CanteenQ_Estimation_Workbook_Corrected.pdf'},
  {title:'Test Plan & Evidence',cat:'Testing',folder:'05_Test_Plan_and_Evidence',file:'CanteenQ_Test_Plan_Evidence_Corrected.pdf',path:'docs/05_Test_Plan_and_Evidence/CanteenQ_Test_Plan_Evidence_Corrected.pdf'},
  {title:'Defect Log Revised',cat:'Testing',folder:'05_Test_Plan_and_Evidence',file:'CanteenQ_Defect_Log_Revised.pdf',path:'docs/05_Test_Plan_and_Evidence/CanteenQ_Defect_Log_Revised.pdf'},
  {title:'Risk Register (RMMM)',cat:'Risk & Closure',folder:'06_Risk_and_Closure',file:'CanteenQ_Risk_Register_RMMM.pdf',path:'docs/06_Risk_and_Closure/CanteenQ_Risk_Register_RMMM.pdf'},
  {title:'Risk Register & Lessons',cat:'Risk & Closure',folder:'06_Risk_and_Closure',file:'CanteenQ_Risk_Register_Lessons_Corrected.pdf',path:'docs/06_Risk_and_Closure/CanteenQ_Risk_Register_Lessons_Corrected.pdf'},
  {title:'Project Closure Note',cat:'Risk & Closure',folder:'06_Risk_and_Closure',file:'CanteenQ_Project_Closure_Note.pdf',path:'docs/06_Risk_and_Closure/CanteenQ_Project_Closure_Note.pdf'}
];

let docCategory = 'All';
let currentView = 'order';
const orderView = document.getElementById('orderView');
const docsView = document.getElementById('docsView');
const docsTabBtn = document.getElementById('docsTabBtn');
const crumbPage = document.getElementById('crumbPage');

function renderDocs() {
  const list = docs.filter(doc => docCategory === 'All' || doc.cat === docCategory);
  document.getElementById('docsGrid').innerHTML = list.map(doc => `
    <a class="doc-card" href="${doc.path}" target="_blank" rel="noopener noreferrer">
      <div class="doc-top"><span class="doc-pill">${doc.cat}</span><span class="doc-ext">PDF</span></div>
      <b class="doc-title">${doc.title}</b>
      <small class="doc-file">${doc.file}</small>
      <div class="doc-foot"><span>${doc.folder}</span><span class="doc-open">Open PDF ↗</span></div>
    </a>`).join('');
}

const kitchenView = document.getElementById('kitchenView');
const authBackdrop = document.getElementById('authBackdrop');
const checkoutBackdrop = document.getElementById('checkoutBackdrop');
let kitchenFilter = 'All';
let pendingCheckoutAfterLogin = false;

function switchView(view, activeLink = null) {
  const user = typeof CanteenAuth !== 'undefined' ? CanteenAuth.getCurrentUser() : null;
  if (view === 'kitchen' && (!user || user.role !== 'staff')) {
    openAuthModal('staff', 'Please sign in with a Kitchen Staff account.');
    return;
  }
  currentView = view;
  const isDocs = view === 'docs';
  const isKitchen = view === 'kitchen';
  orderView.hidden = isDocs || isKitchen;
  docsView.hidden = !isDocs;
  if (kitchenView) kitchenView.hidden = !isKitchen;
  crumbPage.textContent = isDocs ? 'Project docs' : isKitchen ? 'Kitchen dashboard' : 'Order food';
  docsTabBtn.classList.toggle('active', isDocs);
  document.querySelectorAll('.nav-item').forEach(item => {
    const match = activeLink
      ? item === activeLink
      : isDocs
        ? item.dataset.view === 'docs'
        : isKitchen
          ? item.dataset.view === 'kitchen'
          : item.getAttribute('href') === '#menu';
    item.classList.toggle('active', match);
  });
}

function renderTracker(currentStatus) {
  const stages = CanteenStorage.ORDER_STAGES;
  const idx = Math.max(0, stages.indexOf(currentStatus));
  return `<div class="status-tracker">${stages.map((stage, i) => {
    const cls = i < idx ? 'track-step done' : i === idx ? 'track-step current' : 'track-step';
    return `<div class="${cls}">${stage}</div>`;
  }).join('')}</div>`;
}

function renderStudentOrders() {
  const listEl = document.getElementById('ordersList');
  const navCountEl = document.getElementById('navCount');
  if (!listEl || typeof CanteenStorage === 'undefined') return;
  const user = CanteenAuth.getCurrentUser();
  if (!user || user.role !== 'student') {
    navCountEl.textContent = '0';
    listEl.className = 'empty-orders';
    listEl.innerHTML = '<span>◷</span><b>Sign in to view your orders</b><small>Your pre-orders and live pickup status will appear here.</small>';
    return;
  }
  const myOrders = CanteenStorage.getOrders().filter(o => o.studentId === user.id || o.studentEmail === user.email);
  navCountEl.textContent = String(myOrders.length);
  if (!myOrders.length) {
    listEl.className = 'empty-orders';
    listEl.innerHTML = '<span>◷</span><b>No orders yet</b><small>Your order history will show up here.</small>';
    return;
  }
  listEl.className = 'orders-list-items';
  listEl.innerHTML = myOrders.map(order => {
    const statusCls = order.status === 'Ready for Pickup' ? 'badge-status ready' : order.status === 'Collected' ? 'badge-status collected' : 'badge-status';
    const itemsText = order.items.map(i => `${i.name} × ${i.qty}`).join(', ');
    return `<article class="order-card">
      <div class="order-card-head"><b>${order.orderNumber}</b><div class="order-badges"><span class="badge-paid">${order.paymentStatus}</span><span class="${statusCls}">${order.status}</span></div></div>
      <div class="order-card-items">${itemsText}</div>
      <div class="order-card-meta"><span>Pickup: ${order.pickupSlot}</span><b>₹${order.total}</b></div>
      ${renderTracker(order.status)}
    </article>`;
  }).join('');
}

function renderKitchenDashboard() {
  const gridEl = document.getElementById('kitchenOrdersGrid');
  if (!gridEl || typeof CanteenStorage === 'undefined') return;
  const orders = CanteenStorage.getOrders();
  const confirmed = orders.filter(o => o.status === 'Order Placed' || o.status === 'Payment Confirmed').length;
  const preparing = orders.filter(o => o.status === 'Preparing').length;
  const ready = orders.filter(o => o.status === 'Ready for Pickup').length;
  const collected = orders.filter(o => o.status === 'Collected').length;

  document.getElementById('statConfirmed').textContent = String(confirmed);
  document.getElementById('statPreparing').textContent = String(preparing);
  document.getElementById('statReady').textContent = String(ready);
  document.getElementById('statCollected').textContent = String(collected);
  document.getElementById('kitchenNavCount').textContent = String(confirmed + preparing + ready);

  const filtered = orders.filter(o => {
    if (kitchenFilter === 'Active') return o.status !== 'Collected';
    if (kitchenFilter === 'Ready for Pickup') return o.status === 'Ready for Pickup';
    if (kitchenFilter === 'Collected') return o.status === 'Collected';
    return true;
  });

  if (!filtered.length) {
    gridEl.innerHTML = '<div class="kitchen-empty"><b>No orders in this view</b><br>New student demo orders will appear here automatically.</div>';
    return;
  }

  gridEl.innerHTML = filtered.map(order => {
    const itemsHtml = order.items.map(i => `<div>• <b>${i.qty}×</b> ${i.name}</div>`).join('');
    const statusCls = order.status === 'Ready for Pickup' ? 'badge-status ready' : order.status === 'Collected' ? 'badge-status collected' : 'badge-status';
    return `<article class="kitchen-card">
      <div class="kitchen-card-top">
        <div><div class="kitchen-order-no">${order.orderNumber}</div><div class="kitchen-student">${order.studentName} · ${order.rollNumber || 'Student'}</div></div>
        <div class="order-badges"><span class="badge-paid">${order.paymentStatus}</span><span class="${statusCls}">${order.status}</span></div>
      </div>
      <div class="kitchen-items">${itemsHtml}</div>
      <div class="kitchen-meta"><span>Pickup: <b>${order.pickupSlot}</b></span><span>Total: <b>₹${order.total}</b></span></div>
      <div class="kitchen-actions">
        <button class="kitchen-btn${order.status === 'Preparing' ? ' active-stage' : ''}" type="button" data-order-id="${order.id}" data-next-status="Preparing">Preparing</button>
        <button class="kitchen-btn${order.status === 'Ready for Pickup' ? ' active-stage' : ''}" type="button" data-order-id="${order.id}" data-next-status="Ready for Pickup">Ready for Pickup</button>
        <button class="kitchen-btn${order.status === 'Collected' ? ' active-stage' : ''}" type="button" data-order-id="${order.id}" data-next-status="Collected">Collected</button>
      </div>
    </article>`;
  }).join('');
}

function applyRoleUI() {
  if (typeof CanteenAuth === 'undefined') return;
  const user = CanteenAuth.getCurrentUser();
  const isStaff = user && user.role === 'staff';

  document.getElementById('profileAvatar').textContent = user ? CanteenAuth.getInitials(user.name) : '?';
  document.getElementById('profileName').textContent = user ? user.name : 'Guest Student';
  document.getElementById('profileSub').textContent = user ? (isStaff ? 'Kitchen Staff' : `${user.rollNumber || 'Student'}`) : 'Sign in to order';

  const authBtn = document.getElementById('authActionBtn');
  const mobileAuthBtn = document.getElementById('mobileAuthBtn');
  if (authBtn) authBtn.textContent = user ? 'Log out' : 'Sign in';
  if (mobileAuthBtn) mobileAuthBtn.textContent = user ? 'Log out' : 'Sign in';

  document.querySelectorAll('[data-role="student-nav"]').forEach(el => { el.hidden = Boolean(isStaff); });
  document.querySelectorAll('[data-role="staff-nav"]').forEach(el => { el.hidden = !isStaff; });
  document.getElementById('cartOpen').hidden = Boolean(isStaff);
  document.getElementById('notifications').hidden = Boolean(isStaff);

  if (isStaff && currentView === 'order') switchView('kitchen');
  if (!isStaff && currentView === 'kitchen') switchView('order');

  renderStudentOrders();
  renderKitchenDashboard();
}

function setAuthTab(tab) {
  document.querySelectorAll('[data-auth-tab]').forEach(btn => btn.classList.toggle('active', btn.dataset.authTab === tab));
  document.getElementById('loginForm').hidden = tab !== 'login';
  document.getElementById('registerForm').hidden = tab !== 'register';
  document.getElementById('staffForm').hidden = tab !== 'staff';
  const errEl = document.getElementById('authError');
  errEl.hidden = true;
  errEl.textContent = '';
}

function showAuthError(msg) {
  const errEl = document.getElementById('authError');
  errEl.textContent = msg;
  errEl.hidden = false;
}

function openAuthModal(tab = 'login', message = '') {
  setAuthTab(tab);
  if (message) showAuthError(message);
  authBackdrop.hidden = false;
}

function closeAuthModal() {
  authBackdrop.hidden = true;
  pendingCheckoutAfterLogin = false;
}

function openCheckoutFlow() {
  const user = typeof CanteenAuth !== 'undefined' ? CanteenAuth.getCurrentUser() : null;
  if (!user || user.role !== 'student') {
    pendingCheckoutAfterLogin = true;
    toggleDrawer(false);
    openAuthModal('login', 'Please sign in with your student account to complete checkout.');
    return;
  }
  const items = foods.filter(f => cart[f.id]);
  const total = items.reduce((s, f) => s + f.price * cart[f.id], 0);
  document.getElementById('checkoutItems').innerHTML = items.map(f =>
    `<div class="checkout-row"><span><b>${f.name}</b><small>${cart[f.id]} × ₹${f.price}</small></span><b>₹${f.price * cart[f.id]}</b></div>`
  ).join('');
  document.getElementById('checkoutPickup').value = document.getElementById('pickup').value;
  document.getElementById('checkoutTotal').textContent = `₹${total}`;
  document.getElementById('checkoutFormView').hidden = false;
  document.getElementById('orderConfirmView').hidden = true;
  toggleDrawer(false);
  checkoutBackdrop.hidden = false;
}

function closeCheckoutModal() {
  checkoutBackdrop.hidden = true;
}

if (authBackdrop) {
  document.getElementById('authTabs').addEventListener('click', e => {
    const tab = e.target.closest('[data-auth-tab]');
    if (tab) setAuthTab(tab.dataset.authTab);
  });
  document.getElementById('authClose').addEventListener('click', closeAuthModal);
  authBackdrop.addEventListener('click', e => { if (e.target === authBackdrop) closeAuthModal(); });

  document.getElementById('fillDemoStudent').addEventListener('click', () => {
    document.getElementById('loginEmail').value = 'satvik.pujari@itm.edu';
    document.getElementById('loginPassword').value = 'password123';
  });
  document.getElementById('fillDemoStaff').addEventListener('click', () => {
    document.getElementById('staffEmail').value = 'kitchen@itm.edu';
    document.getElementById('staffPassword').value = 'kitchen123';
  });

  document.getElementById('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    const res = CanteenAuth.login(document.getElementById('loginEmail').value, document.getElementById('loginPassword').value, 'student');
    if (!res.ok) return showAuthError(res.error);
    const resumeCheckout = pendingCheckoutAfterLogin;
    closeAuthModal();
    applyRoleUI();
    switchView('order');
    showToast(`Welcome back, ${res.user.name}`);
    if (resumeCheckout && Object.keys(cart).length) openCheckoutFlow();
  });

  document.getElementById('registerForm').addEventListener('submit', e => {
    e.preventDefault();
    const res = CanteenAuth.registerStudent({
      name: document.getElementById('regName').value,
      email: document.getElementById('regEmail').value,
      rollNumber: document.getElementById('regRoll').value,
      password: document.getElementById('regPassword').value,
    });
    if (!res.ok) return showAuthError(res.error);
    const resumeCheckout = pendingCheckoutAfterLogin;
    closeAuthModal();
    applyRoleUI();
    switchView('order');
    showToast(`Account created! Welcome, ${res.user.name}`);
    if (resumeCheckout && Object.keys(cart).length) openCheckoutFlow();
  });

  document.getElementById('staffForm').addEventListener('submit', e => {
    e.preventDefault();
    const res = CanteenAuth.login(document.getElementById('staffEmail').value, document.getElementById('staffPassword').value, 'staff');
    if (!res.ok) return showAuthError(res.error);
    closeAuthModal();
    applyRoleUI();
    switchView('kitchen');
    showToast('Signed in to Kitchen Dashboard');
  });
}

function handleAuthButton() {
  const user = CanteenAuth.getCurrentUser();
  if (user) {
    CanteenAuth.logout();
    applyRoleUI();
    switchView('order');
    showToast('Logged out');
  } else {
    openAuthModal('login');
  }
}

document.getElementById('authActionBtn').addEventListener('click', handleAuthButton);
document.getElementById('mobileAuthBtn').addEventListener('click', handleAuthButton);

if (checkoutBackdrop) {
  document.getElementById('checkoutClose').addEventListener('click', closeCheckoutModal);
  checkoutBackdrop.addEventListener('click', e => { if (e.target === checkoutBackdrop) closeCheckoutModal(); });
  document.getElementById('paymentOptions').addEventListener('change', e => {
    document.querySelectorAll('.pay-option').forEach(opt => opt.classList.toggle('active', opt.querySelector('input').checked));
  });
  document.getElementById('confirmDemoPay').addEventListener('click', () => {
    const user = CanteenAuth.getCurrentUser();
    if (!user || user.role !== 'student') return openAuthModal('login', 'Please sign in as a student.');
    const items = foods.filter(f => cart[f.id]).map(f => ({ id: f.id, name: f.name, price: f.price, qty: cart[f.id] }));
    if (!items.length) return closeCheckoutModal();
    const total = items.reduce((s, i) => s + i.price * i.qty, 0);
    const pickupSlot = document.getElementById('checkoutPickup').value;
    document.getElementById('pickup').value = pickupSlot;
    document.getElementById('pickupPreview').textContent = pickupSlot.split(' – ')[0];
    const selectedPay = document.querySelector('input[name="payMethod"]:checked');
    const paymentMethod = selectedPay ? selectedPay.value : 'Demo Instant Pay';

    const order = CanteenStorage.createOrder({
      studentId: user.id,
      studentName: user.name,
      studentEmail: user.email,
      rollNumber: user.rollNumber,
      items,
      total,
      pickupSlot,
      paymentMethod,
    });

    Object.keys(cart).forEach(k => delete cart[k]);
    CanteenStorage.saveCart(cart);
    render();
    renderStudentOrders();
    renderKitchenDashboard();

    document.getElementById('confirmOrderNo').textContent = order.orderNumber;
    document.getElementById('confirmMeta').textContent = `${order.paymentStatus} via ${order.paymentMethod} · Pickup ${order.pickupSlot} · Total ₹${order.total}`;
    document.getElementById('confirmItems').innerHTML = order.items.map(i =>
      `<div class="checkout-row"><span>${i.name} × ${i.qty}</span><b>₹${i.price * i.qty}</b></div>`
    ).join('');
    document.getElementById('confirmTracker').innerHTML = renderTracker(order.status);
    document.getElementById('checkoutFormView').hidden = true;
    document.getElementById('orderConfirmView').hidden = false;
  });

  document.getElementById('viewMyOrdersBtn').addEventListener('click', () => {
    closeCheckoutModal();
    switchView('order');
    const ordersEl = document.getElementById('orders');
    if (ordersEl && ordersEl.scrollIntoView) ordersEl.scrollIntoView({ behavior: 'smooth' });
  });
}

document.getElementById('kitchenFilters').addEventListener('click', e => {
  const btn = e.target.closest('[data-kitchen-filter]');
  if (!btn) return;
  kitchenFilter = btn.dataset.kitchenFilter;
  document.querySelectorAll('[data-kitchen-filter]').forEach(el => el.classList.toggle('active', el === btn));
  renderKitchenDashboard();
});

document.getElementById('kitchenOrdersGrid').addEventListener('click', e => {
  const btn = e.target.closest('[data-order-id]');
  if (!btn) return;
  const updated = CanteenStorage.updateOrderStatus(btn.dataset.orderId, btn.dataset.nextStatus);
  if (updated) {
    renderKitchenDashboard();
    renderStudentOrders();
    showToast(`${updated.orderNumber} marked as ${updated.status}`);
  }
});

if (typeof window !== 'undefined') {
  window.addEventListener('storage', () => {
    applyRoleUI();
  });
}

applyRoleUI();

docsTabBtn.addEventListener('click', () => {
  switchView(currentView === 'docs' ? 'order' : 'docs');
});

document.getElementById('docCategories').addEventListener('click', event => {
  const button = event.target.closest('[data-doc-cat]');
  if (!button) return;
  docCategory = button.dataset.docCat;
  document.querySelectorAll('[data-doc-cat]').forEach(item => {
    const selected = item === button;
    item.classList.toggle('active', selected);
    item.setAttribute('aria-pressed', String(selected));
  });
  renderDocs();
});

render();
renderDocs();
if (typeof location !== 'undefined' && location.hash === '#docs') switchView('docs');
