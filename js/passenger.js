// ==============================================
// МОДУЛЬ ПАССАЖИРА — ТОЛЬКО ЧЕРЕЗ BACKEND
// ==============================================
const Passenger = {
  currentOrder: null,
  orderTimer: null,

  load: function() {
    App.loadComponent('passenger', () => {
      this.init();
      App.currentSection = 'passenger';
    });
  },

  init: function() {
    this.initEvents();
    this.initPhoneMask();
    this.initPriceInput();
    this.loadActiveOrder();
    this.prefillPhone();
  },

  initEvents: function() {
    // Быстрые адреса отключаем, чтобы не было заглушек
    document.querySelectorAll('.quick-address').forEach(address => {
      address.style.display = 'none';
    });

    // Переключатели опций
    document.querySelectorAll('.option-toggle').forEach(toggle => {
      toggle.addEventListener('click', (e) => {
        const option = e.currentTarget.dataset.option;
        if (!option) return;

        const checkbox = document.getElementById(`${option}-toggle`);
        if (checkbox) {
          checkbox.checked = !checkbox.checked;
        }
      });
    });

    // Публикация заказа
    const publishBtn = document.getElementById('publish-order-btn');
    if (publishBtn) {
      publishBtn.addEventListener('click', () => this.publishOrder());
    }

    // Кнопка изменения цены пока отключена
    const changePriceBtn = document.getElementById('change-price-btn');
    if (changePriceBtn) {
      changePriceBtn.style.display = 'none';
    }

    // Кнопка отмены пока отключена
    const cancelOrderBtn = document.getElementById('cancel-order-btn');
    if (cancelOrderBtn) {
      cancelOrderBtn.style.display = 'none';
    }

    // Модалка цены пока не используется
    const priceModal = document.getElementById('price-modal');
    if (priceModal) {
      priceModal.style.display = 'none';
    }
  },

  prefillPhone: async function() {
    try {
      const me = await window.API.getMe();
      const phoneInput = document.getElementById('phone');
      if (phoneInput && me?.phone) {
        phoneInput.value = me.phone;
      }
    } catch (error) {
      console.error('Не удалось подставить телефон:', error);
    }
  },

  initPhoneMask: function() {
    const phoneInput = document.getElementById('phone');
    if (!phoneInput) return;

    phoneInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/[^\d+\-\s()]/g, '');
    });
  },

  initPriceInput: function() {
    const priceInput = document.getElementById('offer-price');
    const priceGroup = document.querySelector('.price-input-group');

    if (!priceInput) return;

    // Делаем поле точно кликабельным
    priceInput.removeAttribute('readonly');
    priceInput.disabled = false;
    priceInput.style.pointerEvents = 'auto';
    priceInput.style.position = 'relative';
    priceInput.style.zIndex = '5';

    if (priceGroup) {
      priceGroup.style.pointerEvents = 'auto';
      priceGroup.addEventListener('click', () => {
        priceInput.focus();
      });
    }

    // Ввод только цифр
    priceInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length > 0) {
        value = String(parseInt(value, 10));
      }
      e.target.value = value;
    });

    priceInput.addEventListener('focus', () => {
      priceInput.style.borderColor = '#2563eb';
    });

    priceInput.addEventListener('blur', () => {
      priceInput.style.borderColor = '';
    });
  },

  validateForm: function() {
    const from = document.getElementById('from');
    const to = document.getElementById('to');
    const phone = document.getElementById('phone');
    const price = document.getElementById('offer-price');

    if (!from || !from.value.trim()) {
      from?.focus();
      return { valid: false, error: 'Заполни поле "Откуда"' };
    }

    if (!to || !to.value.trim()) {
      to?.focus();
      return { valid: false, error: 'Заполни поле "Куда"' };
    }

    if (!phone || !phone.value.trim()) {
      phone?.focus();
      return { valid: false, error: 'Заполни телефон' };
    }

    if (!price || !price.value.trim()) {
      price?.focus();
      return { valid: false, error: 'Укажи цену' };
    }

    const priceValue = parseInt(price.value.replace(/\D/g, ''), 10);

    if (Number.isNaN(priceValue)) {
      price.focus();
      return { valid: false, error: 'Цена указана неверно' };
    }

    if (priceValue < 100) {
      price.focus();
      return { valid: false, error: 'Минимальная цена — 100 ₽' };
    }

    if (priceValue > 100000) {
      price.focus();
      return { valid: false, error: 'Максимальная цена — 100000 ₽' };
    }

    return {
      valid: true,
      data: {
        from: from.value.trim(),
        to: to.value.trim(),
        phone: phone.value.trim(),
        price: priceValue
      }
    };
  },

  publishOrder: async function() {
    const validation = this.validateForm();
    if (!validation.valid) {
      App.showNotification(validation.error);
      return;
    }

    const publishBtn = document.getElementById('publish-order-btn');
    const childSeat = !!document.getElementById('child-seat-toggle')?.checked;
    const luggage = !!document.getElementById('luggage-toggle')?.checked;

    try {
      if (publishBtn) {
        publishBtn.disabled = true;
        publishBtn.textContent = 'Публикация...';
      }

      const created = await window.API.createOrder({
        from_address: validation.data.from,
        to_address: validation.data.to,
        phone: validation.data.phone,
        offered_price: validation.data.price,
        child_seat: childSeat,
        luggage: luggage
      });

      this.currentOrder = created;
      this.showActiveOrder(created);

      App.showNotification('Заказ успешно создан');
    } catch (error) {
      console.error('Ошибка создания заказа:', error);
      App.showNotification(error.message || 'Не удалось создать заказ');
    } finally {
      if (publishBtn) {
        publishBtn.disabled = false;
        publishBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Опубликовать заказ';
      }
    }
  },

  loadActiveOrder: async function() {
    try {
      const orders = await window.API.getMyOrders();
      const active = orders.find(order => order.status === 'new' || order.status === 'in_progress');

      if (!active) {
        const activeOrder = document.getElementById('active-order');
        if (activeOrder) {
          activeOrder.classList.add('hidden');
        }
        return;
      }

      this.currentOrder = active;
      this.showActiveOrder(active);
    } catch (error) {
      console.error('Ошибка загрузки активного заказа:', error);
    }
  },

  showActiveOrder: function(order) {
    const activeOrder = document.getElementById('active-order');
    if (!activeOrder) return;

    const activeFrom = document.getElementById('active-from');
    const activeTo = document.getElementById('active-to');
    const activePhone = document.getElementById('active-phone');
    const activePrice = document.getElementById('active-price');
    const driverName = document.getElementById('driver-name');
    const orderTimer = document.getElementById('order-timer');
    const details = document.getElementById('order-details');

    if (activeFrom) activeFrom.textContent = order.from_address || '';
    if (activeTo) activeTo.textContent = order.to_address || '';
    if (activePhone) activePhone.textContent = order.phone || '';
    if (activePrice) activePrice.textContent = `${order.offered_price || 0} ₽`;

    if (driverName) {
      driverName.textContent = order.status === 'in_progress'
        ? 'Заказ принят водителем'
        : 'Ожидаем водителя';
    }

    if (orderTimer) {
      orderTimer.className = 'status-badge waiting';
      orderTimer.innerHTML = `${order.status === 'in_progress' ? 'В пути' : 'Ожидает водителя'} • <span id="timer">00:00</span>`;
    }

    if (details) {
      let html = '';
      if (order.child_seat) {
        html += `<div>Детское кресло: Да</div>`;
      }
      if (order.luggage) {
        html += `<div>Багаж: Да</div>`;
      }
      details.innerHTML = html;
    }

    activeOrder.classList.remove('hidden');
    this.startOrderTimer(order.created_at);
  },

  startOrderTimer: function(createdAt) {
    if (this.orderTimer) {
      clearInterval(this.orderTimer);
    }

    const timer = document.getElementById('timer');
    if (!timer) return;

    const created = createdAt ? new Date(createdAt).getTime() : Date.now();

    const updateTimer = () => {
      const now = Date.now();
      const diff = Math.max(0, Math.floor((now - created) / 1000));
      const minutes = String(Math.floor(diff / 60)).padStart(2, '0');
      const seconds = String(diff % 60).padStart(2, '0');
      timer.textContent = `${minutes}:${seconds}`;
    };

    updateTimer();
    this.orderTimer = setInterval(updateTimer, 1000);
  }
};
