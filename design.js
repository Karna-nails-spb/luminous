// Только визуальный слой: не меняет расписание, цены, базу или серверные запросы.
(() => {
  document.addEventListener('DOMContentLoaded', () => {
    const showcase = document.getElementById('servicesShowcase');
    const adminView = document.getElementById('adminView');
    const toggleButton = document.querySelector('.lock-btn[data-action="toggleAdminMode"]');
    if (adminView && toggleButton) {
      const syncHeader = () => {
        const loggedIn = !adminView.classList.contains('hidden');
        const label = loggedIn ? 'Выйти' : 'Вход мастера';
        toggleButton.querySelector('.lock-text').textContent = label;
        toggleButton.setAttribute('aria-label', label);
        toggleButton.title = label;
      };
      new MutationObserver(syncHeader).observe(adminView, {attributes:true, attributeFilter:['class']});
      syncHeader();
    }
    // Сводка только в уже открытом режиме мастера, без записи в базу.
    const gross = document.getElementById('finGross');
    const refreshOverview = () => {
      if (!adminView || adminView.classList.contains('hidden') || typeof state === 'undefined') return;
      const today = typeof salonNow === 'function' ? salonNow().slice(0, 10) : '';
      const appointments = Array.isArray(state.appointments) ? state.appointments : [];
      document.getElementById('overviewToday').textContent = String(appointments.filter(a => a.date === today && a.status !== 'cancelled').length);
      document.getElementById('overviewClients').textContent = String(Object.keys(state.clients || {}).length);
      document.getElementById('overviewGross').textContent = gross?.innerText || '0 ₽';
      document.getElementById('overviewNet').textContent = document.getElementById('finNetOp')?.innerText || '0 ₽';
    };
    if (gross) new MutationObserver(refreshOverview).observe(gross, {childList:true, subtree:true, characterData:true});
    if (adminView) new MutationObserver(refreshOverview).observe(adminView, {attributes:true, attributeFilter:['class']});
    if (!showcase || typeof SERVICES === 'undefined') return;
    const mainIds = ['coat', 'ext', 'clean'];
    showcase.innerHTML = mainIds.map((id, idx) => {
      const service = SERVICES.find(item => item.id === id);
      if (!service) return '';
      const name = service.name.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      return `<a href="#booking" class="showcase-card showcase-${idx + 1}" aria-label="${name} — от ${service.price} рублей, перейти к записи">
        <div class="showcase-art" aria-hidden="true"><span></span><i></i></div>
        <div class="showcase-info"><span class="showcase-number">0${idx + 1} / УСЛУГА</span><h3>${name}</h3><span class="showcase-price">от ${service.price.toLocaleString('ru-RU')} ₽</span><span class="showcase-arrow" aria-hidden="true">↗</span></div>
      </a>`;
    }).join('');
  });
})();