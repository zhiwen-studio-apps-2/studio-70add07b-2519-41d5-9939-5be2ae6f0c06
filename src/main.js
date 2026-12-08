import './styles.css';
import { parseTicker } from './instrument.js';
import { initFdc3, broadcastInstrument, raiseViewChart } from './fdc3.js';

const $ = (id) => document.getElementById(id);

const panels = {
  loading: $('state-loading'),
  empty: $('state-empty'),
  error: $('state-error'),
  data: $('state-data'),
};

/** @type {import('./instrument.js').Instrument|null} */
let current = null;

function showState(state) {
  Object.entries(panels).forEach(([key, el]) => {
    el.classList.toggle('is-visible', key === state);
  });
}

function render(inst) {
  $('d-ticker').textContent = inst.ticker;
  $('d-name').textContent = inst.name;
  const ids = $('d-ids');
  ids.replaceChildren();
  [['ISIN', inst.isin], ['BBG', inst.bbg]].forEach(([label, value]) => {
    if (!value) return;
    const row = document.createElement('div');
    row.className = 'id-row';
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    row.append(dt, dd);
    ids.append(row);
  });
}

/** Apply an instrument without broadcasting (used for incoming context). */
function setInstrument(inst, linked) {
  if (current && current.ticker === inst.ticker) return; // duplicate guard
  current = inst;
  render(inst);
  showState('data');
  if (linked) $('link-badge').textContent = 'Linked';
}

function showError(message) {
  $('error-msg').textContent = message;
  showState('error');
}

showState('loading');
initFdc3((inst) => setInstrument(inst, true)); // register before any async work

$('ticker-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const ticker = parseTicker($('ticker-input').value);
  if (!ticker) {
    $('form-hint').textContent = 'Use 1\u201312 letters, digits, dots or dashes.';
    return;
  }
  $('form-hint').textContent = '';
  $('ticker-input').value = '';
  const inst = { ticker, name: '', isin: '', bbg: '' };
  current = null;
  setInstrument(inst, false);
  broadcastInstrument(inst); // user action only
});

$('btn-chart').addEventListener('click', async () => {
  if (!current) return;
  const ok = await raiseViewChart(current);
  if (!ok) showError('No chart app could be opened for this instrument.');
});

$('btn-clear').addEventListener('click', () => {
  current = null;
  showState('empty');
  $('ticker-input').focus();
});

$('error-retry').addEventListener('click', () => {
  showState(current ? 'data' : 'empty');
});

// Initial state once listeners are registered.
showState('empty');
