/* TODO:
****JavaScript

-HTML DOM manipulation
-Changing the content of elements
-Adding event handlers such as onclick, oninput and onmouseover, etc
-Form validation

-Interactive effects:
Showing and hiding elements based on user actions (e.g., creating a dynamic to-do list).
*/


const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

// Creates an element with some text and adds it inside a parent
function create(tag, parent, text = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.appendChild(el);
  return el;
}

/* ---------- Navigation ---------- */
const navbar = $('#navbar');
const menu = $('#navbarNav');
const toggle = $('#navToggle');
const navLinks = $$('.click-scroll');

// Open / close the mobile menu
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
}
toggle.onclick = () => setMenu(!menu.classList.contains('open'));
menu.querySelectorAll('a').forEach(link => link.onclick = () => setMenu(false));

// Stop the sticky navbar from covering the top of each section
$$('main section').forEach(s => s.style.scrollMarginTop = navbar.offsetHeight + 'px');

// Sticky navbar and highlighting the current section
window.onscroll = () => {
  navbar.classList.toggle('sticky', window.scrollY > 50);

  let current = navLinks[0];
  navLinks.forEach(link => {
    const section = $(link.getAttribute('href'));
    if (section.getBoundingClientRect().top <= navbar.offsetHeight + 40) current = link;
  });
  navLinks.forEach(link => link.classList.toggle('active', link === current));
};
window.onscroll();

/* ---------- Contact tabs (show / hide) ---------- */
const tabs = $$('[data-tab-target]');
tabs.forEach(tab => tab.onclick = () => {
  tabs.forEach(other => {
    const active = other === tab;
    const pane = $(other.dataset.tabTarget);
    other.classList.toggle('active', active);
    other.setAttribute('aria-selected', active);
    pane.classList.toggle('active', active);
    pane.classList.toggle('show', active);
  });
});

/* ---------- "My festival plan" (dynamic to-do list) ---------- */
const scheduleBox = $('.schedule-section .col');

const showButton = create('button', scheduleBox, 'Show my plan');
showButton.type = 'button';
showButton.className = 'btn custom-btn';
showButton.style.marginTop = '24px';

const plan = create('div', scheduleBox);
plan.className = 'custom-form';
plan.hidden = true;
plan.style.cssText = 'max-width:500px; margin:24px auto 0; color:white';

const count = create('p', plan);
count.style.color = 'white';
const planForm = create('form', plan);
const planInput = create('input', planForm);
planInput.className = 'form-control';
planInput.placeholder = 'Add something to do, then press Enter';
const list = create('ul', plan);
list.style.cssText = 'list-style:none; padding:0';

function showPlan(show) {
  plan.hidden = !show;
  showButton.textContent = show ? 'Hide my plan' : 'Show my plan';
}
showButton.onclick = () => showPlan(plan.hidden);

function updateCount() {
  count.textContent = `Things in your plan: ${list.children.length}`;
}
updateCount();

function addToPlan(text) {
  const item = create('li', list);
  item.style.cssText = 'display:flex; justify-content:space-between; gap:12px; margin-bottom:8px';

  const label = create('span', item, text);
  label.style.cursor = 'pointer';
  label.onclick = () => {   // click to mark as done
    label.style.textDecoration = label.style.textDecoration ? '' : 'line-through';
  };

  const remove = create('button', item, 'Remove');
  remove.type = 'button';
  remove.onclick = () => {
    item.remove();
    updateCount();
  };
  updateCount();
}

planForm.onsubmit = event => {
  event.preventDefault();
  const text = planInput.value.trim();
  if (text) addToPlan(text);
  planInput.value = '';
};

// Click an event in the schedule to add it to the plan
$$('.schedule-table td').forEach(cell => {
  const title = cell.querySelector('h3');
  if (!title) return;

  cell.style.cursor = 'pointer';
  cell.title = 'Click to add to your plan';
  cell.onmouseover = () => cell.style.boxShadow = 'inset 0 0 0 4px #F8CB2E';
  cell.onmouseout = () => cell.style.boxShadow = '';
  cell.onclick = () => {
    const day = cell.parentElement.querySelector('th').textContent;
    addToPlan(`${day}: ${title.textContent}`);
    showPlan(true);
  };
});

/* ---------- Pricing ---------- */
// Hover effect, and "Buy Ticket" pre-selects that ticket type
$$('.pricing-thumb').forEach((card, index) => {
  card.onmouseover = () => card.style.backgroundColor = 'white';
  card.onmouseout = () => card.style.backgroundColor = '';
  card.querySelector('a').onclick = () => {
    $$('[name="TicketForm"]')[index].checked = true;
    updateSummary();
  };
});

/* ---------- Ticket form extras ---------- */
const ticketForm = $('.ticket-form');
const phone = $('#ticket-form-phone');
const quantity = $('#ticket-form-number');

phone.onfocus = () => { if (!phone.value) phone.value = '+355 '; };
phone.onblur = () => { if (phone.value.trim() === '+355') phone.value = ''; };
phone.oninput = () => { phone.value = phone.value.replace('+355 +355', '+355'); }; // avoid a doubled prefix

// Live summary of the order
const summary = create('p', ticketForm.querySelector('.ticket-form-body'));
ticketForm.querySelector('.form-actions').before(summary);

function updateSummary() {
  const type = ticketForm.querySelector('[name="TicketForm"]:checked');
  summary.textContent = type && quantity.value > 0
    ? `Your order: ${quantity.value} x ${type.labels[0].textContent.trim()}`
    : '';
}
ticketForm.oninput = updateSummary;

/* ---------- Form validation ---------- */
// Each rule returns true when the value is correct
const isEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const rules = {
  'contact-name': [v => v.length >= 2, 'Enter your full name'],
  'contact-email': [isEmail, 'Enter a valid email, like name@example.com'],
  'contact-company': [v => v !== '', 'Enter your company'],
  'ticket-form-name': [v => v.length >= 2, 'Enter your full name'],
  'ticket-form-email': [isEmail, 'Enter a valid email, like name@example.com'],
  'ticket-form-phone': [v => v !== '' && phone.validity.valid, 'Enter a valid phone number'],   // uses the HTML pattern
  'ticket-form-number': [v => Number.isInteger(Number(v)) && v >= 1 && v <= 10, 'Choose from 1 to 10 tickets']
};

// Shows or hides the red message under a field
function showError(element, message) {
  let error = element.nextElementSibling;
  if (!error || !error.classList.contains('error')) {
    error = document.createElement('small');
    error.className = 'error';
    error.style.cssText = 'display:block; color:#c01f27; margin:-16px 0 16px';
    element.after(error);
  }
  error.textContent = message;
  error.hidden = !message;
}

function checkField(field) {
  const [isValid, message] = rules[field.id];
  const ok = isValid(field.value.trim());
  field.style.borderColor = ok ? '' : '#c01f27';
  showError(field, ok ? '' : message);
  return ok;
}

[$('.contact-form'), ticketForm].forEach(form => {
  form.noValidate = true; // use our messages instead of the browser's
  const fields = [...form.querySelectorAll('input, textarea')].filter(f => rules[f.id]);

  // Once a field shows an error, re-check it while the person types
  fields.forEach(field => field.addEventListener('input', () => {
    if (field.style.borderColor) checkField(field);
  }));

  form.onsubmit = event => {
    event.preventDefault();
    // map (not every) so that all errors show at once
    let valid = fields.map(checkField).every(Boolean);

    if (form === ticketForm) {
      const chosen = form.querySelector('[name="TicketForm"]:checked');
      showError(form.querySelector('.ticket-type-row'), chosen ? '' : 'Choose a ticket type');
      valid = valid && chosen !== null;
    }
    if (!valid) return;

    // Demo only: nothing is really sent
    const button = form.querySelector('[type="submit"]');
    const original = button.textContent;
    button.textContent = 'Sent!';
    button.disabled = true;
    setTimeout(() => {
      button.textContent = original;
      button.disabled = false;
      form.reset();
      updateSummary();
    }, 1200);
  };
});