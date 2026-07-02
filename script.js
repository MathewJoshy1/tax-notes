// Smooth scroll + active pill
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      const topbar = document.querySelector('.topbar');
      const offset = (topbar ? topbar.offsetHeight : 0) + 16;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// Active nav pills on scroll
const sections = document.querySelectorAll('section[id]');
const pills = document.querySelectorAll('.nav-pill');
const bnItems = document.querySelectorAll('.bn-item');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY + 160 >= sec.offsetTop) current = sec.id;
  });
  pills.forEach(p => {
    p.classList.toggle('active', p.dataset.section === current);
  });
  bnItems.forEach(b => {
    b.classList.toggle('active', b.dataset.nav === current);
  });
}, { passive: true });

// SEARCH
const searchInput = document.getElementById('searchInput');
const countEl = document.getElementById('search-results-count');
const noResults = document.getElementById('no-results');
const allSections = document.querySelectorAll('section.section');

function stripHTML(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

// Store original HTML for each searchable element
const searchables = [];
document.querySelectorAll('.card, .tip-box, .solved, .rev-item, .card.memory, .card.template').forEach(el => {
  searchables.push({ el, original: el.innerHTML, text: stripHTML(el.innerHTML).toLowerCase() });
});

function highlightText(html, query) {
  if (!query) return html;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return html.replace(new RegExp(`(${escaped})`, 'gi'), '<mark>$1</mark>');
}

searchInput.addEventListener('input', function() {
  const q = this.value.trim().toLowerCase();

  // Restore all originals first
  searchables.forEach(s => { s.el.innerHTML = s.original; });

  if (!q) {
    allSections.forEach(s => s.classList.remove('hidden'));
    noResults.style.display = 'none';
    countEl.style.display = 'none';
    return;
  }

  let totalMatches = 0;
  allSections.forEach(sec => {
    const secSearchables = searchables.filter(s => sec.contains(s.el));
    let secHasMatch = false;
    secSearchables.forEach(s => {
      if (s.text.includes(q)) {
        s.el.innerHTML = highlightText(s.original, q);
        secHasMatch = true;
        totalMatches++;
      }
    });
    // Also check section title
    const title = sec.querySelector('.section-title');
    if (title && title.textContent.toLowerCase().includes(q)) secHasMatch = true;
    sec.classList.toggle('hidden', !secHasMatch);
  });

  noResults.style.display = totalMatches === 0 ? 'block' : 'none';
  countEl.style.display = 'block';
  countEl.textContent = totalMatches > 0 ? `${totalMatches} result${totalMatches > 1 ? 's' : ''} found` : '';
});

// ── CALCULATOR LOGIC ──

function fmt(n) {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

// Tab switcher
function switchTab(tab, el) {
  document.querySelectorAll('.calc-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.calc-panel').forEach(p => p.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('panel-' + tab).classList.add('active');
}

// ── TAX CALCULATOR ──
function calcTax() {
  const income = parseFloat(document.getElementById('taxIncome').value);
  const age = document.getElementById('taxAge').value;
  if (!income || income < 0) { alert('Enter a valid income amount'); return; }

  let slabs;
  if (age === 'below60') {
    slabs = [
      { floor: 0, ceil: 250000, rate: 0, label: 'NIL (₹0–2.5L)' },
      { floor: 250000, ceil: 500000, rate: 5, label: '5% (₹2.5L–5L)' },
      { floor: 500000, ceil: 1000000, rate: 20, label: '20% (₹5L–10L)' },
      { floor: 1000000, ceil: Infinity, rate: 30, label: '30% (above ₹10L)' },
    ];
  } else if (age === 'senior') {
    slabs = [
      { floor: 0, ceil: 300000, rate: 0, label: 'NIL (₹0–3L)' },
      { floor: 300000, ceil: 500000, rate: 5, label: '5% (₹3L–5L)' },
      { floor: 500000, ceil: 1000000, rate: 20, label: '20% (₹5L–10L)' },
      { floor: 1000000, ceil: Infinity, rate: 30, label: '30% (above ₹10L)' },
    ];
  } else {
    slabs = [
      { floor: 0, ceil: 500000, rate: 0, label: 'NIL (₹0–5L)' },
      { floor: 500000, ceil: 1000000, rate: 20, label: '20% (₹5L–10L)' },
      { floor: 1000000, ceil: Infinity, rate: 30, label: '30% (above ₹10L)' },
    ];
  }

  let totalTax = 0;
  const lines = [];
  const barSegs = [];
  const colors = ['#4361ee','#7209b7','#f72585','#f4a261'];

  slabs.forEach((slab, i) => {
    if (income <= slab.floor) return;
    const taxable = Math.min(income, slab.ceil === Infinity ? income : slab.ceil) - slab.floor;
    const tax = taxable * slab.rate / 100;
    if (slab.rate > 0 || taxable > 0) {
      lines.push({ label: slab.label, taxable, tax });
      barSegs.push({ pct: taxable / income * 100, color: colors[i % colors.length], label: slab.label, tax });
    }
    totalTax += tax;
  });

  // 87A rebate
  let rebate = 0;
  if (income <= 500000 && totalTax > 0) {
    rebate = Math.min(totalTax, 12500);
    totalTax -= rebate;
  }
  const cess = totalTax * 0.04;
  const grandTotal = totalTax + cess;

  // Render
  const linesEl = document.getElementById('taxLines');
  linesEl.innerHTML = lines.map(l =>
    `<div class="cr-line">${l.label}: ${fmt(l.taxable)} × ${l.tax === 0 ? '0%' : ''} = <strong style="color:#a5b4fc">${fmt(l.tax)}</strong></div>`
  ).join('') +
  (rebate > 0 ? `<div class="cr-line" style="color:#86efac">− 87A Rebate: ${fmt(rebate)}</div>` : '') +
  `<div class="cr-line">+ 4% Cess: ${fmt(cess)}</div>`;

  // Bar
  const bar = document.getElementById('slabBar');
  bar.innerHTML = barSegs.map(s =>
    `<div class="slab-bar-seg" style="width:${s.pct}%;background:${s.color};flex:${s.pct}"></div>`
  ).join('');
  document.getElementById('slabLegend').innerHTML = barSegs.map(s =>
    `<div class="slab-legend-item"><div class="slab-dot" style="background:${s.color}"></div>${s.label.split('(')[0].trim()}: ${fmt(s.tax)}</div>`
  ).join('');

  document.getElementById('taxTotal').textContent = `Total Tax = ${fmt(grandTotal)}`;
  document.getElementById('taxResult').classList.add('show');
}

// ── RESIDENTIAL DAYS CALCULATOR ──
const months = [
  { name: 'April', days: 30 }, { name: 'May', days: 31 }, { name: 'June', days: 30 },
  { name: 'July', days: 31 }, { name: 'August', days: 31 }, { name: 'September', days: 30 },
  { name: 'October', days: 31 }, { name: 'November', days: 30 }, { name: 'December', days: 31 },
  { name: 'January', days: 31 }, { name: 'February', days: 28 }, { name: 'March', days: 31 },
];

(function buildMonthGrid() {
  const grid = document.getElementById('monthGrid');
  if (!grid) return;
  grid.innerHTML = months.map((m, i) => `
    <div class="calc-field" style="margin-bottom:0">
      <label>${m.name} (max ${m.days})</label>
      <input type="number" id="m${i}" placeholder="0" min="0" max="${m.days}" inputmode="numeric">
    </div>
  `).join('');
})();

function calcDays() {
  let total = 0;
  const breakdown = [];
  months.forEach((m, i) => {
    const v = parseInt(document.getElementById('m' + i).value) || 0;
    const clamped = Math.min(v, m.days);
    if (clamped > 0) { breakdown.push(`${m.name}: ${clamped}`); total += clamped; }
  });

  let status, detail;
  if (total >= 182) {
    status = '✅ RESIDENT (Condition 1)';
    detail = `${total} days ≥ 182 → Condition 1 satisfied. Further check ROR/RBNOR based on past years.`;
  } else if (total >= 60) {
    status = '⚠️ Check Condition 2';
    detail = `${total} days < 182 but ≥ 60. Check if preceding 4 years total ≥ 365 days. If yes → Resident. If no → Non-Resident.`;
  } else {
    status = '❌ NON-RESIDENT';
    detail = `${total} days < 60 → Neither condition can be fulfilled → Non-Resident.`;
  }

  document.getElementById('daysLines').innerHTML =
    breakdown.map(b => `<div class="cr-line">${b}</div>`).join('') +
    `<div class="cr-line" style="margin-top:8px;color:#a5b4fc;font-weight:600">Total: ${total} days in India</div>` +
    `<div class="cr-line" style="margin-top:6px;color:rgba(255,255,255,0.7)">${detail}</div>`;
  document.getElementById('daysTotal').textContent = status;
  document.getElementById('daysResult').classList.add('show');
}

// ── TDS CALCULATOR ──
function updateTdsRate() {
  const sel = document.getElementById('tdsType').value;
  document.getElementById('customRateField').style.display = sel === 'custom' ? 'block' : 'none';
}

function calcTds() {
  const gross = parseFloat(document.getElementById('tdsGross').value);
  const typeVal = document.getElementById('tdsType').value;
  const rate = typeVal === 'custom'
    ? parseFloat(document.getElementById('customRate').value)
    : parseFloat(typeVal);

  if (!gross || gross < 0) { alert('Enter a valid gross amount'); return; }
  if (isNaN(rate) || rate < 0 || rate > 100) { alert('Enter a valid TDS rate'); return; }

  const tds = gross * rate / 100;
  const net = gross - tds;

  document.getElementById('tdsLines').innerHTML = `
    <div class="cr-line">Gross Amount: <strong style="color:#a5b4fc">${fmt(gross)}</strong></div>
    <div class="cr-line">TDS Rate: ${rate}%</div>
    <div class="cr-line">TDS Deducted: <strong style="color:#f87171">${fmt(tds)}</strong></div>
    <div class="cr-line">Net Amount Received: <strong style="color:#86efac">${fmt(net)}</strong></div>
    <div class="cr-line" style="margin-top:8px;font-size:11px;color:rgba(255,255,255,0.5)">Reverse check: Net ÷ (1−${rate/100}) = ${fmt(net / (1 - rate/100))}</div>
  `;
  document.getElementById('tdsTotal').textContent = `Net received = ${fmt(net)}`;
  document.getElementById('tdsResult').classList.add('show');
}

// ── ADVANCE TAX CALCULATOR ──
function calcAdv() {
  const annualTax = parseFloat(document.getElementById('advTax').value) || 0;
  const tdsDeducted = parseFloat(document.getElementById('advTds').value) || 0;
  const netTax = annualTax - tdsDeducted;

  if (annualTax <= 0) { alert('Enter a valid estimated tax amount'); return; }

  const installments = [
    { label: '1st — On or before June 15', pct: 15, date: 'Jun 15' },
    { label: '2nd — On or before Sep 15', pct: 45, date: 'Sep 15' },
    { label: '3rd — On or before Dec 15', pct: 75, date: 'Dec 15' },
    { label: '4th — On or before Mar 15', pct: 100, date: 'Mar 15' },
  ];

  if (netTax < 10000) {
    document.getElementById('advLines').innerHTML = `
      <div class="cr-line">Estimated Tax: ${fmt(annualTax)}</div>
      <div class="cr-line">Less TDS: ${fmt(tdsDeducted)}</div>
      <div class="cr-line">Net Tax: ${fmt(netTax)}</div>
      <div class="cr-line" style="color:#86efac;margin-top:8px">Net tax < ₹10,000 → <strong>No advance tax payable!</strong></div>
    `;
    document.getElementById('advTotal').textContent = 'Advance Tax: NIL';
  } else {
    let cumPaid = 0;
    const rows = installments.map(ins => {
      const cumAmt = netTax * ins.pct / 100;
      const thisPay = cumAmt - cumPaid;
      cumPaid = cumAmt;
      return `<div class="cr-line">${ins.label}: <strong style="color:#a5b4fc">${fmt(thisPay)}</strong> (cumulative ${ins.pct}% = ${fmt(cumAmt)})</div>`;
    }).join('');
    document.getElementById('advLines').innerHTML = `
      <div class="cr-line">Estimated Tax: ${fmt(annualTax)}</div>
      <div class="cr-line">Less TDS: ${fmt(tdsDeducted)}</div>
      <div class="cr-line" style="margin-bottom:10px">Net Tax for Advance: <strong style="color:#a5b4fc">${fmt(netTax)}</strong></div>
      ${rows}
    `;
    document.getElementById('advTotal').textContent = `Total Advance Tax = ${fmt(netTax)}`;
  }
  document.getElementById('advResult').classList.add('show');
}

// ── THEME TOGGLE ──
const themeToggle = document.getElementById('themeToggle');
const currentTheme = localStorage.getItem('theme');

if (currentTheme) {
  document.documentElement.setAttribute('data-theme', currentTheme);
  if (currentTheme === 'dark') {
    themeToggle.textContent = '☀️';
  }
}

themeToggle.addEventListener('click', function() {
  let theme = document.documentElement.getAttribute('data-theme');
  if (theme === 'dark') {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('theme', 'light');
    themeToggle.textContent = '🌙';
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
    themeToggle.textContent = '☀️';
  }
});

// ── MY NOTES ──
const myNotesInput = document.getElementById('myNotesInput');
const savedNotes = localStorage.getItem('my_income_tax_notes');

if (savedNotes) {
  myNotesInput.value = savedNotes;
}

function saveMyNotes() {
  const notes = myNotesInput.value;
  localStorage.setItem('my_income_tax_notes', notes);
  const statusEl = document.getElementById('saveNotesStatus');
  statusEl.textContent = 'Notes saved successfully!';
  setTimeout(() => {
    statusEl.textContent = '';
  }, 2000);
}