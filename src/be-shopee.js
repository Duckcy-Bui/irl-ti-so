import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, onAuthStateChanged, signInWithEmailAndPassword, signOut, setPersistence, browserSessionPersistence } from 'firebase/auth';
import { getDatabase, connectDatabaseEmulator, ref, onValue, set, remove, runTransaction, serverTimestamp } from 'firebase/database';

const MATCH_ID = 'be-vs-shopee-2026-11-30';
const EXPIRES_AT = Date.parse('2026-12-02T00:00:00+07:00');
const MAX_AMOUNT = 100_000_000;
const names = { be: 'Team Be', shopee: 'Team Shopee' };
const params = new URLSearchParams(location.search);
const overlay = params.get('overlay') === '1';
const admin = params.get('admin') === '1' && !overlay;
// Emulator routing is restricted to loopback, never accepted on the public site.
const emulator = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) && params.get('emulator') === '1';
const app = initializeApp({
  apiKey: 'AIzaSyCQdg87geu7Wr4KjLyCqxOPpq2eE-V_eqw',
  authDomain: 'irl-ti-so.firebaseapp.com',
  projectId: emulator ? 'demo-irl-ti-so' : 'irl-ti-so',
  databaseURL: emulator ? 'https://demo-irl-ti-so-default-rtdb.firebaseio.com' : 'https://irl-ti-so-default-rtdb.firebaseio.com',
  appId: '1:294759777911:web:c11692590e7f9defc56872'
});
const database = getDatabase(app);
const auth = admin ? getAuth(app) : null;
if (emulator) {
  connectDatabaseEmulator(database, '127.0.0.1', 9000);
  if (auth) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
}
const $ = (selector) => document.querySelector(selector);
const money = (value) => `${new Intl.NumberFormat('vi-VN').format(value)} ₫`;
const time = (value) => new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(value);
const ordersRef = ref(database, `matches/${MATCH_ID}/orders`);
let orders = [];
let connected = false;
let loaded = false;
let authorized = false;
let busy = false;
let editedId = null;
let previousTotals = null;
let stopPermissionListener = null;

document.documentElement.classList.toggle('overlay', overlay);
document.body.classList.toggle('overlay', overlay);
$('#admin-panel').hidden = !admin;
$('#admin-link').hidden = admin;
if (emulator) {
  for (const link of document.querySelectorAll('a[href^="?"]')) link.href += '&emulator=1';
}

function showMessage(text, error = false) {
  $('#message').textContent = text;
  $('#message').classList.toggle('error', error);
}

function refreshControls() {
  const writable = authorized && connected && loaded && !busy && Date.now() < EXPIRES_AT;
  for (const control of document.querySelectorAll('#editor button, #editor input, #edit-form button, #edit-form input')) control.disabled = !writable;
  $('#undo').disabled = !writable || !orders.length;
  $('#reset').disabled = !writable || !orders.length;
  $('#login-button').disabled = !connected || busy;
  $('#logout').disabled = busy;
}

function render() {
  const totals = { be: 0, shopee: 0 };
  const counts = { be: 0, shopee: 0 };
  for (const order of orders) {
    totals[order.team] += order.amount;
    counts[order.team]++;
  }
  for (const team of Object.keys(names)) {
    const element = $(`#${team}-total`);
    element.textContent = money(totals[team]);
    $(`#${team}-count`).textContent = counts[team];
    if (previousTotals && totals[team] > previousTotals[team]) {
      element.classList.remove('money-up');
      void element.offsetWidth;
      element.classList.add('money-up');
    }
  }
  previousTotals = totals;
  const total = totals.be + totals.shopee;
  const share = total ? totals.be / total * 100 : 50;
  $('#be-share').style.width = `${share}%`;
  $('#shopee-share').style.width = `${100 - share}%`;
  $('.comparison').setAttribute('aria-label', `Team Be ${money(totals.be)}, Team Shopee ${money(totals.shopee)}`);
  const difference = totals.be - totals.shopee;
  $('#difference').textContent = difference === 0 ? 'Hai đội đang bằng nhau' : `${names[difference > 0 ? 'be' : 'shopee']} dẫn ${money(Math.abs(difference))}`;
  if (admin) renderHistory();
  refreshControls();
}

function renderHistory() {
  $('#history-count').textContent = orders.length;
  $('#empty-history').hidden = orders.length > 0;
  const fragment = document.createDocumentFragment();
  for (const order of orders) {
    const row = document.createElement('li');
    row.className = order.team;
    row.dataset.orderId = order.id;
    const info = document.createElement('div');
    info.className = 'order-info';
    const team = document.createElement('strong');
    team.textContent = names[order.team].toUpperCase();
    const clock = document.createElement('time');
    clock.dateTime = new Date(order.createdAt).toISOString();
    clock.textContent = time(order.createdAt);
    info.append(team, clock);
    if (order.updatedAt > order.createdAt) {
      const edited = document.createElement('small');
      edited.textContent = `Đã sửa ${time(order.updatedAt)}`;
      info.append(edited);
    }
    const amount = document.createElement('strong');
    amount.className = 'order-amount';
    amount.textContent = money(order.amount);
    const actions = document.createElement('div');
    actions.className = 'order-actions';
    for (const [action, label] of [['edit', 'Sửa'], ['delete', 'Xoá']]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.dataset.action = action;
      button.setAttribute('aria-label', `${label} đơn ${names[order.team]} ${money(order.amount)}`);
      actions.append(button);
    }
    row.append(info, amount, actions);
    fragment.append(row);
  }
  $('#history').replaceChildren(fragment);
}

function parseAmount(value) {
  const input = String(value).trim();
  if (!/^(?:[0-9]+|[1-9][0-9]{0,2}(?:\.[0-9]{3})+)$/.test(input)) throw new Error('Nhập số tiền nguyên bằng đồng, ví dụ 25000 hoặc 25.000.');
  const amount = Number(input.replaceAll('.', ''));
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount > MAX_AMOUNT) throw new Error('Số tiền phải từ 1 đến 100.000.000 đồng.');
  return amount;
}

function friendlyError(error) {
  if (/permission.denied/i.test(error.code || error.message)) return 'Không có quyền ghi hoặc đã hết thời gian cuộc đua. Liên hệ Đức.';
  if (String(error.code).startsWith('auth/')) return 'Không đăng nhập được. Kiểm tra tài khoản, mật khẩu và kết nối mạng.';
  return error.message || 'Chưa lưu được đơn. Kiểm tra kết nối rồi thử lại.';
}

async function write(action, success) {
  if (busy) return;
  if (!authorized || !connected || !loaded || Date.now() >= EXPIRES_AT) {
    showMessage('Chưa thể ghi. Kiểm tra đăng nhập, kết nối và thời hạn cuộc đua.', true);
    return;
  }
  busy = true;
  refreshControls();
  showMessage('Đang lưu…');
  try {
    await action();
    showMessage(success);
    return true;
  } catch (error) {
    showMessage(friendlyError(error), true);
    return false;
  } finally {
    busy = false;
    refreshControls();
  }
}

async function addOrder(team, value) {
  let amount;
  try { amount = parseAmount(value); } catch (error) { showMessage(error.message, true); return; }
  const orderRef = ref(database, `matches/${MATCH_ID}/orders/${crypto.randomUUID()}`);
  return write(() => set(orderRef, { team, amount, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }), `Đã thêm đơn ${names[team]} ${money(amount)}.`);
}

for (const form of document.querySelectorAll('.entry-card')) {
  form.addEventListener('click', (event) => {
    const button = event.target.closest('[data-amount]');
    if (button) addOrder(form.dataset.team, button.dataset.amount);
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const input = form.elements.amount;
    if (await addOrder(form.dataset.team, input.value)) input.value = '';
  });
}
$('#history').addEventListener('click', async (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const order = orders.find((item) => item.id === button.closest('li').dataset.orderId);
  if (!order) return;
  if (button.dataset.action === 'edit') {
    editedId = order.id;
    $('#edit-amount').value = order.amount;
    $('#edit-dialog').showModal();
  } else if (confirm(`Xoá đơn ${names[order.team]} ${money(order.amount)} lúc ${time(order.createdAt)}?`)) {
    await write(() => remove(ref(database, `matches/${MATCH_ID}/orders/${order.id}`)), 'Đã xoá đơn.');
  }
});
$('#cancel-edit').addEventListener('click', () => $('#edit-dialog').close());
$('#edit-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  let amount;
  try { amount = parseAmount($('#edit-amount').value); } catch (error) { $('#edit-dialog').close(); showMessage(error.message, true); return; }
  const success = await write(async () => {
    const result = await runTransaction(ref(database, `matches/${MATCH_ID}/orders/${editedId}`), (current) => current ? { ...current, amount, updatedAt: serverTimestamp() } : undefined, { applyLocally: false });
    if (!result.committed) throw new Error('Đơn này đã được xoá. Hãy kiểm tra lịch sử.');
  }, 'Đã sửa số tiền đơn.');
  if (success) $('#edit-dialog').close();
});
$('#undo').addEventListener('click', async () => {
  const latest = orders[0];
  if (latest) await write(() => remove(ref(database, `matches/${MATCH_ID}/orders/${latest.id}`)), `Đã hoàn tác đơn ${names[latest.team]} ${money(latest.amount)}.`);
});
$('#reset').addEventListener('click', async () => {
  if (!confirm('Bước 1/2: Đặt lại toàn bộ tiền và lịch sử của trận Be–Shopee?')) return;
  if (prompt('Bước 2/2: Nhập XOA để xác nhận xoá toàn bộ đơn của trận này.') !== 'XOA') {
    showMessage('Đã huỷ đặt lại trận.');
    return;
  }
  await write(() => remove(ordersRef), 'Đã đặt lại trận.');
});

onValue(ref(database, '.info/connected'), (snapshot) => {
  connected = snapshot.val() === true;
  $('#sync').textContent = connected && loaded ? '● Đã đồng bộ' : '● Mất kết nối · kiểm tra mạng';
  $('#sync').classList.toggle('offline', !connected);
  if (!connected && busy && authorized) showMessage('Đang chờ mạng xác nhận lưu. Không nhập lại; kiểm tra lịch sử khi kết nối trở lại.', true);
  refreshControls();
});
onValue(ordersRef, (snapshot) => {
  orders = Object.entries(snapshot.val() || {}).map(([id, order]) => ({ ...order, id }))
    .filter((order) => names[order.team] && Number.isSafeInteger(order.amount) && order.amount > 0 && Number.isFinite(order.createdAt))
    .sort((a, b) => b.createdAt - a.createdAt || b.id.localeCompare(a.id));
  loaded = true;
  $('#sync').textContent = connected ? '● Đã đồng bộ' : '● Mất kết nối · kiểm tra mạng';
  render();
}, () => {
  loaded = false;
  $('#sync').textContent = '● Hết hạn xem hoặc không có quyền đọc';
  $('#sync').classList.add('offline');
  refreshControls();
});

if (admin) {
  await setPersistence(auth, browserSessionPersistence);
  onAuthStateChanged(auth, (user) => {
    stopPermissionListener?.();
    authorized = false;
    $('#login-form').hidden = Boolean(user);
    $('#logout').hidden = !user;
    $('#editor').hidden = true;
    refreshControls();
    if (!user) return;
    stopPermissionListener = onValue(ref(database, `matchAdmins/${MATCH_ID}/${user.uid}`), (snapshot) => {
      authorized = snapshot.val() === true;
      $('#editor').hidden = !authorized;
      if (!authorized) showMessage('Tài khoản chưa được Đức cấp quyền nhập trận này.', true);
      refreshControls();
    }, () => { authorized = false; refreshControls(); showMessage('Không kiểm tra được quyền nhập. Liên hệ Đức.', true); });
  });
  $('#login-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    busy = true;
    refreshControls();
    try {
      await signInWithEmailAndPassword(auth, $('#email').value.trim(), $('#password').value);
      $('#password').value = '';
      showMessage('Đã đăng nhập.');
    } catch (error) { showMessage(friendlyError(error), true); }
    finally { busy = false; refreshControls(); }
  });
  $('#logout').addEventListener('click', async () => { await signOut(auth); showMessage('Đã đăng xuất.'); });
}
render();
