// ==============================================
// ОСНОВНОЙ МОДУЛЬ ПРИЛОЖЕНИЯ
// ==============================================
const App = {
  tg: null,
  isDark: false,
  currentSection: 'main-menu',
  userData: null,

  init: async function() {
    console.log('Инициализация приложения...');
    this.tg = window.Telegram?.WebApp || null;

    if (!this.tg) {
      alert('Приложение нужно открывать через Telegram Mini App');
      return;
    }

    try {
      await this.initTelegram();
      this.loadMainMenu();
      this.initTheme();
      this.initEvents();
    } catch (error) {
      console.error('Ошибка инициализации:', error);
      alert(error.message || 'Ошибка запуска приложения');
    }
  },

  initTelegram: async function() {
    if (this.tg.ready) this.tg.ready();
    if (this.tg.expand) this.tg.expand();

    this.isDark = this.tg.colorScheme === 'dark';
    document.body.classList.toggle('dark', this.isDark);

    if (!this.tg.initData) {
      throw new Error('Telegram initData отсутствует. Открой приложение через Telegram.');
    }

    const authResult = await window.API.authTelegram(this.tg.initData);
    this.userData = authResult.user || null;
    console.log('Авторизованный пользователь:', this.userData);
  },

  initTheme: function() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      this.isDark = savedTheme === 'dark';
      document.body.classList.toggle('dark', this.isDark);
    }
    this.updateThemeIcon();
  },

  toggleTheme: function() {
    this.isDark = !this.isDark;
    document.body.classList.toggle('dark', this.isDark);
    localStorage.setItem('theme', this.isDark ? 'dark' : 'light');
    this.updateThemeIcon();
  },

  updateThemeIcon: function() {
    const icon = document.getElementById('theme-icon');
    if (icon) {
      icon.textContent = this.isDark ? '🌙' : '☀️';
    }
  },

  initEvents: function() {
    document.addEventListener('click', this.handleGlobalClick.bind(this));
  },

  handleGlobalClick: function(event) {
    const target = event.target;
    if (target.closest('.back-btn')) {
      this.goBack();
    }
  },

  loadMainMenu: function() {
    this.loadComponent('menu', () => {
      this.currentSection = 'main-menu';
      this.initMenuEvents();
    });
  },

  switchSection: function(section) {
    console.log('Переключение на секцию:', section);

    if (section === this.currentSection && section !== 'main-menu') {
      return;
    }

    this.currentSection = section;

    switch (section) {
      case 'main-menu':
        this.loadMainMenu();
        break;
      case 'profile':
        Profile.load();
        break;
      case 'passenger':
        Passenger.load();
        break;
      case 'driver':
        Driver.load();
        break;
      case 'delivery':
        if (window.Delivery?.load) Delivery.load();
        else this.loadMainMenu();
        break;
      case 'planned':
        if (window.Planned?.load) Planned.load();
        else this.loadMainMenu();
        break;
      default:
        this.loadMainMenu();
    }
  },

  goBack: function() {
    this.switchSection('main-menu');
  },

  loadComponent: function(componentName, callback) {
    const container = document.getElementById('content-container');
    if (!container) {
      console.error('Не найден #content-container');
      return;
    }

    this.showLoader(true);

    const componentPath = `components/${componentName}.html`;

    fetch(componentPath)
      .then(response => {
        if (!response.ok) {
          throw new Error(`Ошибка загрузки ${componentPath}: ${response.status}`);
        }
        return response.text();
      })
      .then(html => {
        container.innerHTML = html;
        this.initComponent();
        this.showLoader(false);
        if (callback) callback();
      })
      .catch(error => {
        console.error('Ошибка загрузки компонента:', error);
        container.innerHTML = `
          <div class="error-state">
            <h3>Ошибка загрузки</h3>
            <p>Не удалось загрузить компонент</p>
            <button onclick="goBack()">Вернуться в меню</button>
          </div>
        `;
        this.showLoader(false);
      });
  },

  initComponent: function() {
    const sectionHeaders = document.querySelectorAll('.section-header');
    sectionHeaders.forEach(header => {
      const backBtn = header.querySelector('.back-btn');
      if (backBtn) {
        backBtn.addEventListener('click', () => this.goBack());
      }
    });
  },

  initMenuEvents: function() {
    const tiles = document.querySelectorAll('.tile');
    tiles.forEach(tile => {
      tile.addEventListener('click', (e) => {
        const section = e.currentTarget.dataset.section;
        if (section) {
          this.switchSection(section);
        }
      });
    });
  },

  showLoader: function(show) {
    let loader = document.getElementById('loader');

    if (!loader) {
      const loaderHTML = `
        <div id="loader" style="
          display:none;
          position:fixed;
          inset:0;
          background:rgba(0,0,0,.35);
          z-index:9999;
          align-items:center;
          justify-content:center;
        ">
          <div style="
            background:#fff;
            padding:18px 22px;
            border-radius:12px;
            font-weight:600;
          ">Загрузка...</div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', loaderHTML);
      loader = document.getElementById('loader');
    }

    loader.style.display = show ? 'flex' : 'none';
  },

  openProfile: function() {
    this.switchSection('profile');
  },

  openModal: function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.style.display = 'flex';
    }
  },

  closeModal: function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.style.display = 'none';
    }
  },

  showNotification: function(message) {
    alert(message);
  },

  toggleNotifications: function() {
    this.showNotification('Уведомления пока не подключены к backend');
  }
};

window.switchSection = (section) => App.switchSection(section);
window.goBack = () => App.goBack();
window.openProfile = () => App.openProfile();
window.toggleTheme = () => App.toggleTheme();
window.openModal = (modalId) => App.openModal(modalId);
window.closeModal = (modalId) => App.closeModal(modalId);

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
