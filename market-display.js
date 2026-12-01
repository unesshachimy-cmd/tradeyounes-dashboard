(() => {
  const panel = document.querySelector('[data-market-display]');
  if (!panel) return;

  const symbols = panel.querySelector('[data-market-symbols]');
  const status = panel.querySelector('[data-market-status]');
  const widget = panel.querySelector('.tradingview-widget-container');
  const manifest = new URL('./market-symbols.json', document.currentScript.src);
  let embedStatus = 'Loading TradingView';

  function showStatus() {
    status.textContent = navigator.onLine ? embedStatus : 'Browser offline · quote freshness unknown';
  }
  window.addEventListener('online', showStatus);
  window.addEventListener('offline', showStatus);
  showStatus();

  async function loadMarketDisplay() {
    try {
      const response = await fetch(manifest);
      if (!response.ok) throw new Error('Market list unavailable');
      const instruments = await response.json();
      for (const {symbol, title} of instruments) {
        const item = document.createElement('li');
        const code = document.createElement('strong');
        const name = document.createElement('span');
        code.textContent = symbol;
        name.textContent = title;
        item.append(code, name);
        symbols.append(item);
      }

      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js';
      script.async = true;
      script.textContent = JSON.stringify({
        symbols: instruments.map(({proName, title}) => ({proName, title})),
        showSymbolLogo: false, colorTheme: 'dark', isTransparent: true, displayMode: 'adaptive', locale: 'en'
      });
      const timeout = window.setTimeout(() => {
        embedStatus = 'TradingView did not load · quotes unavailable';
        showStatus();
      }, 8000);
      script.addEventListener('load', () => {
        window.clearTimeout(timeout);
        embedStatus = 'TradingView widget loaded · quote connection and freshness unverified';
        showStatus();
      }, {once: true});
      script.addEventListener('error', () => {
        window.clearTimeout(timeout);
        embedStatus = 'TradingView unavailable · quotes unavailable';
        showStatus();
      }, {once: true});
      widget.append(script);
    } catch {
      embedStatus = 'Instrument list unavailable';
      showStatus();
    }
  }

  loadMarketDisplay();
})();
