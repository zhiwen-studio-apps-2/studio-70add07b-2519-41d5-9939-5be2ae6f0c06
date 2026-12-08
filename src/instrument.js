/**
 * @typedef {Object} Instrument
 * @property {string} ticker  Upper-case ticker symbol
 * @property {string} name    Display name (may be empty)
 * @property {string} isin    ISIN (may be empty)
 * @property {string} bbg     Bloomberg id (may be empty)
 */

const TICKER_RE = /^[A-Za-z0-9.\-]{1,12}$/;

/**
 * Validate and normalise a ticker typed by the user.
 * @param {unknown} value
 * @returns {string|null} upper-case ticker or null when invalid
 */
export function parseTicker(value) {
  if (typeof value !== 'string') return null;
  const t = value.trim();
  return TICKER_RE.test(t) ? t.toUpperCase() : null;
}

/**
 * Convert an untrusted FDC3 instrument context into an Instrument.
 * @param {any} context
 * @returns {Instrument|null}
 */
export function instrumentFromContext(context) {
  if (!context || context.type !== 'fdc3.instrument' || !context.id) return null;
  const ticker = parseTicker(context.id.ticker);
  if (!ticker) return null;
  const str = (v) => (typeof v === 'string' ? v.trim().slice(0, 80) : '');
  return {
    ticker,
    name: str(context.name),
    isin: str(context.id.ISIN),
    bbg: str(context.id.BBG),
  };
}
