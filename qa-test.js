/* PartyKit QA — headless jsdom, no external resources.
   Ground truth (verified by hand, 28 Nov 2026; VM date is 28 Nov 2026):
   - Party: Christmas House Party, Fri 25 Dec 2026, 7:00 PM, Home, BTM Layout.
     27 days to go from 28 Nov (floor of remaining full days).
   - Guests: 7 invited; going 4 (Arjun +1, Nikhil, Sneha, Adil), maybe 2, no 1.
     Headcount incl. host = 6 people (2 veg, 4 non-veg, 1 plus-one).
   - Calculator defaults (6 people, 4 h, 33% veg): snacks 1.5 kg
     (0.5 kg veg, 1.0 kg non-veg), drinks 9.0 L (soft 5.4 L = 3x2 L,
     water 3.6 L = 2x2 L), ice 3.0 kg, cups 12, cost Rs 1,260.
   - Budget: planned 7,000 (3200+1500+1200+500+600), spent 2,700
     (1800+0+650+0+250), left 5,300, 34% of 8,000, per head 450 / 1,167.
     Ring dashoffset = 289*(1-2700/8000) = 191.5.
   - Tasks: 12 total (5 before, 7 day), 3 done, all 3 in day-before.
   - Games 6, vibes 4, guides 6.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  const msg = e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message;
  if (/Could not load|getContext|Not implemented/.test(msg)) return;
  errors.push('jsdomError: ' + msg);
});
vc.on('error', e => errors.push('console.error: ' + (e && e.message ? e.message : e)));

let pass = 0, fail = 0;
function ok(cond, label) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + label); }
}
function eq(a, b, label) { ok(a === b, label + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }
function txt(id) { const el = document.getElementById(id); return el ? el.textContent.trim() : null; }

const dom = new JSDOM(html, {
  url: 'https://abhiramunni.github.io/partykit/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc
});
const { window } = dom;
const { document } = window;
const PK = window.PartyKit;

/* --- structure --- */
ok(!/@@NEXT@@/.test(html), 'no @@NEXT@@ markers');
ok(!/\{\{HERO_IMG\}\}|\{\{FLATLAY_IMG\}\}/.test(html), 'no image placeholders');
eq((html.match(/data:image\/webp;base64/g) || []).length, 2, '2 embedded images');
ok(html.trimEnd().endsWith('</html>'), 'ends with </html>');
eq((html.match(/<style>/g) || []).length, 1, 'one <style>');
eq((html.match(/<script>/g) || []).length, 1, 'one <script>');
ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u.test(html), 'no pictographic emoji in source');
ok(!/[✓✕✔⚠♪★☆]/.test(html), 'no dingbat glyphs in source');
ok(!/astonishing/.test(html), 'no stray typo word');
ok(html.indexOf('/[&<>"]/g') !== -1, 'esc regex present');
ok(html.indexOf('/[&<>"/]/g') === -1, 'no corrupted esc regex');
ok(!!PK, 'window.PartyKit exposed');

/* --- party + countdown --- */
eq(txt('partyName'), 'Christmas House Party', 'party name');
eq(txt('partyWhen'), 'Friday, 25 December 2026 · 7:00 PM · Home, BTM Layout', 'party when line');
eq(txt('cdDays'), '27', 'countdown days = 27');
eq(txt('partyBadge'), '27 days to go', 'badge days to go');
ok(/6 confirmed guests/.test(txt('countLine')), 'count line mentions 6 guests');

/* --- stats --- */
eq(txt('statGuests'), '6', 'stat guests 6');
eq(txt('statGuestsSub'), '4 going · 2 maybe · 1 can’t', 'stat guests sub');
eq(txt('statBudget'), '₹2,700', 'stat budget spent');
eq(txt('statTasks'), '3 / 12', 'stat tasks 3/12');
eq(txt('statPerHead'), '₹450', 'stat per head 450');
eq(txt('statPerHeadSub'), '₹1,167 planned per head', 'stat per head sub');

/* --- guests --- */
eq(txt('hcTotal'), '6', 'headcount total 6');
eq(txt('hcVeg'), '2 veg', 'headcount veg 2');
eq(txt('hcNonveg'), '4 non-veg', 'headcount non-veg 4');
eq(txt('hcPlus'), '1 plus-one', 'headcount plus-one 1');
eq(document.querySelectorAll('#guestGrid .guest').length, 7, '7 guest cards');
eq(PK.state.guests.length, 7, 'state has 7 guests');

/* --- calculator defaults --- */
eq(txt('qtySnack'), '1.5 kg', 'snacks 1.5 kg');
eq(txt('qtySnackSub'), '0.5 kg veg · 1.0 kg non-veg', 'snack split');
eq(txt('qtySoft'), '5.4 L', 'soft drinks 5.4 L');
eq(txt('qtyWater'), '3.6 L', 'water 3.6 L');
eq(txt('qtyIce'), '3.0 kg', 'ice 3.0 kg');
eq(txt('qtyCups'), '12 each', 'cups 12');
eq(txt('calcCost'), '₹1,260', 'calc cost 1260');
eq(document.querySelectorAll('#shopList li').length, 7, 'shopping list 7 items');
ok(document.body.textContent.indexOf('3 × 2 L bottles') !== -1, 'soft bottle count shown');
ok(document.body.textContent.indexOf('2 × 2 L bottles') !== -1, 'water bottle count shown');

/* --- budget --- */
eq(txt('budgetPct'), '34%', 'budget pct 34%');
eq(txt('budgetSpent'), '2,700', 'budget spent');
eq(txt('budgetPlanned'), '7,000', 'budget planned');
eq(txt('budgetLeft'), '5,300', 'budget left');
eq(document.getElementById('budgetRing').getAttribute('stroke-dashoffset'), '191.5', 'ring dashoffset 191.5');
eq(document.querySelectorAll('#budgetRows .cat-row').length, 5, '5 budget categories');

/* --- timeline --- */
eq(txt('beforeCount'), '3 of 5 done', 'day-before 3/5');
eq(txt('dayCount'), '0 of 7 done', 'party-day 0/7');
eq(document.querySelectorAll('#tasksBefore .task').length, 5, '5 before tasks');
eq(document.querySelectorAll('#tasksDay .task').length, 7, '7 day tasks');

/* --- games, vibes, guides --- */
eq(document.querySelectorAll('#gameGrid .game').length, 6, '6 games');
eq(document.querySelectorAll('#vibeRow .vibe').length, 4, '4 vibes');
eq(txt('nowVibeName'), 'Christmas Classics', 'default vibe Christmas Classics');
eq(document.querySelectorAll('#guideGrid .guide').length, 6, '6 guides');

/* --- interactions --- */
// RSVP cycle: Arjun going -> maybe (people 6 -> 4, veg stays 2, non-veg 4 -> 2)
document.querySelector('[data-rsvp="g1"]').click();
eq(txt('hcTotal'), '4', 'after Arjun->maybe, headcount 4');
eq(txt('hcNonveg'), '2 non-veg', 'after Arjun->maybe, non-veg 2');
eq(txt('statGuests'), '4', 'stat guests follows');
// back to going
document.querySelector('[data-rsvp="g1"]').click(); // maybe -> no
document.querySelector('[data-rsvp="g1"]').click(); // no -> going
eq(txt('hcTotal'), '6', 'Arjun back to going, headcount 6');
// +1 toggle on Nikhil (g2)
document.querySelector('[data-plus="g2"]').click();
eq(txt('hcTotal'), '7', 'Nikhil +1 -> headcount 7');
eq(txt('hcPlus'), '2 plus-ones', 'plus-ones 2');
document.querySelector('[data-plus="g2"]').click();
eq(txt('hcTotal'), '6', 'Nikhil +1 removed -> headcount 6');
// calculator: 8 guests -> snacks 2.0 kg, drinks 12.0 L, cost 1680
const cg = document.getElementById('calcGuests');
cg.value = '8'; cg.dispatchEvent(new window.Event('input', { bubbles: true }));
eq(txt('qtySnack'), '2.0 kg', '8 guests -> snacks 2.0 kg');
eq(txt('qtySoft'), '7.2 L', '8 guests -> soft 7.2 L');
eq(txt('calcCost'), '₹1,680', '8 guests -> cost 1680');
// reset to 6
cg.value = '6'; cg.dispatchEvent(new window.Event('input', { bubbles: true }));
eq(txt('qtySnack'), '1.5 kg', 'back to 6 guests -> snacks 1.5 kg');
// task toggle t4
document.querySelector('[data-task="t4"]').click();
eq(txt('statTasks'), '4 / 12', 'task t4 done -> 4/12');
eq(txt('beforeCount'), '4 of 5 done', 'day-before 4/5');
document.querySelector('[data-task="t4"]').click();
eq(txt('statTasks'), '3 / 12', 'task t4 undone -> 3/12');
// log 500 on Food (index 0)
document.querySelector('[data-log="0"]').click();
eq(txt('budgetSpent'), '3,200', 'after log 500, spent 3200');
eq(txt('budgetPct'), '40%', 'after log 500, pct 40%');
// vibe switch
document.querySelector('[data-vibe="bollywood"]').click();
eq(txt('nowVibeName'), 'Bollywood Dance', 'vibe switched to Bollywood Dance');
// add guest via form
document.getElementById('guestName').value = 'Kavya';
document.getElementById('guestForm').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
eq(PK.state.guests.length, 8, 'guest added, 8 in state');
eq(txt('hcTotal'), '7', 'new going non-veg guest -> headcount 7');
// intro skip
document.getElementById('introSkip').click();
ok(document.getElementById('intro').classList.contains('hide'), 'intro hides on skip');
// coach via exposed API
PK.showCoach(1);
eq(txt('coachTitle'), 'Then, the food maths', 'coach step 2 title');
ok(document.getElementById('coach').classList.contains('show'), 'coach shows');
document.getElementById('coachNext').click();
eq(txt('coachTitle'), 'Finally, the run sheet', 'coach step 3 title');
document.getElementById('coachNext').click();
ok(!document.getElementById('coach').classList.contains('show'), 'coach hides on Done');
// remove samples (last: mutates state)
document.getElementById('removeSamples').click();
eq(PK.state.guests.length, 0, 'remove samples clears guests');
eq(txt('statTasks'), '0 / 12', 'remove samples unticks tasks');
eq(txt('budgetSpent'), '0', 'remove samples zeroes spend');

/* --- no rendered "undefined", no js errors --- */
ok(document.body.textContent.indexOf('undefined') === -1, 'no "undefined" in rendered text');
ok(errors.length === 0, 'zero jsdom errors' + (errors.length ? ': ' + errors.join(' | ') : ''));

console.log(`\nQA: ${pass} passed, ${fail} failed`);
dom.window.close();
process.exit(fail ? 1 : 0);
