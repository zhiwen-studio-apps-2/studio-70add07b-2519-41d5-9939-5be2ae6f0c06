import { instrumentFromContext } from './instrument.js';

/**
 * Register FDC3 listeners. Must run at init, before any async work.
 * @param {(inst: import('./instrument.js').Instrument) => void} onInstrument
 */
export function initFdc3(onInstrument) {
  if (typeof window.fdc3 === 'undefined') return;

  const handle = (context) => {
    try {
      const inst = instrumentFromContext(context);
      if (inst) onInstrument(inst);
    } catch {
      // inner catch: callback errors are not caught by registration try/catch
    }
  };

  try {
    window.fdc3.addContextListener('fdc3.instrument', handle);
  } catch {
    // widget stays usable without interop
  }
  try {
    window.fdc3.addIntentListener('ViewChart', handle);
  } catch {}
}

/**
 * Broadcast an instrument. Call only from direct user actions.
 * @param {import('./instrument.js').Instrument} inst
 */
export function broadcastInstrument(inst) {
  if (typeof window.fdc3 === 'undefined') return;
  try {
    window.fdc3.broadcast(toContext(inst));
  } catch {}
}

/**
 * Ask the platform to open a chart for the instrument.
 * @param {import('./instrument.js').Instrument} inst
 * @returns {Promise<boolean>} true when the intent was raised
 */
export async function raiseViewChart(inst) {
  if (typeof window.fdc3 === 'undefined') return false;
  try {
    await window.fdc3.raiseIntent('ViewChart', toContext(inst));
    return true;
  } catch {
    return false;
  }
}

function toContext(inst) {
  /** @type {Record<string,string>} */
  const id = { ticker: inst.ticker };
  if (inst.isin) id.ISIN = inst.isin;
  if (inst.bbg) id.BBG = inst.bbg;
  const ctx = { type: 'fdc3.instrument', id };
  if (inst.name) ctx.name = inst.name;
  return ctx;
}
