(() => {
  function initHomeNavigation() {
    const home = document.querySelector('body.dds-home');
    if (!home) return;
    const links = home.querySelector('header .nav .links');
    const filters = home.querySelector('#filters');
    const tools = filters.querySelector('.filtertools');
    const categories = filters.querySelector('.categories');
    const selects = [...tools.querySelectorAll('select')];

    function disclosure(name, id, panel) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = id + '-toggle';
      button.textContent = name;
      panel.id = id;
      button.setAttribute('aria-controls', id);
      button.setAttribute('aria-expanded', 'false');
      const open = () => button.getAttribute('aria-expanded') === 'true';
      const close = () => button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', () => button.setAttribute('aria-expanded', String(!open())));
      function escape(event) {
        if (event.key !== 'Escape' || !open() || event.defaultPrevented) return;
        event.stopPropagation();
        close();
        button.focus();
      }
      panel.addEventListener('keydown', escape);
      button.addEventListener('keydown', escape);
      return {button, close, open};
    }

    const menu = disclosure('Menu', 'home-menu', links);
    links.before(menu.button);
    links.addEventListener('click', event => {
      if (event.target.closest('a')) menu.close();
    });
    function dismissMenu(event) {
      if (menu.open() && !links.contains(event.target) && !menu.button.contains(event.target)) menu.close();
    }
    document.addEventListener('pointerdown', dismissMenu);
    document.addEventListener('focusin', dismissMenu);
    window.matchMedia('(max-width: 960px)').addEventListener('change', menu.close);

    // Keep the original search combobox in place and retain the filter event handlers.
    const panel = document.createElement('div');
    const options = disclosure('Filters', 'home-options', panel);
    const small = window.matchMedia('(max-width: 760px)');
    function updateCount() {
      const count = Number(!!categories.querySelector('[aria-pressed="true"]:not([data-cat="All"])')) +
        selects.filter(select => select.value).length;
      options.button.textContent = count ? 'Filters (' + count + ')' : 'Filters';
    }
    function arrangeFilters() {
      options.close();
      if (small.matches) {
        tools.append(options.button, panel);
        panel.append(categories, ...selects);
        updateCount();
      } else if (panel.isConnected) {
        tools.before(categories);
        tools.append(...selects);
        panel.remove();
        options.button.remove();
      }
    }
    filters.addEventListener('change', updateCount);
    document.addEventListener('click', event => {
      if (event.target.closest('[data-cat], [data-reset-filters]')) queueMicrotask(updateCount);
    });
    small.addEventListener('change', arrangeFilters);
    arrangeFilters();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHomeNavigation, {once:true});
  else initHomeNavigation();
})();
