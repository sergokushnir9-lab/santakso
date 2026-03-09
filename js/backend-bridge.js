(function () {
  function normalizeOrder(order) {
    return {
      id: order.id,
      from: order.from_address ?? order.from ?? '',
      to: order.to_address ?? order.to ?? '',
      phone: order.phone ?? '',
      price: order.offered_price ?? order.price ?? 0,
      childSeat: order.child_seat ?? order.childSeat ?? false,
      luggage: order.luggage ?? false,
      status: order.status ?? 'new',
      createdAt: order.created_at ?? order.createdAt ?? new Date().toISOString()
    };
  }

  function formatPrice(value) {
    const n = Number(value || 0);
    return n.toLocaleString('ru-RU') + ' ₽';
  }

  function renderHistoryBlock(orders) {
    const list = orders.map(o => {
      const order = normalizeOrder(o);
      return `
        <div class="history-item" style="padding:10px 0;border-bottom:1px solid #eee;">
          <div><strong>#${order.id}</strong> — ${order.status}</div>
          <div style="font-size:13px;opacity:.8;">${order.from} → ${order.to}</div>
          <div style="font-size:13px;opacity:.8;">${formatPrice(order.price)}</div>
        </div>
      `;
    }).join('');

    return `
      <div id="profile-history-list" style="margin-top:16px;">
        <h4 style="margin:0 0 10px 0;">История поездок</h4>
        ${list || '<div style="opacity:.7;">История пока пустая</div>'}
      </div>
    `;
  }

  function ensureProfileHistoryContainer() {
    let container = document.getElementById('profile-history-list');
    if (container) return container;

    const root =
      document.querySelector('.profile-content') ||
      document.querySelector('.profile-card') ||
      document.querySelector('.content') ||
      document.getElementById('content-container');

    if (!root) return null;

    const wrapper = document.createElement('div');
    wrapper.id = 'profile-history-list';
    root.appendChild(wrapper);
    return wrapper;
  }

  function hideElement(el) {
    if (el) {
      el.style.display = 'none';
    }
  }

  async function patchProfile() {
    if (!window.Profile) return;

    Profile.loadUserData = async function () {
      const me = await window.API.getMe();
      App.userData = me;

      const userName = document.getElementById('user-name');
      if (userName) {
        userName.textContent = me.username
          ? '@' + me.username
          : (me.first_name || 'Пользователь');
      }
    };

    Profile.updateBalances = async function () {
      const me = await window.API.getMe();

      const mainBalance = document.getElementById('main-balance');
      const bonusBalance = document.getElementById('bonus-balance');

      if (mainBalance) mainBalance.textContent = String(me.balance ?? 0);
      if (bonusBalance) bonusBalance.textContent = String(me.bonus_balance ?? 0);
    };

    Profile.openHistory = async function () {
      try {
        const orders = await window.API.getMyOrders();
        const box = ensureProfileHistoryContainer();
        if (box) {
          box.outerHTML = renderHistoryBlock(orders);
        } else {
          App.showNotification(`История поездок: ${orders.length}`);
        }
      } catch (error) {
        App.showNotification(error.message || 'Не удалось загрузить историю');
      }
    };

    Profile.openSettings = function () {
      const settingsBtn = document.querySelector('[data-action="settings"]');
      if (settingsBtn) {
        settingsBtn.style.display = 'none';
      }
    };

    Profile.logout = function () {
      if (confirm('Вы уверены, что хотите выйти?')) {
        window.API.clearSession();
        location.reload();
      }
    };

    const originalInit = Profile.init?.bind(Profile);
    if (originalInit) {
      Profile.init = function () {
        originalInit();
        const settingsBtn = document.querySelector('[data-action="settings"]');
        hideElement(settingsBtn);
      };
    }
  }

  async function patchPassenger() {
    if (!window.Passenger) return;

    Passenger.loadQuickAddresses = function () {
      this.quickAddresses = {
        home: { from: '', to: '' },
        work: { from: '', to: '' },
        airport: { from: '', to: '' }
      };

      document.querySelectorAll('.quick-address').forEach(btn => {
        btn.style.display = 'none';
      });
    };

    Passenger.saveQuickAddresses = function () {};
    Passenger.saveRecentAddress = function () {};
    Passenger.saveOrder = function () {};

    Passenger.showActiveOrder = function (rawOrder) {
      const order = normalizeOrder(rawOrder);
      const activeOrder = document.getElementById('active-order');
      if (!activeOrder) return;

      const activeFrom = document.getElementById('active-from');
      const activeTo = document.getElementById('active-to');
      const activePhone = document.getElementById('active-phone');
      const activePrice = document.getElementById('active-price');
      const activeStatus = document.getElementById('active-status');
      const timer = document.getElementById('timer');

      if (activeFrom) activeFrom.textContent = order.from;
      if (activeTo) activeTo.textContent = order.to;
      if (activePhone) activePhone.textContent = order.phone;
      if (activePrice) activePrice.textContent = formatPrice(order.price);
      if (activeStatus) activeStatus.textContent = order.status;

      if (timer) {
        const createdAt = new Date(order.createdAt).getTime();
        const now = Date.now();
        const sec = Math.max(0, Math.floor((now - createdAt) / 1000));
        const mm = String(Math.floor(sec / 60)).padStart(2, '0');
        const ss = String(sec % 60).padStart(2, '0');
        timer.textContent = `${mm}:${ss}`;
      }

      activeOrder.style.display = 'block';

      hideElement(document.getElementById('change-price-btn'));
      hideElement(document.getElementById('cancel-order-btn'));
    };

    Passenger.loadActiveOrder = async function () {
      try {
        const orders = await window.API.getMyOrders();
        const active = orders.find(o => ['new', 'in_progress'].includes(o.status));

        const activeOrder = document.getElementById('active-order');
        if (!activeOrder) return;

        if (!active) {
          activeOrder.style.display = 'none';
          return;
        }

        this.currentOrder = normalizeOrder(active);
        this.showActiveOrder(active);
      } catch (error) {
        console.error('Ошибка загрузки активного заказа:', error);
      }
    };

    Passenger.publishOrder = async function () {
      const validation = this.validateForm();
      if (!validation.valid) {
        App.showNotification(validation.error);
        return;
      }

      const data = validation.data;
      const childSeat = !!document.getElementById('child-seat-toggle')?.checked;
      const luggage = !!document.getElementById('luggage-toggle')?.checked;

      try {
        const created = await window.API.createOrder({
          from_address: data.from,
          to_address: data.to,
          phone: data.phone,
          offered_price: data.price,
          child_seat: childSeat,
          luggage: luggage
        });

        this.currentOrder = normalizeOrder(created);
        this.showActiveOrder(created);
        App.showNotification('Заказ опубликован');
      } catch (error) {
        App.showNotification(error.message || 'Не удалось создать заказ');
      }
    };

    const originalInit = Passenger.init?.bind(Passenger);
    if (originalInit) {
      Passenger.init = function () {
        originalInit();
        hideElement(document.getElementById('change-price-btn'));
        hideElement(document.getElementById('cancel-order-btn'));
      };
    }
  }

  async function patchDriver() {
    if (!window.Driver) return;

    window.acceptDriverOrder = async function (orderId) {
      try {
        await window.API.takeOrder(orderId);
        App.showNotification(`Заказ #${orderId} принят`);
        if (window.Driver?.loadOrders) {
          await window.Driver.loadOrders();
        }
      } catch (error) {
        App.showNotification(error.message || 'Не удалось принять заказ');
      }
    };

    Driver.checkDriverStatus = async function () {
      try {
        const me = await window.API.getMe();
        if (me.role !== 'driver') {
          App.showNotification('Роль водителя не включена в профиле');
          return false;
        }
        await this.loadDriverData();
        return true;
      } catch (error) {
        App.showNotification(error.message || 'Не удалось проверить профиль водителя');
        return false;
      }
    };

    Driver.loadDriverData = async function () {
      const me = await window.API.getMe();

      if (this.elements.driverName) {
        this.elements.driverName.textContent =
          me.first_name || me.username || 'Водитель';
      }

      if (this.elements.driverRating) {
        this.elements.driverRating.textContent = '0.0';
      }

      if (this.elements.driverBalance) {
        this.elements.driverBalance.textContent = formatPrice(me.balance ?? 0);
      }

      if (this.elements.tariffInfo) {
        this.elements.tariffInfo.innerHTML = `
          <div style="padding:10px 0;">
            <strong>Профиль водителя активен</strong>
            <div style="margin-top:6px;opacity:.75;">
              Заказы загружаются из базы данных
            </div>
          </div>
        `;
      }
    };

    Driver.loadOrders = async function () {
      if (this.elements?.appOrdersFeed) {
        this.elements.appOrdersFeed.innerHTML = '<div style="padding:12px;">Загрузка...</div>';
      }

      try {
        const orders = await window.API.getDriverOrders();

        const html = orders.map(raw => {
          const order = normalizeOrder(raw);
          return `
            <div class="driver-order-card" style="padding:14px;border:1px solid #e5e7eb;border-radius:12px;margin-bottom:12px;background:#fff;">
              <div style="display:flex;justify-content:space-between;gap:10px;">
                <strong>Заказ #${order.id}</strong>
                <strong>${formatPrice(order.price)}</strong>
              </div>
              <div style="margin-top:8px;font-size:14px;">${order.from}</div>
              <div style="margin-top:4px;font-size:14px;">→ ${order.to}</div>
              <div style="margin-top:8px;font-size:13px;opacity:.8;">Телефон: ${order.phone}</div>
              <div style="margin-top:6px;font-size:13px;opacity:.8;">
                ${order.childSeat ? 'Детское кресло' : ''}
                ${order.childSeat && order.luggage ? ' • ' : ''}
                ${order.luggage ? 'Багаж' : ''}
              </div>
              <div style="margin-top:12px;">
                <button onclick="acceptDriverOrder(${order.id})" style="padding:10px 14px;border:none;border-radius:10px;cursor:pointer;">
                  Принять заказ
                </button>
              </div>
            </div>
          `;
        }).join('');

        if (this.elements?.appOrdersFeed) {
          this.elements.appOrdersFeed.innerHTML =
            html || '<div style="padding:12px;opacity:.7;">Свободных заказов нет</div>';
        }

        if (this.elements?.tgOrdersFeed) {
          this.elements.tgOrdersFeed.innerHTML = '';
        }
      } catch (error) {
        if (this.elements?.appOrdersFeed) {
          this.elements.appOrdersFeed.innerHTML =
            `<div style="padding:12px;color:#b91c1c;">${error.message || 'Ошибка загрузки заказов'}</div>`;
        }
      }
    };

    Driver.refreshOrders = async function () {
      await this.loadOrders();
      App.showNotification('Заказы обновлены');
    };

    Driver.sendDriverOffer = function () {
      App.showNotification('Торги по цене отключены: backend их пока не поддерживает');
    };

    const originalInit = Driver.init?.bind(Driver);
    if (originalInit) {
      Driver.init = async function () {
        originalInit();
        hideElement(document.getElementById('send-driver-offer-btn'));
      };
    }
  }

  function boot() {
    patchProfile();
    patchPassenger();
    patchDriver();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
