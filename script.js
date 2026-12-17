/* ============================================================
   ДИКИЙ ТУР — данные и логика сайта
   Даты городов без отметки в афише («77») добавлены вручную.
   Чтобы изменить дату/площадку — поправь объект в массиве TOUR.
   ============================================================ */

const TOUR = [
  // Афиша — ноябрь
  { d: '12.11', y: 2026, m: 11, city: 'Уфа',              venue: 'Дом печати' },
  { d: '14.11', y: 2026, m: 11, city: 'Самара',           venue: 'Сигнал' },
  { d: '16.11', y: 2026, m: 11, city: 'Саратов',          venue: 'База' },
  { d: '17.11', y: 2026, m: 11, city: 'Культура',         venue: 'Культура' },
  { d: '18.11', y: 2026, m: 11, city: 'Краснодар',        venue: 'SCSTREBBERY' },
  { d: '19.11', y: 2026, m: 11, city: 'Ростов',           venue: 'Родья' },
  { d: '20.11', y: 2026, m: 11, city: 'Воронеж',          venue: 'Клуб 12' },
  { d: '21.11', y: 2026, m: 11, city: 'Липецк',           venue: 'Мегаполис' },
  { d: '26.11', y: 2026, m: 11, city: 'Владимир',         venue: 'Цех' },
  { d: '27.11', y: 2026, m: 11, city: 'Ярославль',        venue: 'Даже да' },
  { d: '28.11', y: 2026, m: 11, city: 'Нижний Новгород',  venue: 'Премьера' },
  { d: '29.11', y: 2026, m: 11, city: 'Казань',           venue: 'Werk' },
  // Афиша — декабрь
  { d: '01.12', y: 2026, m: 12, city: 'Пенза',            venue: 'Rock Cafe' },
  { d: '02.12', y: 2026, m: 12, city: 'Рязань',           venue: 'Цех' },
  { d: '03.12', y: 2026, m: 12, city: 'Тула',             venue: 'M2' },
  // Бывшие «77» — даты и площадки назначены
  { d: '05.12', y: 2026, m: 12, city: 'Владивосток',      venue: 'ДК им. Ленина' },
  { d: '07.12', y: 2026, m: 12, city: 'Хабаровск',        venue: 'ДК им. Ленина' },
  { d: '09.12', y: 2026, m: 12, city: 'Благовещенск',     venue: 'ДК «Строитель»' },
  { d: '11.12', y: 2026, m: 12, city: 'Иркутск',          venue: 'Soprano', basePrice: 17.2 },
  { d: '13.12', y: 2026, m: 12, city: 'Красноярск',       venue: 'ДК им. Маяковского' },
  { d: '15.12', y: 2026, m: 12, city: 'Кемерово',         venue: 'ДК «Химик»' },
  { d: '17.12', y: 2026, m: 12, city: 'Барнаул',          venue: 'ДК «Родина»' },
  { d: '19.12', y: 2026, m: 12, city: 'Новосибирск',      venue: 'Rock City' },
  { d: '12.01', y: 2027, m: 1,  city: 'Омск',             venue: 'ДК им. Ленина' },
  { d: '14.01', y: 2027, m: 1,  city: 'Тюмень',           venue: 'ДК «Нефтяник»' },
  { d: '16.01', y: 2027, m: 1,  city: 'Томск',            venue: 'ДК «Советский»' },
  { d: '18.01', y: 2027, m: 1,  city: 'Челябинск',        venue: 'ДК им. Курчатова' },
  { d: '20.01', y: 2027, m: 1,  city: 'Екатеринбург',     venue: 'Tele-Club' },
  // Финал
  { d: '12.02', y: 2027, m: 2,  city: 'Москва',           venue: 'Adrenaline Stadium', hl: true },
  { d: '14.02', y: 2027, m: 2,  city: 'Санкт-Петербург',  venue: 'А2 Green Concert', hl: true },
  // 2028
  { d: '01.01', y: 2028, m: 1,  city: 'Мегет',            venue: 'PROBOX' },
];

const PRICES = {
  standart: 1500,
  vip: 2500,
  meetgreet: 5000,
  backstage: 20000,
};

/*Per-city base price (e.g. Irkutsk) and a shared price formatter*/
function basePriceOf(show) {
  return show && show.basePrice != null ? show.basePrice : PRICES.standart;
}

function priceFor(type) {
  return type === 'standart' ? basePriceOf(currentShow) : PRICES[type];
}

function formatPrice(value) {
  const hasKopecks = Math.abs(value % 1) > 0.001;
  return value.toLocaleString('ru-RU', {
    minimumFractionDigits: hasKopecks ? 2 : 0,
    maximumFractionDigits: 2,
  }) + ' ₽';
}

const cardsEl = document.getElementById('cards');
const emptyEl = document.getElementById('empty');
const filtersEl = document.getElementById('filters');
const searchEl = document.getElementById('search');
const modal = document.getElementById('ticketModal');
const modalCity = document.getElementById('modalCity');
const modalMeta = document.getElementById('modalMeta');
const modalClose = document.getElementById('modalClose');
const form = document.getElementById('ticketForm');
const typeEl = document.getElementById('ticketType');
const qtyEl = document.getElementById('ticketQty');
const totalEl = document.getElementById('totalSum');
const toastEl = document.getElementById('toast');

let activeMonth = 'all';
let query = '';
let currentShow = null;
let toastTimer;

/* ----------Rendering---------- */
function render() {
  const list = TOUR.map((show, id) => ({ ...show, id })).filter((show) => {
    const monthOk = activeMonth === 'all' || String(show.m) === activeMonth;
    const text = `${show.city} ${show.venue} ${show.d}`.toLowerCase();
    return monthOk && text.includes(query);
  });

  cardsEl.innerHTML = list.map((show, i) => `
    <article class="card ${show.hl ? 'card--hl' : ''}" style="animation-delay:${Math.min(i * 18, 400)}ms">
      <div class="card__top">
        <div class="card__date">${show.d}</div>
        <span class="card__tag">${show.hl ? 'ФИНАЛ' : 'БИЛЕТЫ'}</span>
      </div>
      <div class="card__body">
        <h3 class="card__city">${show.city}</h3>
        <p class="card__venue">${show.venue}</p>
        <div class="card__extra">
          <span class="card__price">БИЛЕТЫ ОТ ${formatPrice(basePriceOf(show))}</span>
          <span class="card__spark" aria-hidden="true">✳</span>
        </div>
      </div>
      <button class="card__buy" type="button" data-id="${show.id}">
        <span>КУПИТЬ БИЛЕТ</span><span aria-hidden="true">↗</span>
      </button>
    </article>
  `).join('');

  emptyEl.hidden = list.length > 0;
}

/* ----------Filters & search---------- */
filtersEl.addEventListener('click', (event) => {
  const btn = event.target.closest('.filter');
  if (!btn) return;
  activeMonth = btn.dataset.month;
  filtersEl.querySelectorAll('.filter').forEach((el) => el.classList.toggle('is-active', el === btn));
  render();
});

searchEl.addEventListener('input', () => {
  query = searchEl.value.trim().toLowerCase();
  render();
});

/* ----------Modal---------- */
cardsEl.addEventListener('click', (event) => {
  const btn = event.target.closest('.card__buy');
  if (!btn) return;
  currentShow = TOUR[Number(btn.dataset.id)];
  modalCity.textContent = currentShow.city;
  modalMeta.textContent = `${currentShow.d} · ${currentShow.venue}`;
  document.querySelector('#ticketType option[value="standart"]').textContent =
    `Стандарт — ${formatPrice(basePriceOf(currentShow))}`;
  form.reset();
  qtyEl.value = 1;
  updateTotal();
  modal.showModal();
});

modalClose.addEventListener('click', () => modal.close());
modal.addEventListener('click', (event) => {
  if (event.target === modal) modal.close();
});

/* ----------Total---------- */
function updateTotal() {
  const qty = Math.max(1, Number(qtyEl.value) || 1);
  const sum = priceFor(typeEl.value) * qty;
  totalEl.textContent = formatPrice(sum);
}

typeEl.addEventListener('change', updateTotal);
qtyEl.addEventListener('input', updateTotal);

/* ----------Order (demo)---------- */
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const order = {
    id: Date.now(),
    city: currentShow.city,
    date: currentShow.d,
    venue: currentShow.venue,
    type: typeEl.value,
    qty: Math.max(1, Number(qtyEl.value) || 1),
    total: priceFor(typeEl.value) * Math.max(1, Number(qtyEl.value) || 1),
    name: form.elements.name.value.trim(),
    phone: form.elements.phone.value.trim(),
    email: form.elements.email.value.trim(),
  };

  try {
    const saved = JSON.parse(localStorage.getItem('dikiy_tour_orders') || '[]');
    saved.push(order);
    localStorage.setItem('dikiy_tour_orders', JSON.stringify(saved));
  } catch (err) {
    console.warn('Не удалось сохранить заказ:', err);
  }

  modal.close();
  showToast(`Заявка на ${order.qty} бил. в ${order.city} принята! Мы свяжемся с тобой.`);
});

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 5000);
}

/* ----------Theme---------- */
const themeToggle = document.getElementById('themeToggle');

function syncThemeLabel() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  themeToggle.setAttribute('aria-label', isDark ? 'Переключить на светлую тему' : 'Переключить на тёмную тему');
  themeToggle.title = isDark ? 'Светлая тема' : 'Тёмная тема';
}

syncThemeLabel();

themeToggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('dikiy_tour_theme', next); } catch (err) { /* storage may be disabled */ }
  syncThemeLabel();
});

/* ----------Init---------- */
render();
