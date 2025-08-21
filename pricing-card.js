class PricingCard extends HTMLElement {
  static get observedAttributes() {
    return ["title", "price", "features", "cta-label"];
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.handleCtaClick = this.handleCtaClick.bind(this);
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  parseFeatures() {
    const rawFeatures = this.getAttribute("features");
    if (!rawFeatures) return [];

    try {
      const parsed = JSON.parse(rawFeatures);
      if (Array.isArray(parsed)) {
        return parsed.map(String);
      }
    } catch (err) {
      /* fall through to comma-separated parsing */
    }

    return rawFeatures
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  handleCtaClick() {
    const title = this.getAttribute("title") || "";
    this.dispatchEvent(
      new CustomEvent("start-trial", {
        bubbles: true,
        composed: true,
        detail: { title },
      })
    );
  }

  escapeHtml(unsafe) {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return String(unsafe).replace(/[&<>"']/g, (m) => map[m]);
  }

  escapeAttr(unsafe) {
    return this.escapeHtml(unsafe);
  }

  render() {
    if (!this.shadowRoot) return;

    const title = this.getAttribute("title") || "";
    const price = this.getAttribute("price") || "";
    const ctaLabel = this.getAttribute("cta-label") || "Start Trial";
    const features = this.parseFeatures();

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; }
        .card {
          max-width: 360px;
          width: 100%;
          margin: 16px auto;
          background-color: #ffffff;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
          border-radius: 12px;
          padding: 16px 20px;
          box-sizing: border-box;
          text-align: left;
          font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
        }
        .title {
          font-size: 22px;
          font-weight: 700;
          margin: 0 0 8px 0;
        }
        .price {
          font-size: 18px;
          color: #16a34a;
          margin: 0 0 12px 0;
        }
        .features {
          list-style: none;
          padding: 0;
          margin: 12px 0;
        }
        .features li {
          padding: 8px 0;
          border-bottom: 1px solid #eee;
        }
        .features li:last-child {
          border-bottom: 0;
        }
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: #2563eb;
          color: #ffffff;
          padding: 10px 16px;
          border: none;
          border-radius: 8px;
          margin-top: 12px;
          cursor: pointer;
          font-weight: 600;
        }
        .btn:hover {
          background: #1e40af;
        }
        .btn:focus-visible {
          outline: 3px solid #93c5fd;
          outline-offset: 2px;
        }
        @media (min-width: 480px) {
          .card { padding: 20px 24px; }
        }
      </style>
      <article class="card" role="group" aria-label="${this.escapeAttr(title)} plan">
        <h2 class="title">${this.escapeHtml(title)}</h2>
        <p class="price">${this.escapeHtml(price)}</p>
        <ul class="features">
          ${features.map((f) => `<li>${this.escapeHtml(f)}</li>`).join("")}
        </ul>
        <button class="btn" type="button">${this.escapeHtml(ctaLabel)}</button>
      </article>
    `;

    const button = this.shadowRoot.querySelector(".btn");
    if (button) {
      button.removeEventListener("click", this.handleCtaClick);
      button.addEventListener("click", this.handleCtaClick);
    }
  }
}

customElements.define("pricing-card", PricingCard); 