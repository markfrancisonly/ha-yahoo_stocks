// Yahoo Stocks card: one square per stock with today's price line.
const STEPS = 24; // points in a full trading day, as in the integration

const STYLE = `
  :host { display: block; container-type: inline-size; }
  :host([panel]) { padding: 8px; }
  :host([panel]) .grid {
    --ha-card-border-radius: var(--restore-card-border-radius);
    --ha-card-border-width: var(--restore-card-border-width);
  }
  .grid {
    --up: #4ade80;
    --down: #ff5a52;
    --size: min(max(50vh - 61px, 200px), (100cqw - (var(--columns) - 1) * 8px) / var(--columns));
    display: grid;
    grid-template-columns: repeat(var(--columns), var(--size));
    gap: 8px;
    justify-content: center;
  }
  @container (max-width: 600px) { .grid { --columns: var(--narrow) !important; } }
  ha-card {
    box-sizing: border-box;
    height: var(--size);
    padding: calc(var(--size) * 0.06) calc(var(--size) * 0.065);
    display: grid;
    grid-template: auto auto 1fr / 1fr auto;
    align-items: baseline;
    font-size: calc(var(--size) * 0.075);
    line-height: 1.35;
    cursor: pointer;
    overflow: hidden;
  }
  .percent { font-size: 2.67em; line-height: 1.25; font-weight: 300; }
  .percent small { font-size: 0.5em; opacity: 0.7; margin-left: 0.15em; }
  .change { font-size: 0.87em; text-align: right; color: var(--secondary-text-color); }
  .down { color: var(--down); }
  svg { grid-column: 1 / -1; align-self: end; width: 100%; height: calc(var(--size) * 0.46); overflow: visible; }
  path { vector-effect: non-scaling-stroke; fill: none; stroke-width: 3; stroke-linejoin: round; }
  .fill { fill: url(#sides); fill-opacity: 0.36; }
  .line { stroke: url(#sides); }
  .zero { stroke: #777; stroke-width: 1; stroke-dasharray: 5; }
  .status { padding: 8px; text-align: center; color: var(--secondary-text-color); }
`;

// A smooth curve through all points.
const curve = (points) =>
  points
    .map(([x, y], i) => {
      if (!i) return `M${x},${y}`;
      const [ax, ay] = points[i - 1];
      const [px, py] = points[i - 2] ?? points[i - 1];
      const [nx, ny] = points[i + 1] ?? points[i];
      return `C${ax + (x - px) / 6},${ay + (y - py) / 6} ${x - (nx - ax) / 6},${y - (ny - ay) / 6} ${x},${y}`;
    })
    .join("");

class YahooStocksCard extends HTMLElement {
  setConfig(config) {
    this._config = config;
    this._stocks = null;
    if (this.shadowRoot) return;
    this.attachShadow({ mode: "open" }).addEventListener("click", (event) => {
      const entityId = event.target.closest("ha-card")?.dataset.entity;
      if (entityId) this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    });
  }

  // Home Assistant sets this on a full-page view and removes the rounded corners there.
  set isPanel(panel) {
    this.toggleAttribute("panel", panel);
  }

  set hass(hass) {
    const chosen = this._config.entities?.length ? this._config.entities : null;
    const ids =
      chosen ??
      Object.values(hass.entities)
        .filter((entity) => entity.platform === "yahoo_stocks" && !entity.hidden)
        .map((entity) => entity.entity_id);
    const stocks = ids.map((id) => hass.states[id]).filter((stock) => stock?.attributes.chart);
    if (!chosen) stocks.sort((a, b) => a.attributes.change_percent - b.attributes.change_percent);
    if (stocks.length === this._stocks?.length && stocks.every((stock, i) => stock === this._stocks[i])) return;
    this._stocks = stocks;
    this._render(stocks, hass.locale.language);
  }

  _render(stocks, language) {
    const columns = this._config.columns ?? Math.min(3, stocks.length || 1);
    const narrow = this._config.columns ?? Math.min(2, columns);
    // One scale for all stocks, so equal heights mean equal moves.
    const values = stocks.flatMap((stock) => stock.attributes.chart);
    const high = Math.max(0.25, ...values);
    const range = high - Math.min(-0.25, ...values);
    const zero = high / range;
    const format = (digits, signDisplay) =>
      new Intl.NumberFormat(language, { minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay }).format;
    const price = format(2, "auto");
    const percent = format(1, "negative");
    const difference = format(2, "exceptZero");
    // Green above the dotted line, red below it. All boxes use the one in the first box.
    const sides = `
      <linearGradient id="sides" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="1">
        <stop offset="${zero}" stop-color="var(--up)"/><stop offset="${zero}" stop-color="var(--down)"/>
      </linearGradient>`;

    const box = ({ entity_id, state, attributes: { symbol, change, change_percent, chart } }, i) => {
      const down = change < 0 ? "down" : "";
      const line = curve(chart.map((value, step) => [step, (high - value) / range]));
      return `
        <ha-card data-entity="${entity_id}">
          <span>${symbol.replace("&", "&amp;")}</span>
          <span>$${price(state)}</span>
          <span class="percent ${down}">${percent(change_percent)}<small>%</small></span>
          <span class="change ${down}">${difference(change)}</span>
          <svg viewBox="0 0 ${STEPS - 1} 1" preserveAspectRatio="none">
            ${i ? "" : sides}
            ${line && `<path class="fill" d="${line}V${zero}H0Z"/><path class="line" d="${line}"/>`}
            <path class="zero" d="M0,${zero}H${STEPS - 1}"/>
          </svg>
        </ha-card>`;
    };
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <div class="grid" style="--columns: ${columns}; --narrow: ${narrow}">${stocks.map(box).join("")}</div>
      <div class="status">${this._status(stocks, language)}</div>`;
  }

  _status(stocks, language) {
    if (!stocks.length) return "No stocks found";
    const last = new Date(Math.max(...stocks.map((stock) => stock.attributes.regularMarketTime)) * 1000);
    const time = last.toLocaleTimeString(language, { hour: "numeric", minute: "2-digit" });
    if (stocks.some((stock) => stock.attributes.market_open)) return `Market open · ${time}`;
    const today = last.toDateString() === new Date().toDateString();
    const day = today ? "today" : last.toLocaleDateString(language, { weekday: "short", month: "short", day: "numeric" });
    return `Market closed · prices from ${day}, ${time}`;
  }

  getCardSize() {
    return 10;
  }

  getGridOptions() {
    return { columns: "full" };
  }

  static getStubConfig() {
    return {};
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "entities", selector: { entity: { multiple: true, filter: { integration: "yahoo_stocks", domain: "sensor" } } } },
        { name: "columns", selector: { number: { min: 1, max: 6, mode: "box" } } },
      ],
      computeLabel: ({ name }) => ({ entities: "Stocks (all if empty)", columns: "Columns" })[name],
    };
  }
}

customElements.define("yahoo-stocks-card", YahooStocksCard);
window.customCards = window.customCards || [];
window.customCards.push({
  type: "yahoo-stocks-card",
  name: "Yahoo Stocks",
  description: "Today's price and chart for each stock",
  preview: true,
});
