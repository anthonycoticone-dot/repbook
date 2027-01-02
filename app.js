'use strict';
// Book Of Mine test version. Plain JS, data kept in this browser only (localStorage).
// All outside text is set with textContent, never innerHTML.

// The app was called RepBook until v41. Every saved-data key keeps its old 'repbook' name on purpose:
// renaming one would make testers' saved books look empty.
const KEY = 'repbook.v1';
const DEF_SETTINGS = { basis: 'gp', tiers: [{ from: 0, rate: 10 }], stepBy: 'gpPct', stepMode: 'above', bonusFlat: null, accelRate: null, basePay: null, staleDays: 14, visitDays: 30, flagContact: true, flagVisits: true, showContact: true, showHistory: true, trackSales: true, color: 'green', quotaPer: 'month', quota: null, draw: null, drawType: 'rec', currency: 'CAD', target: null, fyStart: 1, notify: false, planPast: [], backupEvery: 7 };
// The settings that make up the commission plan. db.settings holds the plan in force now; settings.planPast holds earlier ones,
// oldest first, each with "until": the last month it covers.
const PLAN_KEYS = ['basis', 'tiers', 'stepBy', 'stepMode', 'bonusFlat', 'accelRate', 'basePay', 'quotaPer', 'quota', 'draw', 'drawType', 'target', 'prodRates'];
// Version history. Every change to the app adds an entry here (newest first) and bumps ?v=N and the sw.js cache to match.
const VERSIONS = [
  { v: 43, date: '2027-01-01', items: [
    'More than one contact per account: open an account and tap Add Contact. Each one has their own Call, Text and Email buttons, and the history says who you called',
    'Every contact can have a job, like Owner, Purchasing or Site Super. Pick one from the list, or choose Other and type it',
    'Make Main Contact swaps who the big Call button on the account reaches',
    'Search finds an account by any of its contacts or their jobs',
    'Spreadsheet import reads a Job Title column, and extra people at the same company now come in as contacts instead of notes. The export has a Contacts tab',
    'Send Feedback now works: Settings, Version And Feedback opens a one-minute poll. No sign-in, and your name is optional'
  ] },
  { v: 42, date: '2027-01-01', items: [
    'Daily copies: Book Of Mine now copies your book by itself the first time you open it each day, and keeps the last 7. If you delete or change something by mistake, go back to an earlier day in Settings, Your Data',
    'Save Backup opens the share menu on phones that allow it, so you can send the file to iCloud Drive, Google Drive or your email. On other devices it still downloads',
    'The backup reminder on Today now comes every week instead of every two. You can set it to every day',
    'Daily copies stay on the same device as your book, so they don\'t replace a backup'
  ] },
  { v: 41, date: '2026-12-29', items: [
    'RepBook is now called Book Of Mine. Same app, same data: nothing you saved has moved or changed',
    'If the app is on your Home Screen, the icon may still say RepBook. That\'s only the label. Save a backup before you ever remove the icon, because removing it can delete your book',
    'Backups you saved from RepBook still restore here'
  ] },
  { v: 40, date: '2026-12-28', items: [
    'Privacy And Terms link at the bottom of Today, and in the welcome box for new users',
    'New Terms: commission is an estimate, not your pay record, and backups are up to you',
    'Talk To Type asks before its first use, because your browser may send the audio to Apple, Google or another speech service',
    'A way to send questions: RepBook\'s GitHub page'
  ] },
  { v: 39, date: '2026-12-28', items: [
    'New Privacy section in Settings, Your Data: what RepBook keeps, what can leave your device, and how to delete it',
    'Erase Everything now also removes the small leftovers: your last backup date, monthly check-in, reminder date, chart choices and whether you\'ve seen the tour'
  ] },
  { v: 38, date: '2026-12-27', items: [
    'Slimmer account cards, so more fit on the screen: the name and 12-month GP on top, then one line with the most urgent thing (a late follow-up, a visit due, a call due, or what is next)',
    'Call, Text and Email no longer show greyed out. If an account has no phone number or email, that button is left out',
    'On an account, Call, Log Call, + Quote and + Sale stay at the bottom of the screen while you scroll'
  ] },
  { v: 37, date: '2026-12-26', items: [
    'Adding a note no longer counts as contacting the account, and it leaves your next follow-up alone',
    'A new quote never replaces a follow-up the account already has',
    'Special rates now have a start month. Months before it keep the rate they had, also when you change or remove a rate',
    'A deleted account leaves Today right away'
  ] },
  { v: 36, date: '2026-12-26', items: [
    'A sale with no GP entered no longer lowers the GP % on the account\'s page or in the printed report',
    'Dates in the printed report stay on one line, so it takes fewer pages'
  ] },
  { v: 35, date: '2026-12-26', items: [
    'Restoring a backup now checks that the file is really from RepBook, and that it fits on your device, before replacing anything',
    'Very large backups can be restored, and new backup files are smaller',
    'The draw you owe no longer counts the month in progress. It\'s added once the month is over',
    'Today moves to the new day by itself if you leave RepBook open overnight',
    'Removing a call or visit you logged by mistake also puts Last Contacted back',
    'Accented letters, like the ones in Québec, now come in correctly from older Excel CSV files'
  ] },
  { v: 34, date: '2026-12-25', items: [
    'Setting up your commission plan is easier. Pick how you get paid, fill in only what that needs, and check it with an example that updates as you type',
    'New Getting Started list on Today for new users: set your plan, add an account, log a sale, save a backup',
    'Tap How It\'s Worked Out on Today, Commission or a month to see each part of your pay',
    'Words Explained, in Settings, covers GP, quota, draw and the rest in plain words',
    'The page stays still during the app tour, and the tour covers the newest features',
    'Feedback is now at the top of Version And Feedback. Sending it from the app is coming later'
  ] },
  { v: 33, date: '2026-12-25', items: [
    'Changing your plan now asks which month it starts. Earlier months keep the plan they had, and Settings lists your earlier plans',
    'If you have a draw you pay back, a finished month with no sales now adds the full draw to what you owe. Before, it was skipped',
    'If RepBook can\'t read the data saved on your device, it keeps a copy and tells you on Today, so nothing gets saved over it',
    'The printed report and the spreadsheet now include months that come only from sales you logged'
  ] },
  { v: 32, date: '2026-12-25', items: [
    'Entering only what you were paid (or a spiff) no longer wipes out the month: your logged sales still count until you type in final sales or GP',
    'A sale with no GP entered no longer drags down the month\'s GP % and your rate. It\'s left out of the GP % and the month tells you how many sales are missing GP',
    'A quarterly or yearly target bonus now shows even when the last month of the period had no sales'
  ] },
  { v: 31, date: '2026-12-20', items: [
    'Commission now shows every month you\'ve logged sales for, straight away, marked "From logged sales". Tap the month to enter the final numbers from your pay statement',
    'Today explains your GP %: what rate the month pays, and how much more GP gets you to the next step. If a sale drops the month to a lower rate, RepBook tells you right then',
    'Today shows your pace (what you\'re on track for by month end and what a work day needs to hit target), your pay with base, and when your target bonus is in. Hitting target gets a "Target hit" note',
    'New accounts are no longer flagged as overdue on the day you add them: their contact and visit clocks start that day',
    'Quotes have Won and Lost buttons. Closing a quote offers to clear its follow-up, and a lost quote asks why',
    'A sale with a GP % far from your usual asks you to check it (catches typos like 1910 for 910)',
    'Smaller things: no wrap-up for a month you didn\'t use RepBook, the backup reminder waits a week and sits lower on Today, "Added" note after a new account, account search finds products they\'ve bought, a month $200 short no longer reads 100%'
  ] },
  { v: 30, date: '2026-12-20', items: ['Tapping a quote now shows it first: customer, what it is for, the amount and how old it is. Tap Edit to change it', 'Charts on the Commission page are open the first time you look. Tap the chart button to hide one'] },
  { v: 29, date: '2026-12-20', items: ['The + menu now goes New Sale, New Quote, New Account, Log A Call, Log A Visit, Add A Note'] },
  { v: 28, date: '2026-12-20', items: ['Each account now shows its numbers at the top: sales and GP this year, how that compares with the same time last year, orders and average order, last order, the last 12 months, and open quotes'] },
  { v: 27, date: '2026-12-20', items: ['Commission tables on a phone are locked to the screen width, so By Account and By Month no longer slide side to side'] },
  { v: 26, date: '2026-12-20', items: ['Boxes and tables use more of the screen on a phone, on Today, Accounts, Sales and Commission', 'When you type in a pop-up (like typing CLEAR, or a note), it moves up above the keyboard so you can always see what you are typing'] },
  { v: 25, date: '2026-12-20', items: ['RepBook 1.0, the first version for testers. Everything from the test builds is in: accounts and prospects, sales, quotes, commission with your own plan, follow-ups and reminders, Talk To Type, spreadsheet import and export, backups and the app tour', 'Version numbers now go 1.0, 1.1, 1.2 and so on, and the list below groups updates by day'] },
  { v: 24, date: '2026-12-20', items: ['Tapping a sale now shows it first: customer, what you sold, the sale and the GP. Tap Edit to change it', 'Commission tables fit a phone: fewer columns on a narrow screen (turn the phone sideways to see them all), and long tables show the first few rows with a Show All button'] },
  { v: 23, date: '2026-12-20', items: ['The app tour now opens each part of Settings and explains it: commission plan, target, follow-ups and reminders, product types, colours and your data'] },
  { v: 22, date: '2026-12-20', items: ['Fixed: on a brand-new phone with nothing saved yet, Settings and the other tabs came up empty'] },
  { v: 21, date: '2026-12-20', items: ['Quotes: track what you\'ve quoted and haven\'t closed yet. Add one from the + button or an account. Sales shows your open quotes and what they\'re worth, oldest first so you know who to chase', 'A new quote can set the account\'s next follow-up. Mark a quote Won and RepBook offers to log the sale', 'Backup reminder: if you haven\'t saved a backup in two weeks, Today reminds you, because everything lives on this phone only'] },
  { v: 20, date: '2026-12-20', items: ['Monthly check-in: when a new month starts, Today shows how last month went against your target, what it paid, and asks if you want to keep or change your target', 'Follow-up reminders: Settings, Follow-Ups And Visits, Notify me when follow-ups are due. RepBook lets you know once a day, when you open it, about anything due or late', 'Add To Calendar on any follow-up puts it in your phone\'s calendar with an alert at 9 am that day, so you get reminded even with RepBook closed'] },
  { v: 19, date: '2026-12-20', items: ['Import accounts from a spreadsheet: Settings, Your Data, Import From A Spreadsheet. Works with a CSV or Excel file exported from Salesforce, HubSpot, Excel or Google Sheets', 'RepBook matches the columns for you (company, contact, phone, email, address and more) and shows what will be added before anything changes. Companies you already have are skipped, and extra contacts at the same company go into its notes'] },
  { v: 18, date: '2026-12-20', items: ['Talk To Type: every notes box (what happened on a visit, account notes, what they do and buy, address) has a button to say it instead of typing. Your words appear as text you can fix before saving', 'Works in Chrome on Android and Safari on iPhone. Needs an internet connection on most phones'] },
  { v: 17, date: '2026-12-18', items: ['Questions like Delete this sale? or Type CLEAR now open in the app\'s own box instead of a browser pop-up, so they work in every browser and app window', 'Clear and Erase only unlock once you type the word'] },
  { v: 16, date: '2026-12-18', items: ['Today: edit this month\'s GP and change your monthly target right from the This Month So Far box', 'Your Data: Clear Accounts And Sales removes every account, prospect, sale and month but keeps your plan, product types and colour', 'New main colour: dark red'] },
  { v: 15, date: '2026-12-18', items: ['New app tour: Settings, Take The Tour walks you through every tab and what each part does. New users see an offer on the Today tab'] },
  { v: 14, date: '2026-12-16', items: ['Draw against commission: recoverable (a short month is paid back from later commission) or guaranteed. The Commission tab shows what you owe', 'Bonus and extra rate can be based on a quarterly or yearly quota instead of the monthly target, paid in the last month of the quarter or year'] },
  { v: 13, date: '2026-12-16', items: ['Settings is now a short list: tap a row (Commission Plan, Target, Follow-Ups, Product Types, Customize, Your Data, Version) to open it', 'New Product Types in Settings: groups like Electrical, Plumbing and HVAC with their materials. Add, remove or rename anything, or add your own groups', 'Picking a product on a sale now shows a proper list: recent products first, then each group. Anything you type that is new is kept for next time', 'Special rates can now be set for a whole group (e.g. HVAC) as well as one product'] },
  { v: 12, date: '2026-12-16', items: ['Removed the + Add button on Accounts and the + New Sale button on Sales. The round + button at the bottom right does both'] },
  { v: 11, date: '2026-12-16', items: ['Special rate per account (e.g. 10% on a new account for 6 months, or a lower rate on a house account), set in Edit', 'Special rates per product in Settings, Commission Plan', 'Fixed: dollar steps no longer show a % sign next to the dollar amount'] },
  { v: 10, date: '2026-12-16', items: ['New Today tab, and the app opens on it: follow-ups due, visits due, this month so far against your target, and what you have logged today', 'One + button at the bottom right logs anything: a sale, call, visit, note or new account. It picks the account for you, due ones first', 'Sample data spreads this month\'s sales across the days so far, instead of piling the rest onto today'] },
  { v: 9, date: '2026-12-16', items: ['Account summary is now its own box under the search bar: tap a number to sort by it', 'New Customize section in Settings: hide Call, Text and Email buttons, call and visit history, or the Sales tab', 'Pick your main colour: green, blue, teal, orange or pink. The header logo follows it'] },
  { v: 8, date: '2026-12-16', items: ['Sample data now covers a full year: 12 months of commission, every sale on the Sales tab, and calls and visits going back a year'] },
  { v: 7, date: '2026-12-16', items: ['More commission plans: dollar steps (e.g. 5% on the first $20,000, 8% above), or the whole month at the step reached', 'Bonus when you hit your monthly target, and an extra rate above target', 'Base pay, with total pay shown next to commission', 'Bonus or spiff field on each month'] },
  { v: 6, date: '2026-12-16', items: ['Sample data now fills the app: 30 accounts and 20 prospects with sales, calls, visits and follow-ups', 'Dropdown arrows sit centred and further in from the edge'] },
  { v: 5, date: '2026-12-16', items: ['Cleaner look: less yellow and green, bigger sale amounts and totals', 'Chart buttons in Commission: tap the chart icon on By Month, By Quarter or By Account to open a bar or pie chart', 'Export everything to one spreadsheet for Excel or Google Sheets', 'Turn the not-contacted flag and visit tracking on or off in Settings'] },
  { v: 4, date: '2026-12-16', items: ['Version number and change history in Settings', 'Address on each account; tap it to open Apple Maps or Google Maps'] },
  { v: 3, date: '2026-12-16', items: ['Sales tab: log every order with customer search, product type, sale and GP', '+ Sale from any account', 'Call, Text, Email and Visit buttons on every account; calls, texts and emails log themselves', 'After a call or visit, it asks how it went', 'Visit tracking: last visit, Visit Due flag, Visit Due sort', 'Print a report by month or quarter', 'Current Supplier renamed Competitor Supplier'] },
  { v: 2, date: '2026-12-16', items: ['Expected vs paid commission', 'Monthly target and quarters', 'Follow-ups and call history', 'Sales by account with Dropping flag'] },
  { v: 1, date: '2026-12-16', items: ['Accounts and prospects', 'Commission tracker with GP % steps', 'Backup, restore and sample data'] }
];
// Build 25 is 1.0; every 10 builds after that the first number goes up (1.9, then 2.0). Builds 1-24 were test builds.
const RELEASE_BASE = 25;
const verName = (v) => (v < RELEASE_BASE ? 'Test build ' + v : (1 + Math.floor((v - RELEASE_BASE) / 10)) + '.' + ((v - RELEASE_BASE) % 10));
const APP_VERSION = verName(VERSIONS[0].v);
const LOG_TYPES = ['call', 'visit', 'text', 'email', 'note'];
// Main colour choices: [colour, dark text on it, name]. All readable on the dark background.
const COLORS = {
  green: ['#4CC38A', '#06210F', 'Green'],
  blue: ['#58A6FF', '#04213F', 'Blue'],
  teal: ['#2DD4BF', '#042F2A', 'Teal'],
  orange: ['#F0883E', '#2B1203', 'Orange'],
  pink: ['#F778BA', '#3A0A22', 'Pink'],
  red: ['#C62F36', '#FFFFFF', 'Dark Red']
};
// Starter product types for a distribution rep (v13). Reps change it in Settings, Product Types.
const STARTER = [
  ['Electrical', ['Wire', 'Conduit & Fittings', 'Boxes', 'Breakers', 'Panels', 'Disconnects', 'Switches & Receptacles', 'Lighting', 'Emergency Lighting', 'Lamps & Bulbs', 'Motor Controls', 'Connectors & Tape', 'Data & Low Voltage', 'Tools & Meters']],
  ['Plumbing', ['Copper Pipe', 'PEX', 'PVC & ABS', 'Fittings', 'Valves', 'Water Heaters', 'Fixtures', 'Faucets', 'Drains', 'Pumps', 'Hangers & Supports']],
  ['HVAC', ['Furnaces', 'Air Conditioners', 'Heat Pumps', 'Rooftop Units', 'Ductwork', 'Grilles & Registers', 'Thermostats & Controls', 'Refrigerant', 'Line Sets', 'Filters', 'Motors & Parts']]
];
const starterCatalog = () => STARTER.map(([name, items]) => ({ name, items: items.slice() }));
function cleanCatalog(list) {
  if (!Array.isArray(list)) return starterCatalog();
  const seen = new Set();
  return list.slice(0, 40).map((c) => {
    const name = str(c && c.name, 40);
    const its = new Set();
    const items = (Array.isArray(c && c.items) ? c.items : []).map((x) => str(x, 60)).filter((x) => x && !its.has(x.toLowerCase()) && its.add(x.toLowerCase())).slice(0, 100);
    return { name, items };
  }).filter((c) => c.name && !seen.has(c.name.toLowerCase()) && seen.add(c.name.toLowerCase()));
}
function applyColor() {
  const c = COLORS[db.settings.color] || COLORS.green;
  const r = document.documentElement.style;
  r.setProperty('--accent', c[0]);
  r.setProperty('--accent-ink', c[1]);
  SLICE = [c[0], mixHex(c[0], '#000000', 0.4), mixHex(c[0], '#FFFFFF', 0.45), mixHex(c[0], '#000000', 0.62), mixHex(c[0], '#FFFFFF', 0.75), '#6E7681'];
}
const TYPE_WORD = { call: 'Call', visit: 'Visit', text: 'Text', email: 'Email', note: 'Note' };
const TOUCH_NOTE = { call: 'Called', visit: 'Visited', text: 'Texted', email: 'Emailed' };
const AUTO_NOTES = Object.values(TOUCH_NOTE);
const $ = (id) => document.getElementById(id);
const str = (v, n = 400) => String(v == null ? '' : v).slice(0, n).trim();
const numOrNull = (v) => {
  if (v === '' || v == null) return null;
  const n = Number(String(v).replace(/[$,%\s]/g, ''));
  return Number.isFinite(n) ? n : null;
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const isDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const isMonth = (s) => typeof s === 'string' && /^\d{4}-\d{2}$/.test(s);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

/* ---------- Data ---------- */
function cleanSales(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  return list.filter((x) => x && isMonth(x.month) && !seen.has(x.month) && seen.add(x.month)).slice(0, 240)
    .map((x) => ({ month: x.month, sales: numOrNull(x.sales), gp: numOrNull(x.gp) }))
    .filter((x) => x.sales != null || x.gp != null)
    .sort((a, b) => (a.month < b.month ? -1 : 1));
}
function cleanLog(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((x) => x && isDay(x.d)).slice(-500).map((x) => ({ id: str(x.id, 40) || uid(), d: x.d, note: str(x.note, 500), type: LOG_TYPES.includes(x.type) ? x.type : 'call' }))
    .sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
}
// Rates an account had before its current one (v37), so earlier months keep them.
function cleanRatePast(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((x) => x && isMonth(x.until)).map((x) => ({ rate: numOrNull(x.rate), from: isMonth(x.from) ? x.from : '', until: x.until }))
    .filter((x) => x.rate != null && x.rate >= 0 && x.rate <= 100 && x.from <= x.until).slice(-60);
}
// An account's special rate in one month, or null for the normal plan.
function rateOn(a, month) {
  if (a.rate != null && (!a.rateFrom || month >= a.rateFrom) && (!a.rateUntil || month <= a.rateUntil)) return a.rate;
  const p = a.ratePast.find((x) => (!x.from || month >= x.from) && month <= x.until);
  return p ? p.rate : null;
}
// Saving the account form: a changed or removed rate starts in "from", and months before that keep the old one.
function keepOldRate(old, rec, from) {
  if (!old || old.rate === rec.rate) {
    rec.ratePast = old ? old.ratePast : [];
    if (rec.rate == null) return;
  } else rec.ratePast = old.rate == null ? old.ratePast : old.ratePast.concat({ rate: old.rate, from: old.rateFrom, until: old.rateUntil || '9999-12' });
  rec.ratePast = cleanRatePast(!from ? [] : rec.ratePast.map((x) => (x.until < from ? x : { ...x, until: addMonths(from, -1) })));
}
// Contacts besides the main one (v43). The main contact stays in contact/role/phone/email, so older books need no change.
const MAX_PEOPLE = 30;
const JOBS = ['Owner', 'Purchasing', 'Project Manager', 'Estimator', 'Site Super', 'Foreman', 'Technician', 'Maintenance', 'Operations', 'Office / Accounting'];
function cleanPeople(list) {
  return (Array.isArray(list) ? list : []).filter((p) => p && typeof p === 'object').map((p) => ({
    id: str(p.id, 40) || uid(), name: str(p.name, 120), role: str(p.role, 60), phone: str(p.phone, 40), email: str(p.email, 120)
  })).filter((p) => p.name || p.phone || p.email).slice(0, MAX_PEOPLE);
}
const whoText = (name, role) => [name, role].filter(Boolean).join(' \u00b7 ');
const peopleText = (a) => [a.contact, a.role, ...a.people.flatMap((p) => [p.name, p.role])].join(' ');
function clean(d) {
  const out = { version: 3, accounts: [], months: [], orders: [], quotes: [], settings: { ...DEF_SETTINGS, tiers: DEF_SETTINGS.tiers.map((t) => ({ ...t })), prodRates: [], planPast: [], catalog: starterCatalog() } };
  if (!d || typeof d !== 'object') return out;
  if (Array.isArray(d.accounts)) {
    out.accounts = d.accounts.slice(0, 5000).filter((a) => a && typeof a === 'object').map((a) => ({
      id: str(a.id, 40) || uid(),
      kind: a.kind === 'Prospect' ? 'Prospect' : 'Account',
      name: str(a.name, 120), contact: str(a.contact, 120), role: str(a.role, 60), phone: str(a.phone, 40), email: str(a.email, 120), people: cleanPeople(a.people),
      what: str(a.what), buys: str(a.buys), supplier: str(a.supplier, 120), address: str(a.address, 200), notes: str(a.notes, 2000),
      last: isDay(a.last) ? a.last : '', base: a.base, added: isDay(a.added) ? a.added : '',
      next: isDay(a.next) ? a.next : '', nextNote: str(a.nextNote, 200), nextType: a.nextType === 'visit' ? 'visit' : 'call',
      visitEvery: (() => { const v = numOrNull(a.visitEvery); return v && v >= 1 && v <= 365 ? Math.round(v) : null; })(),
      rate: (() => { const v = numOrNull(a.rate); return v != null && v >= 0 && v <= 100 ? v : null; })(),
      rateFrom: isMonth(a.rateFrom) ? a.rateFrom : '', // blank = every month (all rates before v37)
      rateUntil: isMonth(a.rateUntil) ? a.rateUntil : '',
      ratePast: cleanRatePast(a.ratePast),
      log: cleanLog(a.log), sales: cleanSales(a.sales)
    })).map((a) => {
      // A Last Contacted date that was typed in or imported, not logged. relast() falls back to it.
      if (!isDay(a.base)) { delete a.base; if (a.last && !a.log.some((l) => l.d === a.last && l.type !== 'note')) a.base = a.last; }
      return a;
    }).filter((a) => a.name);
  }
  if (Array.isArray(d.months)) {
    const seen = new Set();
    out.months = d.months
      .filter((m) => m && isMonth(m.month) && !seen.has(m.month) && seen.add(m.month))
      .slice(0, 600)
      // "override" was the old name for the paid amount.
      .map((m) => ({ month: m.month, sales: numOrNull(m.sales), gp: numOrNull(m.gp), bonus: numOrNull(m.bonus), paid: numOrNull(m.paid != null ? m.paid : m.override), notes: str(m.notes, 500) }));
  }
  const ids = new Set(out.accounts.map((a) => a.id));
  if (Array.isArray(d.orders)) {
    out.orders = d.orders.filter((o) => o && ids.has(o.acct) && isDay(o.d)).slice(0, 20000).map((o) => ({
      id: str(o.id, 40) || uid(), acct: o.acct, d: o.d, product: str(o.product, 120), cat: str(o.cat, 40), sale: numOrNull(o.sale), gp: numOrNull(o.gp), note: str(o.note, 200)
    })).filter((o) => o.sale != null);
  }
  if (Array.isArray(d.quotes)) {
    out.quotes = d.quotes.filter((q) => q && ids.has(q.acct) && isDay(q.d)).slice(0, 5000).map((q) => ({
      id: str(q.id, 40) || uid(), acct: q.acct, d: q.d, what: str(q.what, 200), amount: numOrNull(q.amount),
      stage: q.stage === 'won' || q.stage === 'lost' ? q.stage : 'open', note: str(q.note, 500), closed: isDay(q.closed) ? q.closed : '',
      why: q.stage === 'lost' ? str(q.why, 200) : ''
    }));
  }
  const s = d.settings || {};
  if (s.basis === 'sales') out.settings.basis = 'sales';
  if (s.stepBy === 'amount') out.settings.stepBy = 'amount';
  if (s.stepMode === 'whole') out.settings.stepMode = 'whole';
  const maxFrom = out.settings.stepBy === 'amount' ? 1e9 : 100;
  if (Array.isArray(s.tiers)) {
    const t = s.tiers.map((x) => ({ from: numOrNull(x && x.from), rate: numOrNull(x && x.rate) }))
      .filter((x) => x.from != null && x.rate != null && x.from >= 0 && x.from <= maxFrom && x.rate >= 0 && x.rate <= 100)
      .slice(0, 10).sort((a, b) => a.from - b.from);
    if (t.length) out.settings.tiers = t;
  }
  if (out.settings.stepBy === 'amount') out.settings.tiers[0].from = 0; // dollar steps always start at $0
  const bf = numOrNull(s.bonusFlat);
  if (bf != null && bf > 0 && bf <= 1e9) out.settings.bonusFlat = bf;
  const ar = numOrNull(s.accelRate);
  if (ar != null && ar > 0 && ar <= 100) out.settings.accelRate = ar;
  const bp = numOrNull(s.basePay);
  if (bp != null && bp > 0 && bp <= 1e9) out.settings.basePay = bp;
  const sd = numOrNull(s.staleDays);
  if (sd && sd >= 1 && sd <= 365) out.settings.staleDays = Math.round(sd);
  const vd = numOrNull(s.visitDays);
  if (vd && vd >= 1 && vd <= 365) out.settings.visitDays = Math.round(vd);
  out.settings.flagContact = s.flagContact !== false;
  out.settings.flagVisits = s.flagVisits !== false;
  out.settings.notify = s.notify === true;
  out.settings.prodRates = Array.isArray(s.prodRates) ? s.prodRates.map((x) => ({ p: str(x && x.p, 60).trim(), rate: numOrNull(x && x.rate) }))
    .filter((x, i, arr) => x.p && x.rate != null && x.rate >= 0 && x.rate <= 100 && arr.findIndex((y) => y.p.toLowerCase() === x.p.toLowerCase()) === i).slice(0, 50) : [];
  out.settings.catalog = cleanCatalog(s.catalog);
  out.settings.showContact = s.showContact !== false;
  out.settings.showHistory = s.showHistory !== false;
  out.settings.trackSales = s.trackSales !== false;
  if (Object.prototype.hasOwnProperty.call(COLORS, s.color)) out.settings.color = s.color;
  if (s.currency === 'USD') out.settings.currency = 'USD';
  const tg = numOrNull(s.target);
  if (tg != null && tg > 0) out.settings.target = tg;
  if (s.quotaPer === 'quarter' || s.quotaPer === 'year') out.settings.quotaPer = s.quotaPer;
  const qa = numOrNull(s.quota);
  if (qa != null && qa > 0 && qa <= 1e12) out.settings.quota = qa;
  const dr = numOrNull(s.draw);
  if (dr != null && dr > 0 && dr <= 1e9) out.settings.draw = dr;
  if (s.drawType === 'non') out.settings.drawType = 'non';
  if (numOrNull(s.backupEvery) === 1) out.settings.backupEvery = 1;
  const fy = numOrNull(s.fyStart);
  if (fy && fy >= 1 && fy <= 12) out.settings.fyStart = Math.round(fy);
  out.settings.planPast = cleanPast(s.planPast);
  return out;
}
// Earlier plans go through the same checks as the plan itself. One with no usable month or steps is dropped.
function cleanPast(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const inR = (v, max) => { const n = numOrNull(v); return n != null && n >= 0 && n <= max; };
  return list.filter((p) => p && isMonth(p.until) && p.until.slice(5) >= '01' && p.until.slice(5) <= '12' && Array.isArray(p.tiers)
    && p.tiers.some((x) => x && inR(x.from, p.stepBy === 'amount' ? 1e9 : 100) && inR(x.rate, 100)) && !seen.has(p.until) && seen.add(p.until))
    .map((p) => ({ ...planOf(clean({ settings: { ...p, planPast: null } }).settings), until: p.until }))
    .sort((x, y) => (x.until < y.until ? -1 : 1)).slice(-240);
}
// Saved data that can't be read is copied, exactly as it was, to its own key before anything can save over it.
// An earlier copy is never overwritten: a later one gets the next free key.
const RESCUE = 'repbook.v1.rescued';
const RESCUE_KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => RESCUE + (i > 1 ? '.' + i : ''));
let heldRaw = null; // unreadable text there was no room to copy: save() leaves it alone until the rep decides
function rescued() {
  try { return RESCUE_KEYS.map((k) => localStorage.getItem(k)).filter((t) => t != null); } catch (e) { return []; }
}
function rescue(raw) {
  try {
    if (rescued().includes(raw)) return true;
    const k = RESCUE_KEYS.find((x) => localStorage.getItem(x) == null);
    if (!k) return false;
    localStorage.setItem(k, raw);
    return localStorage.getItem(k) === raw;
  } catch (e) { return false; }
}
function isBook(d) {
  const obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  return obj(d) && (d.settings == null || obj(d.settings)) && (Array.isArray(d.accounts) || Array.isArray(d.months))
    && ['accounts', 'months', 'orders', 'quotes'].every((k) => d[k] == null || (Array.isArray(d[k]) && d[k].every(obj)));
}
// Every backup Book Of Mine has ever written has these, so a file without them is something else (v35).
const isBackup = (d) => isBook(d) && numOrNull(d.version) != null && !!d.settings && Array.isArray(d.settings.tiers) && Array.isArray(d.accounts) && Array.isArray(d.months);
let loadBad = false;
function load() {
  heldRaw = null;
  loadBad = false;
  let raw = null, d = null, book = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { /* storage is off */ }
  if (!raw) return clean(null);
  try { d = JSON.parse(raw); book = clean(d); } catch (e) { /* unreadable */ }
  if (!book || !isBook(d)) { loadBad = true; if (!rescue(raw)) heldRaw = raw; }
  return book || clean(null);
}
let amCache = null;
let db = load();
let saveRev = 0;
function save() {
  amCache = null;
  saveRev++;
  if (heldRaw != null && rescue(heldRaw)) heldRaw = null; // room has been freed since
  if (heldRaw != null) {
    ask('Not saved. Book Of Mine couldn\'t read your earlier data and there\'s no room on this device to keep a copy of it. Download it first, then Book Of Mine can save again.', { ok: 'Download Copy', no: 'Not Now' }).then((y) => { if (y) rescueDownload(); });
    return;
  }
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch (e) { ask('Could not save on this device. Storage may be full or turned off (private browsing).', { alone: true }); }
}

/* ---------- Dates and money ---------- */
const pad = (n) => String(n).padStart(2, '0');
const dayStr = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const todayStr = () => dayStr(new Date());
const thisMonth = () => todayStr().slice(0, 7);
const parseDay = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const startToday = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };
function daysSince(s) {
  if (!s) return Infinity;
  return Math.max(0, Math.round((startToday() - parseDay(s)) / 864e5));
}
const daysUntil = (s) => Math.round((parseDay(s) - startToday()) / 864e5);
const dayLabel = (s, noYear) => parseDay(s).toLocaleDateString('en-CA', noYear ? { weekday: 'short', month: 'short', day: 'numeric' } : { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
const monthLabel = (ym, short) => { const [y, m] = ym.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('en-CA', short ? { month: 'short' } : { month: 'short', year: 'numeric' }); };
const addMonths = (ym, n) => { const [y, m] = ym.split('-').map(Number); const t = y * 12 + (m - 1) + n; return Math.floor(t / 12) + '-' + pad((t % 12) + 1); };
const money = (n, cents) => n == null ? '—' : new Intl.NumberFormat('en-CA', { style: 'currency', currency: db.settings.currency, minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 }).format(n);
const signed = (n, cents) => (n > 0 ? '+' : n < 0 ? '−' : '') + money(Math.abs(n), cents);
const short$ = (n) => {
  const a = Math.abs(n);
  if (a >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
  if (a >= 1e4) return '$' + Math.round(n / 1e3) + 'K';
  if (a >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'K';
  return '$' + Math.round(n);
};
const pct = (n, dp = 1) => n == null || !Number.isFinite(n) ? '—' : n.toFixed(dp).replace(/\.0+$/, '') + '%';
const pct2 = (n) => pct(n, 2).replace(/(\.\d)0%$/, '$1%'); // 27.7%, 24.96%, 25%
const upDown = (n) => (n > 0 ? 'up' : n < 0 ? 'down' : '');

/* ---------- Year and quarters ---------- */
function fiscal(ym) {
  const [y, m] = ym.split('-').map(Number);
  const s = db.settings.fyStart;
  const startYear = m >= s ? y : y - 1;
  const idx = (m - s + 12) % 12;
  return { startYear, q: Math.floor(idx / 3) + 1, key: startYear + '-Q' + (Math.floor(idx / 3) + 1) };
}
function quarterLabel(f) {
  if (db.settings.fyStart === 1) return 'Q' + f.q + ' ' + f.startYear;
  return 'Q' + f.q + ' FY' + String(f.startYear).slice(2) + '/' + String(f.startYear + 1).slice(2);
}
/* ---------- Plan in force for a month ---------- */
// A function, not a const: load() needs it before the script gets this far.
function planOf(st) { return JSON.parse(JSON.stringify(Object.fromEntries(PLAN_KEYS.map((k) => [k, st[k]])))); }
function planAt(ym) {
  if (isMonth(ym)) for (const p of db.settings.planPast) if (ym <= p.until) return p;
  return db.settings;
}
// The monthly target only changes pay when a bonus or extra rate is worked out from it. Otherwise it's just a goal: today's counts for every month.
const usesTarget = (st) => !!(st.bonusFlat || st.accelRate) && (st.quotaPer === 'month' || !st.quota);
const targetOf = (st) => (usesTarget(st) ? st.target : db.settings.target);
// Do two plans always pay the same? Fields a plan doesn't use are left out.
function samePlan(x, y) {
  const key = (st) => JSON.stringify([st.basis, st.tiers.map((t) => [t.from, t.rate]), st.tiers.length > 1 && [st.stepBy, st.stepBy === 'amount' && st.stepMode],
    st.bonusFlat || 0, st.accelRate || 0, st.basePay || 0, !!(st.bonusFlat || st.accelRate) && [st.quotaPer, st.quotaPer !== 'month' && st.quota ? st.quota : 0], usesTarget(st) && (st.target || 0),
    st.draw || 0, !!st.draw && st.drawType, st.prodRates.map((p) => [p.p.toLowerCase(), p.rate]).sort((a, b) => (a[0] < b[0] ? -1 : 1))]);
  return key(x) === key(y);
}
// Put a changed plan in force from month start on (null = every month). Earlier months keep what they had; later changes are replaced.
function setPlan(next, start) {
  const st = db.settings;
  let past = [];
  if (start) {
    const until = addMonths(start, -1);
    past = st.planPast.filter((p) => p.until < until).concat({ ...planOf(planAt(until)), until });
  }
  Object.assign(st, next);
  st.planPast = past.filter((p, i) => !samePlan(p, past[i + 1] || st));
}
// Quota period for the bonus: the month itself, its fiscal quarter or its fiscal year.
function quotaPeriod(ym, per = planAt(ym).quotaPer) {
  const [, mo] = ym.split('-').map(Number);
  const idx = (mo - db.settings.fyStart + 12) % 12;
  const f = fiscal(ym);
  if (per === 'quarter') return { key: f.key, last: idx % 3 === 2, label: quarterLabel(f), n: 3 };
  if (per === 'year') return { key: 'Y' + f.startYear, last: idx === 11, label: yearLabel(f.startYear), n: 12 };
  return { key: ym, last: true, label: ym, n: 1 };
}
function quotaFor(st = db.settings) {
  const target = targetOf(st);
  if (st.quotaPer === 'month') return target;
  if (st.quota) return st.quota;
  return target ? target * (st.quotaPer === 'quarter' ? 3 : 12) : null;
}
// Basis total for the quota period that month m is in, using m (maybe unsaved) in place of its saved row.
// Month m's plan sets the period and what is counted for all of it, so a plan change mid-quarter never mixes GP with sales.
function periodTotal(m) {
  const st = planAt(m.month), P = quotaPeriod(m.month);
  let t = 0, n = 0;
  for (const x of allMonths()) {
    if (x.month >= m.month || quotaPeriod(x.month, st.quotaPer).key !== P.key) continue; // only months up to m
    const b = basisVal(x, st);
    if (b != null) { t += b; n++; }
  }
  const b = basisVal(m);
  if (b != null) { t += b; n++; }
  return { P, total: t, n };
}
const yearLabel = (startYear) => (db.settings.fyStart === 1 ? String(startYear) : 'FY' + String(startYear).slice(2) + '/' + String(startYear + 1).slice(2));

/* ---------- Commission math ---------- */
// gpSales (months from logged sales): sales that have a GP entered, so a sale missing its GP can't pull the % down (v32).
const gpPct = (m) => { const s = m.gpSales != null ? m.gpSales : m.sales; return s && m.gp != null ? (m.gp / s) * 100 : null; };
function rateFor(p, st = db.settings) {
  const tiers = st.tiers;
  let r = tiers[0].rate;
  if (p == null) return r;
  for (const t of tiers) if (p + 1e-9 >= t.from) r = t.rate;
  return r;
}
const basisWord = (st = db.settings) => (st.basis === 'gp' ? 'GP' : 'sales');
const basisVal = (m, st = planAt(m.month)) => (st.basis === 'gp' ? m.gp : m.sales);
// Commission from the plan's steps only (no bonuses).
function commissionOn(base, gpP, st = db.settings) {
  if (st.stepBy !== 'amount') return (base * rateFor(gpP, st)) / 100;
  const t = st.tiers;
  if (base <= 0) return (base * t[0].rate) / 100;
  if (st.stepMode === 'whole') {
    let r = t[0].rate;
    for (const x of t) if (base + 1e-9 >= x.from) r = x.rate;
    return (base * r) / 100;
  }
  let c = 0;
  t.forEach((x, i) => {
    const top = i + 1 < t.length ? t[i + 1].from : Infinity;
    const slice = Math.min(base, top) - x.from;
    if (slice > 0) c += (slice * x.rate) / 100;
  });
  return c;
}
// Special rates: sales logged that month for an account (or product) with its own rate are paid at that rate
// instead of the month's normal plan rate. Account rate wins over product rate.
function specialAdj(m, base, comm) {
  const none = { adj: 0, n: 0 };
  if (!isMonth(m.month) || !base || base <= 0) return none;
  const st = planAt(m.month);
  const accRate = new Map(db.accounts.map((a) => [a.id, rateOn(a, m.month)]).filter((x) => x[1] != null));
  const prod = new Map((st.prodRates || []).map((x) => [x.p.toLowerCase(), x.rate]));
  if (!accRate.size && !prod.size) return none;
  const eff = (comm / base) * 100; // the plan's average rate for this month
  let adj = 0, n = 0;
  for (const o of db.orders) {
    if (!o.d.startsWith(m.month)) continue;
    let r = accRate.get(o.acct);
    if (r == null && o.product) r = prod.get(o.product.trim().toLowerCase());
    if (r == null) for (const g of [catOf(o.product), o.cat]) if (g && r == null) r = prod.get(g.toLowerCase());
    if (r == null) continue;
    const ob = st.basis === 'gp' ? o.gp : o.sale;
    if (ob == null) continue;
    adj += (ob * (r - eff)) / 100;
    n++;
  }
  return { adj, n };
}
// Everything the plan says for a month: commission, target bonus, extra rate above target, and that month's bonus or spiff.
function breakdown(m) {
  const st = planAt(m.month);
  const base = basisVal(m);
  const spiff = m.bonus != null ? m.bonus : 0;
  if (base == null) return m.bonus != null ? { comm: 0, hit: false, flat: 0, accel: 0, spiff, total: spiff, noBase: true } : null;
  const plain = commissionOn(base, gpPct(m), st);
  const sp = specialAdj(m, base, plain);
  const comm = plain + sp.adj;
  // Bonus and extra rate: on the monthly target, or (quarter/year quota) in the last month of the period on the period total.
  let hit = false, flat = 0, accel = 0, quota = null;
  const goal = isMonth(m.month) ? quotaFor(st) : null;
  if (goal != null) {
    const pt = st.quotaPer === 'month' ? { P: { last: true }, total: base } : periodTotal(m);
    quota = { goal, total: pt.total, last: pt.P.last, label: pt.P.label };
    if (pt.P.last) {
      hit = pt.total >= goal;
      flat = hit && st.bonusFlat ? st.bonusFlat : 0;
      accel = st.accelRate && pt.total > goal ? ((pt.total - goal) * st.accelRate) / 100 : 0;
    }
  }
  return { comm, plain, special: sp.adj, specialN: sp.n, hit, flat, accel, spiff, quota, total: comm + flat + accel + spiff };
}
// What the plan earns for the month, before any draw.
function earned(m) {
  const b = breakdown(m);
  return b ? b.total : null;
}
// Draw: you get at least the draw. Recoverable: a short month adds to what you owe, paid back from later months above the draw.
// What's owed carries over a plan change. It only comes off commission in months with a recoverable draw.
function applyDraw(e, bal, st) {
  const d = st.draw;
  if (!d) return { pay: e, bal, added: 0, back: 0, topUp: 0 };
  if (st.drawType === 'non') return { pay: Math.max(e, d), bal, added: 0, back: 0, topUp: Math.max(0, d - e) };
  if (e < d) return { pay: d, bal: bal + d - e, added: d - e, back: 0, topUp: d - e };
  const back = Math.min(bal, e - d);
  return { pay: e - back, bal: bal - back, added: 0, back, topUp: 0 };
}
let drawCache = { db: null, rev: -1, now: '', list: [] };
function drawRun() {
  const now = thisMonth();
  if (drawCache.db === db && drawCache.rev === saveRev && drawCache.now === now) return drawCache.list;
  const list = [];
  const rows = allMonths();
  const have = new Set(rows.map((m) => m.month));
  const owes = (st) => st.draw && st.drawType !== 'non';
  // Finished months with nothing entered still paid the draw, so from the first month on they count as $0 earned.
  const gaps = [];
  if (rows.length) {
    const floor = addMonths(now, -600); // a mistyped year can't add thousands of months
    for (let ym = rows[0].month < floor ? floor : rows[0].month; ym < now; ym = addMonths(ym, 1)) if (!have.has(ym) && owes(planAt(ym))) gaps.push({ month: ym, gap: true });
  }
  let bal = 0;
  for (const m of rows.concat(gaps).sort((a, b) => (a.month < b.month ? -1 : 1))) {
    const st = planAt(m.month);
    // Same for a finished month where only a paid amount no bigger than the draw was typed in: that was the draw.
    const zero = !!m.gap || (m.month < now && !!owes(st) && noTotals(m) && m.bonus == null && (m.paid == null || m.paid <= st.draw + 0.5));
    const e = zero ? 0 : earned(m);
    if (e == null) { list.push({ month: m.month, before: bal, after: bal, r: null }); continue; }
    const r = applyDraw(e, bal, st);
    list.push({ month: m.month, before: bal, after: r.bal, r, zero, gap: !!m.gap });
    bal = r.bal;
  }
  drawCache = { db, rev: saveRev, now, list };
  return list;
}
// Draw result for month m (may be unsaved): starts from what was owed after the saved months before it.
function drawFor(m) {
  const st = planAt(m.month);
  if (!st.draw || !isMonth(m.month)) return null;
  const e = earned(m);
  if (e == null) return null;
  let before = 0;
  for (const x of drawRun()) if (x.month < m.month) before = x.after;
  return { e, before, ...applyDraw(e, before, st) };
}
// What's owed at the end of the last finished month. The month in progress isn't counted until it's over (v35).
function drawOwed() {
  const now = thisMonth();
  let owed = 0;
  for (const x of drawRun()) if (x.month < now) owed = x.after;
  return owed;
}
// True when the month in progress would change what's owed if it ended today.
const drawOpen = () => drawRun().some((x) => x.month === thisMonth() && x.r && (x.r.added || x.r.back));
function expected(m) {
  const e = earned(m);
  const dw = e == null ? null : drawFor(m);
  return dw ? dw.pay : e;
}
const basePay = (st = db.settings) => st.basePay || 0;
// What the rep actually got, or what they should get if not paid yet.
const actual = (m) => (m.paid != null ? m.paid : expected(m));
function describePlan(st = db.settings) {
  const t = st.tiers;
  let out;
  if (t.length === 1) out = 'Your plan: ' + pct(t[0].rate, 2) + ' of ' + basisWord(st) + '.';
  else if (st.stepBy === 'amount') {
    out = 'Your plan: ' + t.map((x, i) => pct(x.rate, 2) + (i === 0 ? ' up to ' + money(t[1].from) : ' from ' + money(x.from))).join(', ') + ' of monthly ' + basisWord(st)
      + (st.stepMode === 'whole' ? ', whole month at the step reached.' : ', each rate on the part above its step.');
  } else {
    const rates = t.map((x) => x.rate);
    out = 'Your plan: ' + pct(Math.min(...rates), 2) + ' to ' + pct(Math.max(...rates), 2) + ' of ' + basisWord(st) + ', in ' + t.length + ' steps by GP %.';
  }
  const goalWord = st.quotaPer === 'quarter' ? 'your quarterly quota' : st.quotaPer === 'year' ? 'your yearly quota' : 'target';
  if (st.bonusFlat) out += ' ' + money(st.bonusFlat) + ' bonus when you hit ' + goalWord + '.';
  if (st.accelRate) out += ' Plus ' + pct(st.accelRate, 2) + ' on ' + basisWord(st) + ' above ' + goalWord + '.';
  if (st.basePay) out += ' Base pay ' + money(st.basePay) + ' a month.';
  const nA = st !== db.settings ? 0 : db.accounts.filter((a) => rateOn(a, thisMonth()) != null).length;
  const nP = (st.prodRates || []).length;
  if (nA || nP) out += ' Special rates: ' + [nA ? nA + (nA === 1 ? ' account' : ' accounts') : '', nP ? nP + (nP === 1 ? ' product' : ' products') : ''].filter(Boolean).join(', ') + '.';
  if (st.quotaPer !== 'month' && quotaFor(st) != null) out += ' Quota: ' + money(quotaFor(st)) + ' a ' + (st.quotaPer === 'quarter' ? 'quarter' : 'year') + ', paid in its last month.';
  if ((st.bonusFlat || st.accelRate) && quotaFor(st) == null) out += ' Set a target to use the bonus.';
  if (st.draw) out += ' ' + money(st.draw) + ' draw a month' + (st.drawType === 'non' ? ', guaranteed.' : ', paid back from later commission.');
  return out;
}

/* ---------- Navigation ---------- */
const VIEWS = ['today', 'accounts', 'sales', 'commission', 'settings'];
function show(view) {
  if (!VIEWS.includes(view)) view = 'today';
  if (view === 'sales' && !db.settings.trackSales) view = 'today';
  $('fab').hidden = view === 'settings';
  document.querySelector('.tabs button[data-view=sales]').hidden = !db.settings.trackSales;
  if (view === 'settings' && $('view-settings').hidden) setGrp = null; // coming in from another tab: start at the list
  for (const v of VIEWS) $('view-' + v).hidden = v !== view;
  document.querySelectorAll('.tabs button').forEach((b) => {
    const on = b.dataset.view === view;
    b.classList.toggle('on', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  if (location.hash !== '#' + view) history.replaceState(null, '', '#' + view);
  window.scrollTo(0, 0);
  render();
}
document.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => show(b.dataset.view)));
window.addEventListener('hashchange', () => { const v = location.hash.slice(1); if (VIEWS.includes(v)) show(v); });

document.querySelectorAll('dialog').forEach((d) => {
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close(); // tap on the dark backdrop
    if (e.target.closest && e.target.closest('[data-close]')) d.close();
  });
});

/* In-app question box (v17). Replaces confirm() and prompt(), which some browsers and app windows don't show.
   ask(text) -> true/false. { word: 'CLEAR' } -> OK unlocks once typed. { input: '' } -> the typed text or null.
   { alone: true } -> just an OK button. */
let askDone = null, askOpt = {};
function ask(text, o = {}) {
  const d = $('dlg-ask');
  if (askDone) { const f = askDone; askDone = null; f(askOpt.input != null ? null : false); }
  if (d.open) d.close();
  askOpt = o;
  const inp = $('ask-in');
  const wantIn = !!o.word || o.input != null;
  $('ask-t').textContent = text;
  $('ask-f').hidden = !wantIn;
  $('ask-l').textContent = o.word ? 'Type ' + o.word + ' to confirm' : (o.label || '');
  inp.value = o.input != null ? o.input : '';
  inp.setAttribute('autocapitalize', o.word ? 'characters' : 'sentences');
  const ok = $('ask-ok');
  ok.textContent = o.ok || 'OK';
  ok.className = 'btn ' + (o.danger ? 'danger-fill' : 'primary');
  $('ask-no').textContent = o.no || 'Cancel';
  $('ask-no').hidden = !!o.alone;
  askLock();
  d.showModal();
  (wantIn ? inp : ok).focus();
  return new Promise((res) => { askDone = res; });
}
function askLock() {
  const typed = $('ask-in').value.trim().toUpperCase();
  $('ask-ok').setAttribute('aria-disabled', askOpt.word && typed !== askOpt.word ? 'true' : 'false');
}
$('ask-in').addEventListener('input', askLock);
$('f-ask').addEventListener('submit', (e) => {
  e.preventDefault();
  if ($('ask-ok').getAttribute('aria-disabled') === 'true') return;
  const v = askOpt.input != null ? $('ask-in').value : true;
  const f = askDone;
  askDone = null;
  $('dlg-ask').close();
  if (f) f(v);
});
$('ask-no').addEventListener('click', () => $('dlg-ask').close());
$('dlg-ask').addEventListener('close', () => {
  // The close event comes late: if a new question already opened, it isn't this one's answer.
  if (!askDone || $('dlg-ask').open) return;
  const f = askDone;
  askDone = null;
  f(askOpt.input != null ? null : false);
});

/* ---------- Account helpers ---------- */
// Monthly sales per account: what was logged in the Sales tab, unless a month was typed in by hand.
function acctMonths(a) {
  if (!amCache) {
    amCache = new Map();
    const put = (id, row) => { if (!amCache.has(id)) amCache.set(id, new Map()); amCache.get(id).set(row.month, row); };
    const sums = new Map();
    for (const o of db.orders) {
      const k = o.acct + '|' + o.d.slice(0, 7);
      const x = sums.get(k) || { acct: o.acct, month: o.d.slice(0, 7), sales: 0, gp: 0, hasG: false, gpSales: 0, n: 0 };
      x.sales += o.sale || 0; x.n++;
      if (o.gp != null) { x.gp += o.gp; x.gpSales += o.sale || 0; x.hasG = true; }
      sums.set(k, x);
    }
    for (const x of sums.values()) put(x.acct, { month: x.month, sales: x.sales, gp: x.hasG ? x.gp : null, gpSales: x.gpSales, src: 'orders', n: x.n });
    for (const acc of db.accounts) for (const r of acc.sales) put(acc.id, { ...r, src: 'manual' });
  }
  const m = amCache.get(a.id);
  return m ? [...m.values()].sort((x, y) => (x.month < y.month ? -1 : 1)) : [];
}
function orderTotals(ym, acctId) {
  let sales = 0, gp = 0, n = 0;
  let noGp = 0;
  for (const o of db.orders) if (o.d.startsWith(ym) && (!acctId || o.acct === acctId)) { sales += o.sale || 0; gp += o.gp || 0; n++; if (o.gp == null) noGp++; }
  return { sales, gp, n, noGp };
}
function gpIn(a, fromYm, toYm) {
  let s = 0;
  for (const x of acctMonths(a)) if (x.month >= fromYm && x.month <= toYm && x.gp != null) s += x.gp;
  return s;
}
const latestMonth = () => {
  const all = db.months.map((m) => m.month).concat(...db.accounts.map((a) => a.sales.map((x) => x.month)), db.orders.map((o) => o.d.slice(0, 7)));
  return all.length ? all.reduce((a, b) => (a > b ? a : b)) : thisMonth();
};
const lastVisit = (a) => { let v = ''; for (const l of a.log) if (l.type === 'visit' && l.d > v) v = l.d; return v; };
const visitEvery = (a) => a.visitEvery || db.settings.visitDays;
const tracksVisits = (a) => a.kind === 'Account' || a.visitEvery != null;
// New accounts start their clocks the day they're added (v31), so a fresh book isn't all overdue on day one.
const visitOver = (a) => daysSince(lastVisit(a) || a.added) - visitEvery(a); // > 0 means a visit is due
const contactAge = (a) => daysSince(a.last || a.added); // for the "not contacted in a while" flag
const visitFlag = (a) => db.settings.flagVisits && tracksVisits(a); // visit tracking switched on for this account
const staleLimit = () => (db.settings.flagContact ? db.settings.staleDays : Infinity);
const gp12 = (a, end) => gpIn(a, addMonths(end, -11), end);
const ageText = (d) => (d === Infinity ? 'Not Yet' : d === 0 ? 'Today' : d + 'd ago');
function nextText(a) {
  if (!a.next) return '';
  const n = daysUntil(a.next);
  const when = n < 0 ? (-n === 1 ? '1 day late' : -n + ' days late') : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : dayLabel(a.next, true);
  return when + ' · ' + TYPE_WORD[a.nextType] + (a.nextNote ? ': ' + a.nextNote : '');
}

/* ---------- Accounts ---------- */
let kind = 'Account';
let query = '';
let sortBy = 'contact';
let openId = null;

document.querySelectorAll('.seg-b').forEach((b) => b.addEventListener('click', () => setKind(b.dataset.kind)));
function setKind(k) {
  kind = k;
  document.querySelectorAll('.seg-b').forEach((x) => { const on = x.dataset.kind === k; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
  renderAccounts();
}
$('acc-search').addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); renderAccounts(); });
$('acc-sort').addEventListener('change', (e) => { sortBy = e.target.value; renderAccounts(); });

function contactLinks(a) {
  const tel = a.phone.replace(/[^0-9+]/g, '');
  const mail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email) ? 'mailto:' + encodeURIComponent(a.email).replace('%40', '@') : '';
  return { tel: tel ? 'tel:' + tel : '', sms: tel ? 'sms:' + tel : '', mail };
}
function actBtn(label, cls, href, onClick) {
  const x = el(href === null ? 'button' : 'a', 'act ' + cls, label);
  if (href === null) x.type = 'button'; else x.href = href;
  x.addEventListener('click', onClick);
  return x;
}
// Call / Text / Email for a card. A button with no number or email behind it is left out (v38).
function contactBtns(a, types) {
  if (!db.settings.showContact) return [];
  const L = contactLinks(a);
  return [['Call', 'a-call', L.tel, 'call'], ['Text', 'a-text', L.sms, 'text'], ['Email', 'a-mail', L.mail, 'email']]
    .filter((x) => x[2] && types.includes(x[3]))
    .map(([label, cls, href, type]) => actBtn(label, cls, href, () => touch(a.id, type)));
}
// The one thing to know about an account (v38): [amber words, the rest]. Most urgent first:
// follow-up late or today, visit due, not contacted in a while, next follow-up, then who and when.
function statusBits(a, d, stale) {
  const lv = lastVisit(a);
  const seen = lv ? 'Visited ' + ageText(daysSince(lv)).toLowerCase() : 'Not visited yet';
  const over = visitFlag(a) && visitOver(a) > 0;
  if (sortBy === 'visit' && visitFlag(a)) return [over ? 'Visit due' : '', seen]; // the line matches the sort
  const what = a.next ? TYPE_WORD[a.nextType] + (a.nextNote ? ': ' + a.nextNote : '') : '';
  const n = a.next ? daysUntil(a.next) : 1;
  if (n < 0) return [-n === 1 ? '1 day late' : -n + ' days late', what];
  if (n === 0) return ['Today', what];
  if (over) return ['Visit due', seen];
  const spoke = a.last ? 'Contacted ' + ageText(daysSince(a.last)).toLowerCase() : 'Not contacted yet';
  if (d > stale) return ['Call due', spoke];
  if (a.next) return ['', 'Next: ' + nextText(a)];
  return ['', (a.contact ? a.contact + ' · ' : '') + spoke];
}
function card(a, d, end, stale) {
  const li = el('li', 'has-acts');
  const b = el('button', 'card-b');
  b.type = 'button';
  const top = el('div', 'card-top');
  top.append(el('b', null, a.name));
  b.append(top);
  if (kind === 'Follow') {
    const n = daysUntil(a.next);
    top.append(el('span', 'age ' + (n < 0 ? 'late' : n === 0 ? 'due' : ''), n < 0 ? 'Late' : n === 0 ? 'Today' : dayLabel(a.next, true)));
    b.append(el('span', 'card-sub ink', TYPE_WORD[a.nextType] + (a.nextNote ? ': ' + a.nextNote : '')));
    if (a.contact) b.append(el('span', 'card-sub', a.contact + (a.kind === 'Prospect' ? ' · Prospect' : '')));
  } else {
    const g = gp12(a, end);
    if (g) top.append(el('span', 'age', money(g) + ' GP'));
    const [hot, rest] = statusBits(a, d, stale);
    const line = el('span', 'card-sub');
    if (hot) line.append(el('span', 'flag', hot), document.createTextNode(rest ? ' · ' : ''));
    line.append(document.createTextNode(rest));
    b.append(line);
  }
  b.addEventListener('click', () => openView(a.id));
  const acts = el('div', 'card-acts');
  acts.append(...contactBtns(a, ['call', 'text', 'email']), actBtn('Visit', 'a-visit', null, () => touch(a.id, 'visit')));
  if (db.settings.trackSales) acts.append(actBtn('+ Sale', 'a-sale', null, () => openOrder(null, a.id)));
  li.append(b, acts);
  return li;
}

// A logged call was removed or moved off day "gone": Last Contacted goes back to the newest one left (v35).
// Notes don't count as contact (v37).
function relast(a, gone) {
  if (a.last !== gone || a.log.some((l) => l.d === gone && l.type !== 'note')) return;
  a.last = a.log.reduce((m, l) => (l.type !== 'note' && l.d > m ? l.d : m), a.base || '');
}

// Tapping Call / Text / Email / Visit logs it right away. After a call or visit, ask how it went.
let pending = null;
function touch(id, type, who) {
  const a = db.accounts.find((x) => x.id === id);
  if (!a) return;
  const entry = { id: uid(), d: todayStr(), note: TOUCH_NOTE[type] + (who ? ' ' + who : ''), type };
  a.log = cleanLog(a.log.concat(entry));
  if (!a.last || entry.d > a.last) a.last = entry.d;
  save();
  if (type === 'visit') { setTimeout(() => openLog(id, entry.id, 'visit'), 0); }
  else if (type === 'call') {
    pending = { acct: id, logId: entry.id, at: Date.now(), left: false };
    // On a phone the call app takes over and we ask when you come back. If nothing took over (desktop, cancelled), ask after a few seconds.
    setTimeout(() => { if (pending && pending.logId === entry.id && !pending.left && document.visibilityState === 'visible') askAfterCall(); }, 4000);
  }
  setTimeout(() => { render(); if ($('dlg-view').open && openId === id && !$('dlg-log').open) openView(id); }, 0);
}
document.addEventListener('visibilitychange', () => {
  if (!pending) return;
  if (document.visibilityState === 'hidden') pending.left = true;
  else if (Date.now() - pending.at < 3 * 3600e3) setTimeout(askAfterCall, 300);
  else pending = null;
});
function askAfterCall() {
  const p = pending;
  pending = null;
  if (p) openLog(p.acct, p.logId, 'call');
}

function renderAccounts() {
  const stale = staleLimit();
  const end = latestMonth();
  const vOpt = $('acc-sort').querySelector('option[value=visit]');
  vOpt.hidden = vOpt.disabled = !db.settings.flagVisits;
  if (sortBy === 'visit' && !db.settings.flagVisits) { sortBy = 'contact'; $('acc-sort').value = 'contact'; }
  const today = todayStr();
  const follows = db.accounts.filter((a) => a.next);
  $('cnt-acc').textContent = db.accounts.filter((a) => a.kind === 'Account').length;
  $('cnt-pro').textContent = db.accounts.filter((a) => a.kind === 'Prospect').length;
  const dueNow = follows.filter((a) => a.next <= today).length;
  $('cnt-fol').textContent = dueNow || follows.length;
  $('cnt-fol').classList.toggle('hot', dueNow > 0);
  $('acc-sort').hidden = kind === 'Follow';

  const ofKind = kind === 'Follow' ? follows : db.accounts.filter((a) => a.kind === kind);
  let rows = ofKind;
  if (query) {
    // Search also looks at what each account has bought on the Sales tab (v31).
    const sold = new Map();
    for (const o of db.orders) if (o.product) sold.set(o.acct, (sold.get(o.acct) || '') + ' ' + o.product + ' ' + (o.cat || ''));
    rows = rows.filter((a) => [a.name, peopleText(a), a.address, a.what, a.buys, a.supplier, a.notes, a.nextNote, sold.get(a.id) || ''].some((v) => v.toLowerCase().includes(query)));
  }
  rows = rows.map((a) => ({ a, d: contactAge(a), v: gp12(a, end) }));
  if (kind === 'Follow') rows.sort((x, y) => (x.a.next < y.a.next ? -1 : x.a.next > y.a.next ? 1 : 0));
  else if (sortBy === 'value') rows.sort((x, y) => y.v - x.v || x.a.name.localeCompare(y.a.name));
  else if (sortBy === 'visit') rows.sort((x, y) => (visitFlag(y.a) ? visitOver(y.a) : -1e9) - (visitFlag(x.a) ? visitOver(x.a) : -1e9) || x.a.name.localeCompare(y.a.name));
  else if (sortBy === 'name') rows.sort((x, y) => x.a.name.localeCompare(y.a.name));
  else rows.sort((x, y) => (x.d === y.d ? x.a.name.localeCompare(y.a.name) : y.d > x.d ? 1 : -1));

  const list = $('acc-list');
  list.replaceChildren(...rows.map(({ a, d }) => card(a, d, end, stale)));

  // Summary box: the numbers that matter, each its own tile. Tapping one sorts by it.
  const sum = $('acc-sum');
  const note = $('acc-sum-note');
  sum.replaceChildren();
  note.textContent = '';
  const tile = (n, label, warn, sortKey) => {
    const t = el(sortKey ? 'button' : 'div', 'stat' + (warn && n ? ' warn' : '') + (sortKey && sortBy === sortKey ? ' on' : ''));
    t.append(el('b', 'stat-n', String(n)), el('span', 'stat-l', label));
    if (sortKey) {
      t.type = 'button';
      t.setAttribute('aria-label', n + ' ' + label + '. Sort by this');
      t.addEventListener('click', () => { sortBy = sortKey; $('acc-sort').value = sortKey; renderAccounts(); });
    }
    sum.append(t);
  };
  if (kind === 'Follow') {
    if (follows.length) {
      tile(follows.length, follows.length === 1 ? 'Follow-up' : 'Follow-ups', false, null);
      tile(dueNow, 'Due now', true, null);
      note.textContent = 'Soonest first';
    }
  } else if (ofKind.length) {
    const word = kind === 'Account' ? (ofKind.length === 1 ? 'Account' : 'Accounts') : (ofKind.length === 1 ? 'Prospect' : 'Prospects');
    tile(ofKind.length, word, false, null);
    if (db.settings.flagContact) tile(ofKind.filter((a) => contactAge(a) > stale).length, 'Not contacted in ' + stale + '+ days', true, 'contact');
    if (db.settings.flagVisits) tile(ofKind.filter((a) => visitFlag(a) && visitOver(a) > 0).length, 'Due for a visit', false, 'visit');
    const how = { contact: 'Longest since contact first', visit: 'Most overdue visit first', value: 'Biggest first', name: 'A to Z' }[sortBy];
    note.textContent = how + (query ? ' · ' + rows.length + (rows.length === 1 ? ' match' : ' matches') : '');
  }

  const empty = $('acc-empty');
  empty.hidden = rows.length > 0;
  empty.textContent = ofKind.length ? 'Nothing matches that search.'
    : kind === 'Account' ? 'No accounts yet. Tap the + button, then New Account, to put in your first one. Or load sample data in Settings to try it out.'
    : kind === 'Prospect' ? 'No prospects yet. Tap the + button, then New Account, and pick Prospect.'
    : 'No follow-ups set. Open an account and tap Log Call or Log A Visit to set the next one.';
}

function openView(id) {
  const a = db.accounts.find((x) => x.id === id);
  if (!a) return;
  openId = id;
  $('v-name').textContent = a.name;
  $('v-kind').textContent = a.kind === 'Account' ? 'My Account' : 'Prospect';

  renderAcctStats(a);
  const nb = $('v-next');
  nb.hidden = !a.next;
  nb.replaceChildren();
  if (a.next) {
    const n = daysUntil(a.next);
    nb.className = 'next-box' + (n < 0 ? ' late' : n === 0 ? ' due' : '');
    nb.append(el('small', null, 'Next Follow-Up'), el('b', null, nextText(a)));
    const cal = el('button', 'link cal-add', 'Add To Calendar');
    cal.type = 'button';
    cal.addEventListener('click', () => addToCalendar(a));
    nb.append(cal);
  }

  const dl = $('v-fields');
  dl.replaceChildren();
  const d = daysSince(a.last);
  const add = (label, val, cls) => {
    if (!val) return;
    const w = el('div');
    w.append(el('dt', null, label), el('dd', cls || null, val));
    dl.append(w);
  };
  add('Last Contacted', a.last ? dayLabel(a.last) + ' · ' + ageText(d) : 'Not yet', contactAge(a) > staleLimit() ? 'warn' : null);
  if (visitFlag(a)) {
    const lv = lastVisit(a);
    const over = visitOver(a);
    add('Last Visit', (lv ? dayLabel(lv) + ' · ' + ageText(daysSince(lv)) : 'Not visited yet') + ' · Visit every ' + visitEvery(a) + ' days' + (over > 0 ? ' · Due' : ''), over > 0 ? 'warn' : null);
  } else if (lastVisit(a)) add('Last Visit', dayLabel(lastVisit(a)) + ' · ' + ageText(daysSince(lastVisit(a))));
  if (a.rate != null) {
    const ended = a.rateUntil && a.rateUntil < thisMonth();
    add('Special Rate', pct(a.rate, 2) + ' of ' + basisWord() + (a.rateFrom ? ' · From ' + monthLabel(a.rateFrom) : '') + (a.rateUntil ? (ended ? ' · Ended ' : ' · Until end of ') + monthLabel(a.rateUntil) : ''), ended ? null : 'up');
  }
  if (a.ratePast.length) add('Earlier Rates', a.ratePast.map((x) => pct(x.rate, 2) + (x.from ? ' ' + monthLabel(x.from) + ' to ' : ' until end of ') + monthLabel(x.until)).join(', '));
  add('Main Contact', whoText(a.contact, a.role));
  add('Phone', a.phone);
  add('Email', a.email);
  const pw = el('div');
  const pd = el('dd', 'ppl');
  for (const p of a.people) pd.append(personRow(a, p));
  const addP = el('button', 'link ppl-add', '+ Add Contact');
  addP.type = 'button';
  addP.addEventListener('click', () => { $('dlg-view').close(); openForm(a.id, true); });
  if (a.people.length < MAX_PEOPLE) pd.append(addP);
  pw.append(el('dt', null, a.people.length ? 'Other Contacts' : 'Contacts'), pd);
  dl.append(pw);
  if (a.address) {
    const q = encodeURIComponent(a.address.replace(/\s+/g, ' '));
    const apple = 'https://maps.apple.com/?q=' + q;
    const google = 'https://www.google.com/maps/search/?api=1&query=' + q;
    const onApple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
    const link = (text, href, cls) => { const x = el('a', cls, text); x.href = href; x.target = '_blank'; x.rel = 'noopener noreferrer'; return x; };
    const w = el('div');
    const dd = el('dd');
    const main = link(a.address, onApple ? apple : google, 'addr');
    main.setAttribute('aria-label', 'Open ' + a.address + ' in ' + (onApple ? 'Apple Maps' : 'Google Maps'));
    const alt = el('span', 'maps');
    alt.append(link('Apple Maps', apple, 'btn sm'), link('Google Maps', google, 'btn sm'));
    dd.append(main, alt);
    w.append(el('dt', null, 'Address'), dd);
    dl.append(w);
  }
  add('What They Do', a.what);
  add('What They Buy', a.buys);
  add('Competitor Supplier', a.supplier);
  // The numbers box at the top already shows 12-month GP when sales are tracked (v31: no repeat here).
  const g = gp12(a, latestMonth());
  if (g && $('v-stats').hidden) add('GP Last 12 Months', money(g));
  add('Notes', a.notes);

  const sw = $('v-sales-wrap');
  const tb = $('v-sales');
  tb.replaceChildren();
  const recent = acctMonths(a).slice(-6).reverse();
  sw.hidden = !recent.length;
  for (const x of recent) {
    const tr = el('tr');
    tr.append(el('td', null, monthLabel(x.month)), el('td', 'num', x.sales == null ? '' : money(x.sales)), el('td', 'num', x.gp == null ? '' : money(x.gp)));
    tb.append(tr);
  }
  const ords = db.orders.filter((o) => o.acct === a.id).sort((x, y) => (x.d < y.d ? 1 : x.d > y.d ? -1 : 0));
  $('v-orders-wrap').hidden = !ords.length || !db.settings.trackSales;
  $('v-sale').hidden = !db.settings.trackSales;
  $('v-hist-wrap').hidden = !db.settings.showHistory;
  $('v-orders').replaceChildren(...ords.slice(0, 5).map((o) => orderItem(o, false)));
  const aq = db.quotes.filter((q) => q.acct === a.id).sort((x, y) => (y.stage === 'open') - (x.stage === 'open') || (x.d < y.d ? 1 : x.d > y.d ? -1 : 0));
  $('v-quotes-wrap').hidden = !aq.length;
  $('v-quotes').replaceChildren(...aq.slice(0, 6).map((q) => quoteItem(q, false)));

  const hist = $('v-hist');
  hist.replaceChildren();
  const logs = [...a.log].reverse();
  if (!logs.length) hist.append(el('li', 'hint', 'Nothing logged yet. Calls, texts and emails log themselves when you tap them here; visits with Log A Visit.'));
  for (const L of logs.slice(0, 50)) {
    const li = el('li');
    const head = el('div', 'hist-h');
    head.append(el('b', null, dayLabel(L.d) + ' · ' + TYPE_WORD[L.type]));
    const x = el('button', 'link danger-link', 'Remove');
    x.type = 'button';
    x.addEventListener('click', async () => {
      if (!(await ask('Remove this from the history?', { ok: 'Remove', danger: true }))) return;
      a.log = a.log.filter((y) => y.id !== L.id);
      relast(a, L.d);
      save();
      render();
      openView(a.id);
    });
    const ed = el('button', 'link', L.note && !AUTO_NOTES.includes(L.note) ? 'Edit' : 'Add Note');
    ed.type = 'button';
    ed.addEventListener('click', () => openLog(a.id, L.id, null));
    const tools = el('span', 'hist-t');
    tools.append(ed, x);
    head.append(tools);
    li.append(head);
    if (L.note) li.append(el('p', null, L.note));
    hist.append(li);
  }
  if (logs.length > 50) hist.append(el('li', 'hint', (logs.length - 50) + ' older calls not shown.'));

  const L = contactLinks(a);
  for (const [idn, href] of [['v-call', L.tel], ['v-text', L.sms], ['v-mail', L.mail]]) {
    const ln = $(idn);
    ln.hidden = !href || !db.settings.showContact;
    if (href) ln.href = href; else ln.removeAttribute('href');
  }

  const dlg = $('dlg-view');
  if (!dlg.open) { dlg.showModal(); dlg.scrollTop = 0; }
}

// One of the other contacts on the account screen, with their own Call, Text and Email (v43).
function personRow(a, p) {
  const box = el('div', 'person');
  box.append(el('b', null, p.name || p.role || 'No name'));
  if (p.name && p.role) box.append(el('span', 'muted', p.role));
  const reach = [p.phone, p.email].filter(Boolean).join(' \u00b7 ');
  if (reach) box.append(el('span', 'person-r', reach));
  if (db.settings.showContact) {
    const L = contactLinks(p), acts = el('span', 'person-acts');
    for (const [label, href, type] of [['Call', L.tel, 'call'], ['Text', L.sms, 'text'], ['Email', L.mail, 'email']]) {
      if (!href) continue;
      const x = el('a', 'btn sm', label);
      x.href = href;
      x.setAttribute('aria-label', label + ' ' + (p.name || p.role || 'this contact'));
      x.addEventListener('click', () => touch(a.id, type, p.name));
      acts.append(x);
    }
    if (acts.firstChild) box.append(acts);
  }
  return box;
}

for (const [idn, type] of [['v-call', 'call'], ['v-text', 'text'], ['v-mail', 'email']]) {
  $(idn).addEventListener('click', () => { if ($(idn).getAttribute('href')) touch(openId, type); });
}
$('v-log').addEventListener('click', () => openLog(openId, null, null, 'call'));
$('v-visit').addEventListener('click', () => openLog(openId, null, null, 'visit'));
$('v-sale').addEventListener('click', () => openOrder(null, openId));
$('v-quote').addEventListener('click', () => openQuote(null, openId));

// openLog(account, existing entry id or null, 'call'/'visit' when asking right after one, type for a new entry)
let logTarget = null;
function openLog(acctId, logId, after, newType) {
  const a = db.accounts.find((x) => x.id === acctId);
  if (!a) return;
  const entry = logId ? a.log.find((x) => x.id === logId) : null;
  logTarget = { acct: a.id, logId: entry ? entry.id : null };
  openId = a.id;
  const f = $('f-log');
  const type = entry ? entry.type : newType || 'call';
  f.elements.type.value = type;
  f.elements.d.value = entry ? entry.d : todayStr();
  f.elements.note.value = entry && !AUTO_NOTES.includes(entry.note) ? entry.note : '';
  // A new entry (or one just made) probably handles a follow-up that's due: start it blank.
  // A note doesn't handle anything (v37), so it keeps the follow-up, also when the type is switched in the form.
  logTarget.due = (!entry || after) && !!a.next && a.next <= todayStr();
  fillNext(a, type);
  const word = TYPE_WORD[type];
  $('f-log-h').textContent = (after ? 'How Did The ' + word + ' Go?' : entry ? 'Edit ' + word : 'Log A ' + word) + ' · ' + a.name;
  $('f-log-err').textContent = '';
  const dl = $('dlg-log');
  if (!dl.open) dl.showModal();
  f.elements.note.focus();
}
const nextVals = () => ['next', 'nextType', 'nextNote'].map((n) => $('f-log').elements[n].value).join('\n');
function fillNext(a, type) {
  const f = $('f-log'), handled = logTarget.due && type !== 'note';
  f.elements.next.value = handled ? '' : a.next;
  f.elements.nextType.value = handled ? 'call' : a.nextType;
  f.elements.nextNote.value = handled ? '' : a.nextNote;
  logTarget.filled = nextVals();
}
$('f-log').elements.type.addEventListener('change', (e) => {
  const a = logTarget && db.accounts.find((x) => x.id === logTarget.acct);
  if (a && nextVals() === logTarget.filled) fillNext(a, e.target.value); // not if you already changed it
});
$('f-log').addEventListener('submit', (e) => {
  e.preventDefault();
  const a = logTarget && db.accounts.find((x) => x.id === logTarget.acct);
  if (!a) return;
  const f = e.target;
  const d = f.elements.d.value;
  if (!isDay(d)) { $('f-log-err').textContent = 'Pick the date.'; return; }
  if (d > todayStr()) { $('f-log-err').textContent = 'That date is in the future. Use Next Follow-Up for something you plan to do.'; return; }
  const type = LOG_TYPES.includes(f.elements.type.value) ? f.elements.type.value : 'call';
  const note = str(f.elements.note.value, 500);
  const old = logTarget.logId ? a.log.find((x) => x.id === logTarget.logId) : null;
  const was = old ? old.d : '';
  if (old) { old.d = d; old.type = type; old.note = note || (AUTO_NOTES.includes(old.note) ? TOUCH_NOTE[type] || '' : old.note) || ''; }
  else a.log.push({ id: uid(), d, note: note || TOUCH_NOTE[type] || '', type });
  a.log = cleanLog(a.log);
  if (was) relast(a, was);
  if (type !== 'note' && (!a.last || d > a.last)) a.last = d;
  const nx = f.elements.next.value;
  a.next = isDay(nx) ? nx : '';
  a.nextType = f.elements.nextType.value === 'visit' ? 'visit' : 'call';
  a.nextNote = a.next ? str(f.elements.nextNote.value, 200) : '';
  save();
  $('dlg-log').close();
  render();
  if ($('dlg-view').open) openView(a.id);
});

$('v-edit').addEventListener('click', () => { $('dlg-view').close(); openForm(openId); });
$('v-del').addEventListener('click', async () => {
  const a = db.accounts.find((x) => x.id === openId);
  if (!a || !(await ask('Delete ' + a.name + ', with its history and sales? This can\'t be undone.', { ok: 'Delete', danger: true }))) return;
  db.accounts = db.accounts.filter((x) => x.id !== openId);
  db.orders = db.orders.filter((o) => o.acct !== openId);
  db.quotes = db.quotes.filter((q) => q.acct !== openId);
  save();
  $('dlg-view').close();
  render();
});

let editId = null;
// Typing a new rate starts it this month, unless you picked a month yourself. Putting the old rate back puts its month back.
let rateWas = { rate: null, from: '', auto: null };
$('f-acc').elements.rate.addEventListener('input', () => {
  const from = $('f-acc').elements.rateFrom;
  if (from.value !== (rateWas.auto != null ? rateWas.auto : rateWas.from)) return;
  from.value = rateWas.auto = numOrNull($('f-acc').elements.rate.value) === rateWas.rate ? rateWas.from : thisMonth();
});
const FORM_FIELDS = ['kind', 'name', 'contact', 'phone', 'email', 'address', 'what', 'buys', 'supplier', 'last', 'next', 'nextType', 'visitEvery', 'nextNote', 'rate', 'rateFrom', 'rateUntil', 'notes'];
/* Contacts in the account form (v43). A job is a pick list plus "Other", which opens a box to type in. */
let jobN = 0;
function jobField(value) {
  const wrap = el('div', 'job');
  const lab = el('label', 'field'), sel = document.createElement('select');
  sel.append(new Option('Not set', ''), ...JOBS.map((j) => new Option(j, j)), new Option('Other (type it)', '*'));
  lab.append(el('span', null, 'Job'), sel);
  const oLab = el('label', 'field'), inp = document.createElement('input');
  inp.maxLength = 60; inp.autocomplete = 'off'; inp.placeholder = 'e.g. Warehouse Lead';
  oLab.append(el('span', null, 'Their Job'), inp);
  wrap.append(lab, oLab);
  const known = JOBS.find((j) => j.toLowerCase() === (value || '').toLowerCase());
  sel.value = !value ? '' : known || '*';
  inp.value = value && !known ? value : '';
  const show = () => { oLab.hidden = sel.value !== '*'; };
  sel.addEventListener('change', () => { show(); if (sel.value === '*') inp.focus(); });
  show();
  return { wrap, get: () => (sel.value === '*' ? inp.value.trim() : sel.value) };
}
let mainJob = null;   // the main contact's job field
let formPeople = [];  // one entry per extra contact block: { id, box, get }
function setMain(p) {
  const f = $('f-acc').elements;
  f.contact.value = p.name; f.phone.value = p.phone; f.email.value = p.email;
  mainJob = jobField(p.role);
  $('f-acc-job').replaceChildren(mainJob.wrap);
}
const getMain = () => { const f = $('f-acc').elements; return { name: f.contact.value, role: mainJob.get(), phone: f.phone.value, email: f.email.value }; };
function personBlock(p) {
  const box = el('fieldset', 'person-f'), n = ++jobN;
  const mk = (label, type, max, val) => {
    const l = el('label', 'field'), i = document.createElement('input');
    i.type = type; i.maxLength = max; i.autocomplete = 'off'; i.value = val || ''; i.id = 'pf-' + n + '-' + label.toLowerCase();
    l.append(el('span', null, label), i);
    return [l, i];
  };
  const [nl, ni] = mk('Name', 'text', 120, p.name), [pl, pi] = mk('Phone', 'tel', 40, p.phone), [el2, ei] = mk('Email', 'email', 120, p.email);
  const job = jobField(p.role), two = el('div', 'two'), tools = el('div', 'person-t');
  two.append(pl, el2);
  const me = { id: p.id || uid(), box, first: ni, get: () => ({ id: me.id, name: ni.value, role: job.get(), phone: pi.value, email: ei.value }) };
  const up = el('button', 'link', 'Make Main Contact'), rm = el('button', 'link danger-link', 'Remove');
  up.type = rm.type = 'button';
  up.addEventListener('click', () => {
    const now = me.get(), was = getMain();
    setMain(now);
    if (was.name.trim() || was.phone.trim() || was.email.trim()) {
      const nb = personBlock(was);
      box.replaceWith(nb.box);
      formPeople[formPeople.indexOf(me)] = nb;
    } else drop();
    peopleUi();
    $('f-acc').elements.contact.focus();
    toast((now.name.trim() || 'That contact') + ' is the main contact once you save.');
  });
  const drop = () => { formPeople = formPeople.filter((x) => x !== me); box.remove(); };
  rm.addEventListener('click', async () => {
    const v = me.get();
    if ((v.name.trim() || v.phone.trim() || v.email.trim()) && !(await ask('Remove ' + (v.name.trim() || 'this contact') + '? It\'s final once you save the account.', { ok: 'Remove', danger: true }))) return;
    drop();
    peopleUi();
    $('f-acc-more').focus();
  });
  tools.append(up, rm);
  box.append(el('legend', null, 'Other Contact'), nl, job.wrap, two, tools);
  return me;
}
function peopleUi() { $('f-acc-more').hidden = formPeople.length >= MAX_PEOPLE; }
function addPerson(p) {
  const b = personBlock(p);
  formPeople.push(b);
  $('f-acc-ppl').append(b.box);
  peopleUi();
  return b;
}
$('f-acc-more').addEventListener('click', () => addPerson({}).first.focus());

function openForm(id, newPerson) {
  const f = $('f-acc');
  const a = id ? db.accounts.find((x) => x.id === id) : null;
  editId = a ? a.id : null;
  const k = a ? a.kind : kind === 'Prospect' ? 'Prospect' : 'Account';
  $('f-acc-h').textContent = (a ? 'Edit ' : 'Add ') + (k === 'Account' ? 'Account' : 'Prospect');
  for (const n of FORM_FIELDS) f.elements[n].value = a && a[n] != null ? a[n] : '';
  if (!a) f.elements.nextType.value = 'call';
  f.elements.kind.value = k;
  rateWas = { rate: numOrNull(f.elements.rate.value), from: f.elements.rateFrom.value, auto: null };
  $('f-acc-err').textContent = '';
  setMain(a ? { name: a.contact, role: a.role, phone: a.phone, email: a.email } : { name: '', role: '', phone: '', email: '' });
  formPeople = [];
  $('f-acc-ppl').replaceChildren();
  for (const p of a ? a.people : []) addPerson(p);
  peopleUi();
  $('dlg-acc').showModal();
  if (!a) f.elements.name.focus();
  else if (newPerson) {
    // No main contact yet? Then that's the one to fill in.
    const b = a.contact || a.phone || a.email ? addPerson({}) : null;
    (b ? b.first : f.elements.contact).focus();
    (b ? b.box : f.elements.contact).scrollIntoView({ block: 'center' });
  }
}
$('f-acc').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const old = editId ? db.accounts.find((x) => x.id === editId) : null;
  const v = { id: editId || uid(), log: old ? old.log : [], sales: old ? old.sales : [] };
  for (const n of FORM_FIELDS) v[n] = f.elements[n].value;
  v.role = mainJob.get();
  const ppl = formPeople.map((p) => p.get());
  const lost = ppl.findIndex((p) => p.role && !p.name.trim() && !p.phone.trim() && !p.email.trim());
  if (lost >= 0) { $('f-acc-err').textContent = 'Add a name, phone or email for the other contact, or remove it.'; formPeople[lost].first.focus(); return; }
  v.people = ppl;
  v.added = old ? old.added : todayStr();
  v.base = old && old.last === v.last ? old.base : ''; // a newly typed date is worked out in clean()
  const rec = clean({ accounts: [v] }).accounts[0];
  if (!rec) { $('f-acc-err').textContent = 'Add the company name.'; f.elements.name.focus(); return; }
  if (!rec.next) rec.nextNote = '';
  if (rec.rate != null && rec.rateFrom && rec.rateUntil && rec.rateUntil < rec.rateFrom) { $('f-acc-err').textContent = 'Special Rate Until can\'t be before Special Rate From.'; f.elements.rateUntil.focus(); return; }
  keepOldRate(old, rec, rec.rateFrom || (rec.rate == null ? thisMonth() : ''));
  if (rec.rate == null) rec.rateFrom = rec.rateUntil = '';
  const dupe = db.accounts.find((x) => x.id !== rec.id && x.name.toLowerCase() === rec.name.toLowerCase());
  if (dupe && !(await ask('You already have "' + dupe.name + '". Save another one with the same name?', { ok: 'Save Anyway' }))) return;
  const i = db.accounts.findIndex((x) => x.id === rec.id);
  if (i >= 0) db.accounts[i] = rec; else db.accounts.push(rec);
  save();
  $('dlg-acc').close();
  if (kind !== 'Follow' && rec.kind !== kind) setKind(rec.kind);
  else renderAccounts();
  render();
  toast(i >= 0 ? rec.name + ' saved.' : rec.name + ' added to ' + (rec.kind === 'Account' ? 'Accounts.' : 'Prospects.'));
});

// Short note at the bottom of the screen that goes away by itself (v31).
let toastT = null;
function toast(text, ms) {
  const t = $('toast');
  t.textContent = text;
  t.hidden = false;
  t.classList.remove('show');
  void t.offsetWidth; // restart the fade-in
  t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => { t.classList.remove('show'); setTimeout(() => { t.hidden = true; }, 250); }, ms || 3500);
}

/* ---------- Commission ---------- */
const sortedMonths = () => [...db.months].sort((a, b) => (a.month < b.month ? -1 : 1));
// Months with sales logged on the Sales tab but nothing typed in Commission (v31). Commission shows these
// straight from the logged sales, marked "From logged sales", until the final numbers are entered.
let liveCache = { db: null, rev: -1, now: '', list: [], sums: new Map() };
const noTotals = (m) => m.sales == null && m.gp == null;
function liveData() {
  if (liveCache.db === db && liveCache.rev === saveRev && liveCache.now === thisMonth()) return liveCache;
  const sums = new Map();
  if (db.settings.trackSales) {
    for (const o of db.orders) {
      const ym = o.d.slice(0, 7);
      const x = sums.get(ym) || { sales: 0, gp: null, gpSales: 0, noGp: 0, n: 0 };
      x.sales += o.sale || 0; x.n++;
      if (o.gp != null) { x.gp = (x.gp || 0) + o.gp; x.gpSales += o.sale || 0; } else x.noGp++;
      sums.set(ym, x);
    }
  }
  addBonusMonths(sums);
  const typed = new Set(db.months.map((m) => m.month));
  const list = [];
  for (const [ym, x] of sums) if (!typed.has(ym)) list.push({ month: ym, bonus: null, paid: null, notes: '', live: true, ...x });
  liveCache = { db, rev: saveRev, now: thisMonth(), list, sums };
  return liveCache;
}
// A quarter or year quota pays out in the period's last month. If that month is over and had no sales, but the
// quota was already beaten, add it as a zero month so the bonus isn't lost (v32).
function addBonusMonths(sums) {
  const pays = (st) => st.quotaPer !== 'month' && quotaFor(st) && (st.bonusFlat || st.accelRate);
  if (![db.settings, ...db.settings.planPast].some(pays)) return;
  const base = new Map(sums);
  for (const m of db.months) if (!noTotals(m)) base.set(m.month, m);
  // Every month that could close a period with sales in it.
  const ends = new Set();
  for (const ym of base.keys()) for (let i = 1; i < 12; i++) ends.add(addMonths(ym, i));
  for (const end of ends) {
    const st = planAt(end);
    if (base.has(end) || end >= thisMonth() || !pays(st) || !quotaPeriod(end).last) continue;
    let total = 0;
    for (const [ym, x] of base) if (quotaPeriod(ym, st.quotaPer).key === quotaPeriod(end).key) total += basisVal(x, st) || 0;
    if (total >= quotaFor(st)) sums.set(end, { sales: 0, gp: 0, gpSales: 0, noGp: 0, n: 0 });
  }
}
const liveMonths = () => liveData().list;
// A typed month with no sales or GP (just what you were paid, or a spiff) keeps using the logged sales (v32).
function withLogged(m) {
  const x = noTotals(m) ? liveData().sums.get(m.month) : null;
  return x ? { ...m, ...x, logged: true } : m;
}
const typedMonth = (ym) => { const m = db.months.find((x) => x.month === ym); return m ? withLogged(m) : null; };
const monthRow = (ym) => typedMonth(ym) || liveMonths().find((m) => m.month === ym) || null;
const allMonths = () => db.months.map(withLogged).concat(liveMonths()).sort((a, b) => (a.month < b.month ? -1 : 1));

// Where a month's figures come from, in words: the Commission page, the printed report and the spreadsheet all use this.
const loggedNote = (m) => (m.live ? (m.n ? (m.month === thisMonth() ? 'So far, f' : 'F') + 'rom ' + plural(m.n, 'logged sale') : 'No sales. Added for your target bonus') : m.logged && m.n ? 'Sales and GP from ' + plural(m.n, 'logged sale') : '');
const missingGp = (n, ym) => plural(n, 'sale') + (n === 1 ? ' is' : ' are') + ' missing GP, so ' + (n === 1 ? 'it\'s' : 'they\'re') + ' left out of your GP %' + (planAt(ym).basis === 'gp' ? ' and commission' : '');
// A finished month that counts as $0 earned against a recoverable draw: month -> its drawRun entry.
const drawZeros = () => new Map(drawRun().filter((x) => x.zero).map((x) => [x.month, x]));
const drawNote = (x) => 'No sales, so ' + money(x.r.added) + ' of draw goes on what you owe';

function setKpi(id, text, sub, cls) {
  const b = $(id);
  b.textContent = text;
  b.classList.remove('up', 'down', 'warn');
  if (cls) b.classList.add(cls);
  $(id + '-s').textContent = sub || '';
}

function bar(label, value, goal, word = basisWord()) {
  const w = el('div', 'goal');
  const p = goal ? value / goal : 0;
  const head = el('div', 'goal-h');
  // Round down while short, so $200 short never reads 100% (v31).
  head.append(el('span', null, label), el('b', p >= 1 ? 'up' : null, (p < 1 ? Math.floor(p * 100) : Math.round(p * 100)) + '%'));
  const track = el('div', 'track');
  const fill = el('div', 'fill' + (p >= 1 ? ' done' : ''));
  fill.style.width = Math.min(100, Math.max(0, p * 100)) + '%';
  track.append(fill);
  const foot = el('div', 'goal-f', money(value) + ' of ' + money(goal) + ' ' + word + (p < 1 ? ' · ' + money(goal - value) + ' to go' : ' · Target hit'));
  w.append(head, track, foot);
  return w;
}

function renderCommission() {
  $('plan-line').textContent = describePlan();
  const owed = drawOwed();
  const zeros = drawZeros();
  $('draw-line').hidden = !db.settings.draw && owed <= 0.005;
  $('draw-line').replaceChildren();
  if (!db.settings.draw && owed > 0.005) $('draw-line').append(document.createTextNode('Draw you still owe from an earlier plan: '), el('b', null, money(owed, true)), document.createTextNode('. Your plan has no draw now, so Book Of Mine doesn\'t take it off your commission.'));
  if (db.settings.draw) {
    if (db.settings.drawType === 'non') $('draw-line').textContent = 'Draw: ' + money(db.settings.draw) + ' a month guaranteed. Short months are topped up and never paid back.' + (owed > 0.005 ? ' You still owe ' + money(owed, true) + ' from an earlier draw.' : '');
    else if (owed > 0.005) { $('draw-line').append(document.createTextNode('Draw you still owe: ')); $('draw-line').append(el('b', null, money(owed, true))); $('draw-line').append(document.createTextNode('. It comes off commission above your ' + money(db.settings.draw) + ' draw.' + (zeros.size ? ' ' + plural(zeros.size, 'finished month') + ' with no sales ' + (zeros.size === 1 ? 'counts' : 'count') + ' as $0 earned, so the full draw was added.' : ''))); }
    else $('draw-line').textContent = 'Draw: nothing owed.' + (drawOpen() ? '' : ' You\'re ahead of your ' + money(db.settings.draw) + ' draw.');
    if (db.settings.drawType !== 'non' && drawOpen()) $('draw-line').append(document.createTextNode(' ' + MONTHS[Number(thisMonth().slice(5)) - 1] + ' isn\'t over yet, so it isn\'t counted.'));
  }
  const ms = allMonths();
  const rows = ms.map((m) => ({ m, e: expected(m), a: actual(m) }));
  const withA = rows.filter((r) => r.a != null);

  // KPIs
  const latest = withA[withA.length - 1];
  const prev = withA[withA.length - 2];
  if (latest) setKpi('k-latest', money(latest.a), monthLabel(latest.m.month) + (latest.m.paid != null ? ' · Paid' : latest.m.live ? (latest.m.month === thisMonth() ? ' so far' : '') + ' · From logged sales' : ' · Expected, not paid yet') + (basePay(planAt(latest.m.month)) ? ' · ' + money(latest.a + basePay(planAt(latest.m.month))) + ' with base' : ''));
  else setKpi('k-latest', '—', 'No months yet');
  $('k-how').hidden = !latest || !payLines(latest.m);
  $('k-how').dataset.ym = latest ? latest.m.month : '';
  if (latest && prev && latest.m.live && latest.m.month === thisMonth()) setKpi('k-change', '—', MONTHS[Number(latest.m.month.slice(5)) - 1] + ' isn\'t over yet');
  else if (latest && prev) {
    const diff = latest.a - prev.a;
    const p = prev.a ? (diff / Math.abs(prev.a)) * 100 : null;
    setKpi('k-change', signed(diff), (p == null ? '' : (diff >= 0 ? 'Up ' : 'Down ') + pct(Math.abs(p), 0) + ' ') + 'from ' + monthLabel(prev.m.month), upDown(diff));
  } else setKpi('k-change', '—', 'Needs two months');
  if (latest) {
    const fy = fiscal(latest.m.month).startYear;
    const inYr = withA.filter((r) => fiscal(r.m.month).startYear === fy);
    const ytd = inYr.reduce((s, r) => s + r.a, 0);
    const ytdBase = inYr.reduce((s, r) => s + basePay(planAt(r.m.month)), 0);
    setKpi('k-ytd', money(ytd), inYr.length + (inYr.length === 1 ? ' month' : ' months') + ' in ' + yearLabel(fy) + (ytdBase ? ' · ' + money(ytd + ytdBase) + ' with base' : ''));
    const paidRows = inYr.filter((r) => r.m.paid != null && r.e != null);
    if (paidRows.length) {
      const gap = paidRows.reduce((s, r) => s + (r.m.paid - r.e), 0);
      const short = paidRows.filter((r) => r.m.paid - r.e < -0.5).length;
      setKpi('k-gap', Math.abs(gap) < 0.5 ? 'Even' : signed(gap), Math.abs(gap) < 0.5 ? 'Paid matches your plan' : gap < 0 ? 'Short this year · ' + short + (short === 1 ? ' month' : ' months') + ' to check' : 'Over your plan this year', gap < -0.5 ? 'down' : gap > 0.5 ? 'up' : null);
    } else setKpi('k-gap', '—', 'Add what you were paid to check it');
  } else { setKpi('k-ytd', '—', ''); setKpi('k-gap', '—', ''); }

  renderTarget(rows);
  drawChart(rows.slice(-12));
  renderQuarters(rows);

  // Months table
  const tb = $('mon-rows');
  tb.replaceChildren();
  // Finished months with nothing entered, under a recoverable draw: shown so what you owe adds up. Left out of totals, targets and charts.
  const gaps = [...zeros.values()].filter((x) => x.gap);
  const addGaps = (after) => {
    while (gaps.length && gaps[gaps.length - 1].month > after) {
      const x = gaps.pop();
      const tr = el('tr');
      const td0 = el('td', null, monthLabel(x.month));
      td0.append(el('span', 'note full', drawNote(x) + '. Tap to enter sales'));
      tr.append(td0, el('td', 'num'), el('td', 'num'), el('td', 'num'), el('td', 'num', money(x.r.pay, true)), el('td', 'num muted', 'Not yet'), el('td', 'num'), el('td', 'num'));
      tr.tabIndex = 0;
      const openIt = () => { openMonth(null); $('f-mon').elements.month.value = x.month; monPreview(); };
      tr.addEventListener('click', openIt);
      tr.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') openIt(); });
      tb.append(tr);
    }
  };
  for (let i = rows.length - 1; i >= 0; i--) {
    const { m, a } = rows[i];
    addGaps(m.month);
    const zero = zeros.get(m.month);
    const e = zero ? zero.r.pay : rows[i].e;
    let before = null;
    for (let j = i - 1; j >= 0; j--) if (rows[j].a != null) { before = rows[j].a; break; }
    const tr = el('tr');
    const td0 = el('td', null, monthLabel(m.month));
    if (loggedNote(m)) td0.append(el('span', 'note', loggedNote(m) + (m.live && m.n ? '. Tap to enter final numbers' : '')));
    if (zero) td0.append(el('span', 'note full', drawNote(zero)));
    if (m.noGp) td0.append(el('span', 'note', missingGp(m.noGp, m.month)));
    if (m.notes) td0.append(el('span', 'note', m.notes));
    const bd = breakdown(m);
    const extra = bd ? bd.flat + bd.accel + bd.spiff : 0;
    if (extra) td0.append(el('span', 'note', 'Includes ' + money(extra, true) + ' bonus'));
    tr.append(td0);
    tr.append(el('td', 'num', m.sales == null ? '' : money(m.sales)));
    tr.append(el('td', 'num', m.gp == null ? '' : money(m.gp)));
    tr.append(el('td', 'num', pct(gpPct(m))));
    const tdE = el('td', 'num');
    if (e != null) {
      const how = el('button', 'link how', money(e, true));
      how.type = 'button';
      how.setAttribute('aria-label', money(e, true) + ', how it\'s worked out');
      how.addEventListener('click', (ev) => { ev.stopPropagation(); openPay(m); });
      how.addEventListener('keydown', (ev) => ev.stopPropagation());
      tdE.append(how);
    }
    tr.append(tdE);
    tr.append(el('td', 'num', m.paid == null ? 'Not yet' : money(m.paid, true), ));
    if (m.paid == null) tr.lastChild.classList.add('muted');
    const gap = m.paid != null && e != null ? m.paid - e : null;
    tr.append(el('td', 'num ' + (gap == null || Math.abs(gap) < 0.5 ? '' : upDown(gap)), gap == null ? '' : Math.abs(gap) < 0.5 ? 'Even' : signed(gap, true)));
    tr.append(el('td', 'num ' + (a != null && before != null ? upDown(a - before) : ''), a != null && before != null ? signed(a - before) : ''));
    tr.tabIndex = 0;
    const openIt = () => { if (m.live) { openMonth(null); $('f-mon').elements.month.value = m.month; monPreview(); } else openMonth(m.month); };
    tr.addEventListener('click', openIt);
    tr.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') openIt(); });
    tb.append(tr);
  }
  $('mon-empty').hidden = rows.length > 0;

  renderByAccount();
  capRows('q-rows', 4, 'Quarters');
  capRows('mon-rows', 6, 'Months');
  capRows('as-rows', 10, 'Accounts');
}
// Long tables show the first few rows with a Show All button (v24).
const tblOpen = {};
function capRows(id, n, word) {
  const tb = $(id);
  const wrap = tb.closest('.tbl-wrap');
  let btn = wrap.nextElementSibling;
  if (!btn || !btn.classList.contains('tbl-more')) {
    btn = el('button', 'link tbl-more');
    btn.type = 'button';
    btn.addEventListener('click', () => { tblOpen[id] = !tblOpen[id]; capRows(id, n, word); });
    wrap.after(btn);
  }
  const rows = [...tb.children];
  const over = rows.length > n;
  rows.forEach((r, i) => { r.hidden = over && !tblOpen[id] && i >= n; });
  btn.hidden = !over;
  btn.textContent = tblOpen[id] ? 'Show Fewer' : 'Show All ' + rows.length + ' ' + word;
}

function renderTarget(rows) {
  const box = $('target-box');
  box.replaceChildren();
  const withQ = rows.filter((r) => basisVal(r.m) != null);
  const lastM = withQ.length ? withQ[withQ.length - 1].m : null;
  const qst = planAt(lastM && lastM.month);
  const qg = qst.quotaPer !== 'month' ? quotaFor(qst) : null;
  if (qg && lastM) {
    const pt = periodTotal(lastM);
    box.append(bar(pt.P.label + ' Quota So Far (' + pt.n + ' of ' + pt.P.n + ' Months)', pt.total, qg, basisWord(qst)));
  }
  const goal = db.settings.target;
  if (!goal) {
    const p = el('p', 'hint', 'No target set. ');
    const b = el('button', 'link', 'Set A Monthly Target');
    b.type = 'button';
    b.addEventListener('click', () => { show('settings'); openGrp('target'); $('set-target').focus(); });
    p.append(b);
    box.append(p);
    return;
  }
  const withB = rows.filter((r) => basisVal(r.m) != null);
  if (!withB.length) { box.append(el('p', 'hint', 'Add a month to see how you track against ' + money(goal) + ' ' + basisWord() + ' a month.')); return; }
  const last = withB[withB.length - 1];
  const goalOf = (r) => targetOf(planAt(r.m.month)) || 0;
  const lastW = basisWord(planAt(last.m.month));
  if (goalOf(last)) box.append(bar(monthLabel(last.m.month), basisVal(last.m), goalOf(last), lastW));
  const f = fiscal(last.m.month);
  const inQ = withB.filter((r) => fiscal(r.m.month).key === f.key);
  if (goalOf(last)) box.append(bar(quarterLabel(f) + ' So Far (' + inQ.length + (inQ.length === 1 ? ' Month)' : ' Months)'), inQ.reduce((s, r) => s + basisVal(r.m), 0), inQ.reduce((s, r) => s + goalOf(r), 0), lastW));
  // Count finished months only: the month you're in isn't a miss yet (v31).
  const done = withB.filter((r) => r.m.month < thisMonth() && goalOf(r)).slice(-12);
  const hit = done.filter((r) => basisVal(r.m) >= goalOf(r)).length;
  if (done.length === 1) box.append(el('p', 'hint', (hit ? 'Hit target in ' : 'Missed target in ') + MONTHS[Number(done[0].m.month.slice(5)) - 1] + '.'));
  else if (done.length) box.append(el('p', 'hint', 'Hit target in ' + hit + ' of the last ' + done.length + ' months.'));
}

function renderQuarters(rows) {
  const groups = new Map();
  for (const r of rows) {
    const f = fiscal(r.m.month);
    if (!groups.has(f.key)) groups.set(f.key, { f, sales: 0, gpSales: 0, gp: 0, hasS: false, hasG: false, c: 0, hasC: false, n: 0, base: null, goal: 0 });
    const g = groups.get(f.key);
    g.n++;
    g.goal += targetOf(planAt(r.m.month)) || 0;
    if (basisVal(r.m) != null) g.base = (g.base || 0) + basisVal(r.m);
    if (r.m.sales != null) { g.sales += r.m.sales; g.hasS = true; }
    if (r.m.gp != null) { g.gp += r.m.gp; g.hasG = true; g.gpSales += r.m.gpSales != null ? r.m.gpSales : r.m.sales || 0; }
    if (r.a != null) { g.c += r.a; g.hasC = true; }
  }
  const tb = $('q-rows');
  tb.replaceChildren();
  const list = [...groups.values()].sort((a, b) => (a.f.key < b.f.key ? 1 : -1));
  list.forEach((g, i) => {
    const tr = el('tr', 'static');
    const td0 = el('td', null, quarterLabel(g.f));
    if (g.n < 3) td0.append(el('span', 'note', g.n + (g.n === 1 ? ' month in' : ' months in')));
    tr.append(td0);
    tr.append(el('td', 'num', g.hasS ? money(g.sales) : ''));
    tr.append(el('td', 'num', g.hasG ? money(g.gp) : ''));
    tr.append(el('td', 'num', g.hasS && g.hasG && g.gpSales ? pct((g.gp / g.gpSales) * 100) : '—'));
    const older = list[i + 1];
    const td = el('td', 'num', g.hasC ? money(g.c) : '');
    if (g.hasC && older && older.hasC && g.n === 3) { const d = g.c - older.c; td.append(el('span', 'note ' + upDown(d), signed(d) + ' vs ' + quarterLabel(older.f))); }
    tr.append(td);
    const { goal, base } = g;
    tr.append(el('td', 'num ' + (goal && base != null ? (base >= goal ? 'up' : 'down') : ''), goal && base != null ? pct((base / goal) * 100, 0) : '—'));
    tb.append(tr);
  });
  $('q-empty').hidden = list.length > 0;
  drawQuarterChart(list.slice(0, 8).reverse());
}

// Bar chart of commission per quarter (oldest to newest).
function drawQuarterChart(list) {
  const box = $('q-chart');
  box.replaceChildren();
  const items = list.filter((g) => g.hasC);
  if (!items.length) { box.append(el('p', 'hint', 'Your chart shows up once you add a month.')); return; }
  const NS = 'http://www.w3.org/2000/svg';
  const W = 600, H = 240, top = 28, bottom = 36, gap = 16;
  const max = Math.max(1, ...items.map((g) => g.c));
  const n = Math.max(items.length, 4);
  const bw = (W - gap * (n - 1)) / n;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  const mk = (tag, attrs, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    svg.append(e);
    return e;
  };
  mk('line', { x1: 0, x2: W, y1: H - bottom, y2: H - bottom, class: 'axis' });
  items.forEach((g, i) => {
    const x = i * (bw + gap);
    const v = Math.max(0, g.c);
    const y = H - bottom - ((H - top - bottom) * v) / max;
    const bar = mk('rect', { x, y, width: bw, height: Math.max(H - bottom - y, v ? 2 : 0), rx: 4, class: 'bar' + (g.n < 3 ? ' unpaid' : '') + (i === items.length - 1 ? ' last' : '') });
    const t = document.createElementNS(NS, 'title');
    t.textContent = quarterLabel(g.f) + ': ' + money(g.c, true) + (g.n < 3 ? ' (' + g.n + ' of 3 months entered)' : '');
    bar.append(t);
    mk('text', { x: x + bw / 2, y: y - 6, 'text-anchor': 'middle', class: 'val' }, short$(g.c));
    mk('text', { x: x + bw / 2, y: H - 10, 'text-anchor': 'middle' }, 'Q' + g.f.q + ' ' + String(g.f.startYear).slice(-2));
  });
  box.append(svg);
  if (items.some((g) => g.n < 3)) {
    const legend = el('p', 'legend');
    legend.append(el('span', 'lg paid', 'All 3 months entered'), el('span', 'lg unpaid', 'Only part of the quarter entered'));
    box.append(legend);
  }
}

// Pie (donut) chart: each account's share of 12-month GP. Top 5, the rest grouped as Other.
// Pie slices: shades of the main colour, grey for Other.
function mixHex(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
let SLICE = [];
function drawDonut(rows, total) {
  const box = $('a-chart');
  box.replaceChildren();
  if (!total) { box.append(el('p', 'hint', 'Your pie chart shows up once accounts have GP in the last 12 months.')); return; }
  const pos = rows.filter((r) => r.y > 0);
  const top = pos.slice(0, 5).map((r) => ({ name: r.a.name, v: r.y }));
  const rest = pos.slice(5).reduce((s, r) => s + r.y, 0);
  if (rest > 0) top.push({ name: 'Other (' + (pos.length - 5) + ')', v: rest, other: true });
  const sum = top.reduce((s, x) => s + x.v, 0);
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 200 200');
  svg.setAttribute('class', 'donut');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Share of GP by account');
  const cx = 100, cy = 100, R = 90, r = 56;
  const pt = (rad, ang) => [cx + rad * Math.sin(ang), cy - rad * Math.cos(ang)];
  let ang = 0;
  top.forEach((x, i) => {
    const color = x.other ? SLICE[5] : SLICE[i];
    const frac = x.v / sum;
    let e;
    if (frac >= 0.9999) {
      e = document.createElementNS(NS, 'circle');
      e.setAttribute('cx', cx); e.setAttribute('cy', cy); e.setAttribute('r', (R + r) / 2);
      e.setAttribute('fill', 'none'); e.setAttribute('stroke', color); e.setAttribute('stroke-width', R - r);
    } else {
      const a0 = ang, a1 = ang + frac * 2 * Math.PI;
      const big = a1 - a0 > Math.PI ? 1 : 0;
      const [x0, y0] = pt(R, a0), [x1, y1] = pt(R, a1), [x2, y2] = pt(r, a1), [x3, y3] = pt(r, a0);
      e = document.createElementNS(NS, 'path');
      e.setAttribute('d', 'M' + x0 + ' ' + y0 + ' A' + R + ' ' + R + ' 0 ' + big + ' 1 ' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + x3 + ' ' + y3 + ' Z');
      e.setAttribute('fill', color);
      e.setAttribute('stroke', '#161B22');
      e.setAttribute('stroke-width', '1.5');
    }
    const t = document.createElementNS(NS, 'title');
    t.textContent = x.name + ': ' + money(x.v) + ' (' + pct(frac * 100, 0) + ')';
    e.append(t);
    svg.append(e);
    ang += frac * 2 * Math.PI;
  });
  const t1 = document.createElementNS(NS, 'text');
  t1.setAttribute('x', cx); t1.setAttribute('y', cy - 2); t1.setAttribute('text-anchor', 'middle'); t1.setAttribute('class', 'd-big');
  t1.textContent = short$(sum);
  const t2 = document.createElementNS(NS, 'text');
  t2.setAttribute('x', cx); t2.setAttribute('y', cy + 18); t2.setAttribute('text-anchor', 'middle'); t2.setAttribute('class', 'd-small');
  t2.textContent = '12-mo GP';
  svg.append(t1, t2);
  const ul = el('ul', 'd-legend');
  top.forEach((x, i) => {
    const li = el('li');
    const sw = el('span', 'sw');
    sw.style.background = x.other ? SLICE[5] : SLICE[i];
    li.append(sw, el('span', 'd-name', x.name), el('span', 'd-pct', pct((x.v / sum) * 100, 0)), el('span', 'd-amt', money(x.v)));
    ul.append(li);
  });
  box.append(svg, ul);
}

// Chart buttons: charts start open (v30) and remember how you left them.
const UIKEY = 'repbook.ui';
let ui = { charts: {} };
try { const u = JSON.parse(localStorage.getItem(UIKEY) || '{}'); if (u && typeof u.charts === 'object' && u.charts) ui.charts = u.charts; } catch (e) { /* keep defaults */ }
function applyCharts() {
  document.querySelectorAll('.chart-tg').forEach((b) => {
    const k = b.dataset.chart;
    const on = ui.charts[k] !== false;
    $('cb-' + k).hidden = !on;
    b.setAttribute('aria-expanded', on ? 'true' : 'false');
    b.classList.toggle('on', on);
    const label = (on ? 'Hide ' : 'Show ') + b.title.replace(/^(Show|Hide) /, '');
    b.title = label;
    b.querySelector('.vh').textContent = label;
  });
}
document.querySelectorAll('.chart-tg').forEach((b) => b.addEventListener('click', () => {
  const k = b.dataset.chart;
  ui.charts[k] = ui.charts[k] === false;
  try { localStorage.setItem(UIKEY, JSON.stringify(ui)); } catch (e) { /* fine, just won't be remembered */ }
  applyCharts();
}));
applyCharts();

function drawChart(rows) {
  const box = $('chart');
  box.replaceChildren();
  if (!rows.length) { box.append(el('p', 'hint', 'Your chart shows up once you add a month.')); return; }
  const NS = 'http://www.w3.org/2000/svg';
  const W = 600, H = 240, top = 28, bottom = 36, gap = 8;
  const max = Math.max(1, ...rows.map((r) => Math.max(r.a || 0, r.e || 0)));
  const n = Math.max(rows.length, 6);
  const bw = (W - gap * (n - 1)) / n;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  const mk = (tag, attrs, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    svg.append(e);
    return e;
  };
  const yOf = (v) => H - bottom - ((H - top - bottom) * Math.max(0, v)) / max;
  mk('line', { x1: 0, x2: W, y1: H - bottom, y2: H - bottom, class: 'axis' });
  rows.forEach((r, i) => {
    const v = Math.max(0, r.a || 0);
    const x = i * (bw + gap);
    const y = yOf(v);
    const bar = mk('rect', { x, y, width: bw, height: Math.max(H - bottom - y, v ? 2 : 0), rx: 4, class: 'bar' + (r.m.paid == null ? ' unpaid' : '') + (i === rows.length - 1 ? ' last' : '') });
    const t = document.createElementNS(NS, 'title');
    t.textContent = monthLabel(r.m.month) + ': ' + (r.a == null ? 'nothing yet' : money(r.a, true) + (r.m.paid == null ? ' expected' : ' paid'));
    bar.append(t);
    // Tick where the plan says it should be, when paid differs.
    if (r.m.paid != null && r.e != null && Math.abs(r.m.paid - r.e) >= 0.5) mk('line', { x1: x - 2, x2: x + bw + 2, y1: yOf(r.e), y2: yOf(r.e), class: 'exp' });
    if (r.a != null) mk('text', { x: x + bw / 2, y: y - 6, 'text-anchor': 'middle', class: 'val' }, short$(r.a));
    mk('text', { x: x + bw / 2, y: H - 10, 'text-anchor': 'middle' }, monthLabel(r.m.month, true));
  });
  box.append(svg);
  const legend = el('p', 'legend');
  legend.append(el('span', 'lg paid', 'Paid'), el('span', 'lg unpaid', 'Expected, not paid yet'), el('span', 'lg exp', 'Plan amount'));
  box.append(legend);
}

function renderByAccount() {
  const end = latestMonth();
  const accs = db.accounts.filter((a) => acctMonths(a).length);
  const cover = $('as-cover');
  const tb = $('as-rows');
  tb.replaceChildren();
  $('as-empty').hidden = accs.length > 0;
  cover.textContent = '';
  if (!accs.length) { $('a-chart').replaceChildren(el('p', 'hint', 'Your pie chart shows up once you have sales by account.')); return; }
  const m = db.months.find((x) => x.month === end);
  const entered = db.accounts.reduce((s, a) => s + gpIn(a, end, end), 0);
  cover.textContent = m && m.gp
    ? monthLabel(end) + ': ' + money(entered) + ' of your ' + money(m.gp) + ' GP is entered by account (' + pct((entered / m.gp) * 100, 0) + ').'
    : monthLabel(end) + ': ' + money(entered) + ' GP entered by account.';
  const rows = accs.map((a) => {
    const l3 = gpIn(a, addMonths(end, -2), end);
    const p3 = gpIn(a, addMonths(end, -5), addMonths(end, -3));
    return { a, y: gp12(a, end), l3, p3 };
  }).sort((x, y) => y.y - x.y);
  const total = rows.reduce((s, r) => s + r.y, 0);
  drawDonut(rows, total);
  for (const r of rows) {
    const tr = el('tr');
    const td0 = el('td', null, r.a.name);
    if (total) td0.append(el('span', 'note', pct((r.y / total) * 100, 0) + ' of your account GP'));
    tr.append(td0);
    tr.append(el('td', 'num', money(r.y)), el('td', 'num', money(r.l3)), el('td', 'num', money(r.p3)));
    let label = '—', cls = '';
    if (r.p3 > 0) {
      const ch = ((r.l3 - r.p3) / r.p3) * 100;
      label = (ch >= 0 ? '+' : '−') + pct(Math.abs(ch), 0);
      cls = ch <= -15 ? 'down' : ch >= 10 ? 'up' : '';
      if (ch <= -15) label += ' Dropping';
    } else if (r.l3 > 0) { label = 'New'; cls = 'up'; }
    tr.append(el('td', 'num ' + cls, label));
    tr.tabIndex = 0;
    tr.addEventListener('click', () => openView(r.a.id));
    tr.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') openView(r.a.id); });
    tb.append(tr);
  }
}

/* Month form */
let editMonth = null;
/* ---------- Quick target edit from Today (v16) ---------- */
function openTarget() {
  const f = $('f-tgt');
  f.elements.target.value = db.settings.target != null ? db.settings.target : '';
  $('f-tgt-l').textContent = 'Monthly Target (' + basisWord() + ')';
  $('f-tgt-err').textContent = '';
  $('dlg-tgt').showModal();
  f.elements.target.focus();
}
$('f-tgt').addEventListener('submit', async (e) => {
  e.preventDefault();
  const raw = e.target.elements.target.value.trim();
  const v = numOrNull(raw);
  if (raw !== '' && (v == null || v < 0 || v > 1e9)) { $('f-tgt-err').textContent = 'Target doesn\'t look right: ' + raw; return; }
  $('dlg-tgt').close();
  if (await changePlan({ target: raw === '' ? null : v })) render();
});
$('f-tgt-clear').addEventListener('click', () => { $('f-tgt').elements.target.value = ''; });

function openMonth(ym) {
  const f = $('f-mon');
  const m = ym ? db.months.find((x) => x.month === ym) : null;
  editMonth = m ? m.month : null;
  $('f-mon-h').textContent = m ? 'Edit ' + monthLabel(m.month) : 'Add Month';
  const sorted = sortedMonths();
  f.elements.month.value = m ? m.month : (sorted.length ? addMonths(sorted[sorted.length - 1].month, 1) : thisMonth());
  f.elements.sales.value = m && m.sales != null ? m.sales : '';
  f.elements.gp.value = m && m.gp != null ? m.gp : '';
  f.elements.paid.value = m && m.paid != null ? m.paid : '';
  f.elements.bonus.value = m && m.bonus != null ? m.bonus : '';
  f.elements.notes.value = m ? m.notes : '';
  $('f-mon-del').hidden = !m;
  $('f-mon-err').textContent = '';
  monPreview();
  $('dlg-mon').showModal();
}
function readMonth() {
  const f = $('f-mon');
  return { month: f.elements.month.value, sales: numOrNull(f.elements.sales.value), gp: numOrNull(f.elements.gp.value), bonus: numOrNull(f.elements.bonus.value), paid: numOrNull(f.elements.paid.value), notes: str(f.elements.notes.value, 500) };
}
function monPreview() {
  const m = withLogged(readMonth());
  const st = planAt(m.month);
  const ot = isMonth(m.month) ? orderTotals(m.month) : { n: 0 };
  $('f-mon-ord').textContent = ot.n ? 'Sales tab: ' + ot.n + (ot.n === 1 ? ' sale' : ' sales') + ' logged this month, ' + money(ot.sales) + ' with ' + money(ot.gp) + ' GP.' + (ot.noGp ? ' ' + missingGp(ot.noGp, m.month) + '.' : '') + (m.logged ? ' These count until you type in sales or GP.' : '') : '';
  $('f-mon-use-row').hidden = !ot.n || ot.noGp > 0; // totals with a GP missing would pull the GP % down (v32)
  const e = expected(m);
  $('f-mon-how').hidden = e == null;
  const p = gpPct(m);
  const bd = breakdown(m);
  let why = '';
  if (bd && !bd.noBase) {
    const parts = [];
    if (st.stepBy === 'amount') parts.push(money(bd.comm, true) + ' commission on ' + money(basisVal(m)) + ' ' + basisWord(st));
    else parts.push(pct(rateFor(p, st), 2) + ' of ' + basisWord(st) + (p != null ? ', at ' + pct(p) + ' GP' : ''));
    if (bd.flat) parts.push(money(bd.flat, true) + ' target bonus');
    if (bd.accel) parts.push(money(bd.accel, true) + ' above target');
    if (bd.spiff) parts.push(money(bd.spiff, true) + ' bonus or spiff');
    why = ' (' + parts.join(' + ') + ')';
    if (bd.quota && st.quotaPer !== 'month') {
      why += bd.quota.last ? '. ' + bd.quota.label + ' total ' + money(bd.quota.total) + ' vs quota ' + money(bd.quota.goal) + (bd.hit ? ': hit' : ': not hit')
        : '. Quota bonus is worked out in the last month of ' + bd.quota.label + ' (' + money(bd.quota.total) + ' of ' + money(bd.quota.goal) + ' so far)';
    }
    if (bd.specialN) why += '. Special rates on ' + bd.specialN + (bd.specialN === 1 ? ' sale' : ' sales') + ': ' + (bd.special < 0 ? '−' : '+') + money(Math.abs(bd.special), true) + ', included';
  }
  const dw = drawFor(m);
  if (dw) {
    if (st.drawType === 'non') why += dw.topUp ? '. Under your ' + money(st.draw) + ' guaranteed draw, so you get the draw' : '';
    else if (dw.added) why += '. Earned ' + money(dw.e, true) + ', under your ' + money(st.draw) + ' draw: you get the draw and ' + money(dw.added, true) + ' goes on what you owe (now ' + money(dw.bal, true) + ')';
    else if (dw.back) why += '. Earned ' + money(dw.e, true) + ': ' + money(dw.back, true) + ' kept to pay back your draw (still owed: ' + money(dw.bal, true) + ')';
  }
  $('f-mon-prev').textContent = e == null ? 'Enter your ' + basisWord(st) + ' to see what you should be paid.'
    : 'Expected: ' + money(e, true) + why + (basePay(st) ? '. With base pay: ' + money(e + basePay(st), true) + '.' : '');
  const g = $('f-mon-gap');
  g.classList.remove('down');
  if (m.paid == null || e == null) { g.textContent = ''; return; }
  const d = m.paid - e;
  if (Math.abs(d) < 0.5) g.textContent = 'Paid matches your plan.';
  else if (d < 0) { g.textContent = 'You were paid ' + money(-d, true) + ' less than your plan says. Worth asking about.'; g.classList.add('down'); }
  else g.textContent = 'You were paid ' + money(d, true) + ' more than your plan says.';
}
$('f-mon').addEventListener('input', monPreview);
$('f-mon-use').addEventListener('click', () => {
  const f = $('f-mon');
  const ot = orderTotals(f.elements.month.value);
  f.elements.sales.value = Math.round(ot.sales * 100) / 100;
  f.elements.gp.value = Math.round(ot.gp * 100) / 100;
  monPreview();
});
$('mon-add').addEventListener('click', () => openMonth(null));
$('plan-go').addEventListener('click', () => { show('settings'); openGrp('plan'); });
$('f-mon').addEventListener('submit', async (e) => {
  e.preventDefault();
  const m = readMonth();
  const err = $('f-mon-err');
  if (!isMonth(m.month)) { err.textContent = 'Pick a month.'; return; }
  const raw = $('f-mon').elements;
  for (const k of ['sales', 'gp', 'paid', 'bonus']) {
    if (raw[k].value.trim() && m[k] == null) { err.textContent = 'That doesn\'t look like a number: ' + raw[k].value; raw[k].focus(); return; }
  }
  if (m.sales == null && m.gp == null && m.paid == null && m.bonus == null) { err.textContent = 'Enter at least your sales, GP or what you were paid.'; return; }
  const clash = db.months.find((x) => x.month === m.month && x.month !== editMonth);
  if (clash && !(await ask(monthLabel(m.month) + ' is already in. Replace it?', { ok: 'Replace' }))) return;
  db.months = db.months.filter((x) => x.month !== m.month && x.month !== editMonth);
  db.months.push(m);
  save();
  $('dlg-mon').close();
  renderCommission();
});
$('f-mon-del').addEventListener('click', async () => {
  if (!editMonth || !(await ask('Delete ' + monthLabel(editMonth) + '?', { ok: 'Delete', danger: true }))) return;
  db.months = db.months.filter((x) => x.month !== editMonth);
  save();
  $('dlg-mon').close();
  renderCommission();
});

/* Account sales form */
function fillAs() {
  const f = $('f-as');
  const ym = f.elements.month.value;
  const box = $('as-list');
  box.replaceChildren();
  const accs = db.accounts.filter((a) => a.kind === 'Account').sort((a, b) => a.name.localeCompare(b.name));
  if (!accs.length) { box.append(el('p', 'hint', 'Add some accounts first.')); asTotal(); return; }
  for (const a of accs) {
    const x = a.sales.find((s) => s.month === ym);
    const row = el('div', 'as-row');
    row.dataset.id = a.id;
    row.append(el('span', 'as-name', a.name));
    for (const k of ['sales', 'gp']) {
      const inp = el('input');
      inp.inputMode = 'decimal';
      inp.maxLength = 15;
      inp.name = k;
      const ot = orderTotals(ym, a.id);
      inp.placeholder = ot.n ? String(Math.round(k === 'gp' ? ot.gp : ot.sales)) : '0';
      inp.value = x && x[k] != null ? x[k] : '';
      inp.setAttribute('aria-label', (k === 'gp' ? 'GP' : 'Sales') + ' for ' + a.name);
      row.append(inp);
    }
    box.append(row);
  }
  asTotal();
}
function asTotal() {
  let s = 0, g = 0;
  const v = (inp) => { const n = numOrNull(inp.value); return n != null ? n : numOrNull(inp.placeholder) || 0; };
  document.querySelectorAll('#as-list .as-row').forEach((r) => { s += v(r.querySelector('[name=sales]')); g += v(r.querySelector('[name=gp]')); });
  const ym = $('f-as').elements.month.value;
  const m = db.months.find((x) => x.month === ym);
  $('f-as-tot').textContent = 'Total: ' + money(s) + ' sales, ' + money(g) + ' GP' + (m && m.gp ? ' (your month total is ' + money(m.gp) + ' GP)' : '');
}
$('as-open').addEventListener('click', () => {
  $('f-as').elements.month.value = latestMonth();
  $('f-as-err').textContent = '';
  fillAs();
  $('dlg-as').showModal();
});
$('f-as').elements.month.addEventListener('change', fillAs);
$('as-list').addEventListener('input', asTotal);
$('f-as').addEventListener('submit', (e) => {
  e.preventDefault();
  const ym = e.target.elements.month.value;
  const err = $('f-as-err');
  if (!isMonth(ym)) { err.textContent = 'Pick a month.'; return; }
  const rows = [...document.querySelectorAll('#as-list .as-row')];
  for (const r of rows) for (const inp of r.querySelectorAll('input')) {
    if (inp.value.trim() && numOrNull(inp.value) == null) { err.textContent = 'That doesn\'t look like a number: ' + inp.value; inp.focus(); return; }
  }
  for (const r of rows) {
    const a = db.accounts.find((x) => x.id === r.dataset.id);
    if (!a) continue;
    const sales = numOrNull(r.querySelector('[name=sales]').value);
    const gp = numOrNull(r.querySelector('[name=gp]').value);
    a.sales = a.sales.filter((x) => x.month !== ym);
    if (sales != null || gp != null) a.sales = cleanSales(a.sales.concat({ month: ym, sales, gp }));
  }
  save();
  $('dlg-as').close();
  renderCommission();
});

/* ---------- Sales (every order) ---------- */
let ordQuery = '';
let ordMonth = null;
const acctName = (id) => { const a = db.accounts.find((x) => x.id === id); return a ? a.name : 'Unknown'; };
const gpPctOf = (sale, gp) => (sale && gp != null ? (gp / sale) * 100 : null);

function orderItem(o, withName) {
  const li = el('li');
  const b = el('button', 'card-b');
  b.type = 'button';
  const top = el('div', 'card-top');
  top.append(el('b', null, withName ? acctName(o.acct) : (o.product || 'Sale')), el('span', 'age', dayLabel(o.d, true)));
  b.append(top);
  const cents = (n) => n != null && Math.round(n * 100) % 100 !== 0;
  const amt = el('div', 'amt');
  amt.append(el('span', 'amt-n', money(o.sale, cents(o.sale))));
  if (o.gp != null) amt.append(el('span', 'amt-gp', 'GP ' + money(o.gp, cents(o.gp)) + ' · ' + pct(gpPctOf(o.sale, o.gp))));
  b.append(amt);
  const extra = [withName ? o.product : '', o.note].filter(Boolean).join(' · ');
  if (extra) b.append(el('span', 'card-sub', extra));
  b.addEventListener('click', () => openSaleView(o.id));
  li.append(b);
  return li;
}

function renderSales() {
  renderQuotes();
  if (ordMonth == null) ordMonth = thisMonth();
  const months = [...new Set(db.orders.map((o) => o.d.slice(0, 7)).concat(thisMonth()))].sort().reverse();
  const sel = $('ord-month');
  sel.replaceChildren(...months.map((m) => { const o = el('option', null, monthLabel(m)); o.value = m; return o; }));
  const all = el('option', null, 'All Months');
  all.value = 'all';
  sel.append(all);
  sel.value = ordMonth;
  let rows = db.orders.filter((o) => ordMonth === 'all' || o.d.startsWith(ordMonth));
  if (ordQuery) rows = rows.filter((o) => (acctName(o.acct) + ' ' + o.product + ' ' + o.note).toLowerCase().includes(ordQuery));
  rows.sort((x, y) => (x.d === y.d ? 0 : x.d < y.d ? 1 : -1));
  const sales = rows.reduce((t, o) => t + (o.sale || 0), 0);
  const withGp = rows.filter((o) => o.gp != null);
  const gp = withGp.reduce((t, o) => t + o.gp, 0);
  const gpSales = withGp.reduce((t, o) => t + (o.sale || 0), 0);
  setKpi('o-sales', money(sales), rows.length + (rows.length === 1 ? ' sale' : ' sales'));
  setKpi('o-gp', withGp.length ? money(gp) : '—', gpSales ? pct((gp / gpSales) * 100) + ' GP' : '');
  $('ord-list').replaceChildren(...rows.map((o) => orderItem(o, true)));
  const empty = $('ord-empty');
  empty.hidden = rows.length > 0;
  empty.textContent = !db.orders.length ? 'No sales yet. Tap the + button, then New Sale, every time a customer orders, or tap + Sale on an account.'
    : ordQuery ? 'No sales match that search.' : 'No sales logged in ' + (ordMonth === 'all' ? 'any month' : monthLabel(ordMonth)) + '.';
}
$('ord-search').addEventListener('input', (e) => { ordQuery = e.target.value.trim().toLowerCase(); renderSales(); });
$('ord-month').addEventListener('change', (e) => { ordMonth = e.target.value; renderSales(); });

let ordEdit = null;
let ordAcct = null;
function pickAcct(id) {
  const a = id ? db.accounts.find((x) => x.id === id) : null;
  ordAcct = a ? a.id : null;
  $('ord-picked').hidden = !a;
  $('ord-cust').hidden = !!a;
  $('ord-results').replaceChildren();
  if (a) $('ord-picked-name').textContent = a.name + (a.kind === 'Prospect' ? ' (Prospect)' : '');
}
function showResults() {
  const q = $('ord-cust').value.trim().toLowerCase();
  const ul = $('ord-results');
  ul.replaceChildren();
  if (!db.accounts.length) { ul.append(el('li', 'hint', 'No accounts yet. Add one in the Accounts tab first.')); return; }
  const list = db.accounts.filter((a) => !q || (a.name + ' ' + peopleText(a)).toLowerCase().includes(q))
    .sort((x, y) => (q ? (x.name.toLowerCase().startsWith(q) ? 0 : 1) - (y.name.toLowerCase().startsWith(q) ? 0 : 1) : 0) || x.name.localeCompare(y.name));
  if (!list.length) { ul.append(el('li', 'hint', 'No account matches "' + q + '". Add it in the Accounts tab first.')); return; }
  for (const a of list.slice(0, 8)) {
    const li = el('li');
    const b = el('button', 'res', a.name);
    b.type = 'button';
    const sub = [a.contact, a.kind === 'Prospect' ? 'Prospect' : ''].filter(Boolean).join(' · ');
    if (sub) b.append(el('small', null, sub));
    b.addEventListener('click', () => { pickAcct(a.id); $('f-ord').elements.product.focus(); });
    li.append(b);
    ul.append(li);
  }
}
$('ord-cust').addEventListener('input', showResults);
$('ord-cust').addEventListener('focus', showResults);
$('ord-cust').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const first = $('ord-results').querySelector('button.res');
  if (first) first.click();
});
$('ord-change').addEventListener('click', () => { pickAcct(null); $('ord-cust').value = ''; $('ord-cust').focus(); });

// Account numbers at a glance (v28). Year = your plan year (Settings, Year starts).
function renderAcctStats(a) {
  const box = $('v-stats');
  box.replaceChildren();
  const rows = acctMonths(a);
  const ords = db.orders.filter((o) => o.acct === a.id);
  const qs = db.quotes.filter((q) => q.acct === a.id && q.stage === 'open');
  box.hidden = !db.settings.trackSales || (!rows.length && !qs.length);
  if (box.hidden) return;
  const now = thisMonth();
  const fy = fiscal(now).startYear;
  const sum = (list, k) => list.reduce((t, r) => t + (r[k] || 0), 0);
  const ytd = rows.filter((r) => fiscal(r.month).startYear === fy && r.month <= now);
  const lyEnd = addMonths(now, -12);
  const ly = rows.filter((r) => fiscal(r.month).startYear === fy - 1 && r.month <= lyEnd);
  const l12 = rows.filter((r) => r.month > addMonths(now, -12) && r.month <= now);
  const sales = sum(ytd, 'sales'), gpRows = ytd.filter((r) => r.gp != null), gp = sum(gpRows, 'gp');
  const gpSales = gpRows.reduce((t, r) => t + (r.gpSales != null ? r.gpSales : r.sales || 0), 0); // a sale with no GP can't pull the % down
  const lySales = sum(ly, 'sales');
  const yLabel = db.settings.fyStart === 1 ? String(fy) : 'FY' + String(fy).slice(2) + '/' + String(fy + 1).slice(2);
  const k = el('div', 'kpis two-only');
  const kpi = (label, val, sub, cls) => { const d = el('div', 'kpi'); const s = el('span', cls || null, sub); d.append(el('small', null, label), el('b', null, val), s); k.append(d); };
  const ch = lySales > 0 ? ((sales - lySales) / lySales) * 100 : null;
  kpi('Sales ' + yLabel, money(sales), ch == null ? (ly.length ? '' : 'No sales same time last year') : (ch >= 0 ? '+' : '') + Math.round(ch) + '% vs same time last year', ch == null ? '' : ch >= 0 ? 'up' : 'down');
  kpi('GP ' + yLabel, gpRows.length ? money(gp) : '—', gpSales ? pct((gp / gpSales) * 100) + ' GP' : '');
  box.append(k);
  const yOrds = ords.filter((o) => fiscal(o.d.slice(0, 7)).startYear === fy);
  const last = ords.reduce((m, o) => (o.d > m ? o.d : m), '');
  const lines = [];
  if (yOrds.length) lines.push(plural(yOrds.length, 'order') + ' this year · ' + money(sum(yOrds, 'sale') / yOrds.length) + ' average');
  if (last) lines.push('Last order ' + dayLabel(last, true) + ' (' + ageText(daysSince(last)).toLowerCase() + ')');
  if (l12.length) lines.push('Last 12 months: ' + money(sum(l12, 'sales')) + ' sales' + (l12.some((r) => r.gp != null) ? ', ' + money(sum(l12.filter((r) => r.gp != null), 'gp')) + ' GP' : ''));
  if (qs.length) lines.push(plural(qs.length, 'open quote') + ' worth ' + money(sum(qs, 'amount')));
  if (lines.length) { const ul = el('ul', 'acct-stats'); ul.append(...lines.map((t) => el('li', null, t))); box.append(ul); }
}

// Read-only look at one sale (v24). Edit opens the form.
let svId = null;
function openSaleView(id) {
  const o = db.orders.find((x) => x.id === id);
  if (!o) return;
  svId = id;
  $('sv-name').textContent = acctName(o.acct);
  $('sv-date').textContent = dayLabel(o.d);
  const cents = (n) => n != null && Math.round(n * 100) % 100 !== 0;
  $('sv-sale').textContent = money(o.sale, cents(o.sale));
  $('sv-gp').textContent = o.gp == null ? 'Not entered' : money(o.gp, cents(o.gp));
  $('sv-gp-s').textContent = o.gp == null ? '' : pct(gpPctOf(o.sale, o.gp)) + ' GP';
  const dl = $('sv-fields');
  dl.replaceChildren();
  const add = (label, val) => { if (!val) return; const d = el('div'); d.append(el('dt', null, label), el('dd', null, val)); dl.append(d); };
  add('What You Sold', o.product || 'Not entered');
  add('Product Type', o.cat || catOf(o.product) || '');
  add('Note', o.note);
  $('sv-acct').hidden = $('dlg-view').open && openId === o.acct;
  const dlg = $('dlg-sv');
  if (!dlg.open) dlg.showModal();
}
$('sv-edit').addEventListener('click', () => { $('dlg-sv').close(); openOrder(svId); });
$('sv-acct').addEventListener('click', () => { const o = db.orders.find((x) => x.id === svId); $('dlg-sv').close(); if (o) openView(o.acct); });

function openOrder(id, acctId) {
  const f = $('f-ord');
  const o = id ? db.orders.find((x) => x.id === id) : null;
  ordEdit = o ? o.id : null;
  $('f-ord-h').textContent = o ? 'Edit Sale' : 'New Sale';
  f.elements.product.value = o ? o.product : '';
  f.elements.sale.value = o && o.sale != null ? o.sale : '';
  f.elements.gp.value = o && o.gp != null ? o.gp : '';
  f.elements.d.value = o ? o.d : todayStr();
  f.elements.note.value = o ? o.note : '';
  $('ord-cust').value = '';
  pickAcct(o ? o.acct : acctId);
  $('f-ord-del').hidden = !o;
  $('f-ord-err').textContent = '';
  ordCat = o ? catOf(o.product) || o.cat : '';
  $('ord-prod-res').hidden = true;
  ordPreview();
  const dl = $('dlg-ord');
  if (!dl.open) dl.showModal();
  if (!ordAcct) { $('ord-cust').focus(); showResults(); } else f.elements.product.focus();
}
function ordPreview() {
  const f = $('f-ord');
  const sale = numOrNull(f.elements.sale.value);
  const gp = numOrNull(f.elements.gp.value);
  $('f-ord-prev').textContent = sale && gp != null ? 'GP on this sale: ' + pct(gpPctOf(sale, gp)) : '';
}
$('f-ord').addEventListener('input', (e) => { if (e.target.id !== 'ord-cust') ordPreview(); });
$('f-ord').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const err = $('f-ord-err');
  if (!ordAcct) { err.textContent = 'Pick the customer.'; $('ord-cust').focus(); return; }
  const sale = numOrNull(f.elements.sale.value);
  const gp = numOrNull(f.elements.gp.value);
  if (sale == null) { err.textContent = 'Enter the total sale.'; f.elements.sale.focus(); return; }
  if (f.elements.gp.value.trim() && gp == null) { err.textContent = 'GP doesn\'t look like a number: ' + f.elements.gp.value; f.elements.gp.focus(); return; }
  if (!isDay(f.elements.d.value)) { err.textContent = 'Pick the date.'; return; }
  if (gp != null && sale > 0 && gp > sale && !(await ask('GP is more than the sale. Save anyway?', { ok: 'Save Anyway' }))) return;
  // A GP % far from your usual is often a typo (v31): 1910 for 910.
  if (gp != null && sale > 0 && gp <= sale) {
    const p = (gp / sale) * 100;
    const past = db.orders.filter((o) => o.id !== ordEdit && o.gp != null && o.sale > 0).map((o) => (o.gp / o.sale) * 100).sort((x, y) => x - y);
    const usual = past.length >= 5 ? past[Math.floor(past.length / 2)] : null;
    const odd = usual != null ? Math.abs(p - usual) >= 20 : p >= 60;
    if (odd && !(await ask('That\'s ' + pct(p) + ' GP on this sale' + (usual != null ? ', and your usual is about ' + pct(usual, 0) : '') + '. Is the GP right?', { ok: 'Save Anyway', no: 'Fix It' }))) { f.elements.gp.focus(); return; }
  }
  const rec = { id: ordEdit || uid(), acct: ordAcct, d: f.elements.d.value, product: str(f.elements.product.value, 120), cat: '', sale, gp, note: str(f.elements.note.value, 200) };
  rec.cat = rec.product ? catOf(rec.product) || ordCat || '' : '';
  const ym = rec.d.slice(0, 7);
  const before = monthSnap(ym);
  const i = db.orders.findIndex((x) => x.id === rec.id);
  if (i >= 0) db.orders[i] = rec; else db.orders.push(rec);
  const a = db.accounts.find((x) => x.id === ordAcct);
  if (a && a.kind === 'Prospect' && i < 0 && (await ask(a.name + ' just ordered. Move them from Prospects to Accounts?', { ok: 'Move To Accounts', no: 'Keep As Prospect' }))) a.kind = 'Account';
  if (a && a.sales.some((x) => x.month === rec.d.slice(0, 7))) ask('Heads up: you typed in ' + a.name + '\'s total for ' + monthLabel(rec.d.slice(0, 7)) + ' by hand, so that total is still used. Clear it in Commission, Enter Account Sales, to use your logged sales instead.', { alone: true });
  save();
  $('dlg-ord').close();
  render();
  if ($('dlg-view').open && openId) openView(openId);
  saleNews(ym, before, monthSnap(ym));
});
// The month a sale lands in, as Commission sees it: the typed-in month, or the logged sales (v31).
function monthSnap(ym) {
  const r = monthRow(ym);
  if (!r) return null;
  const bd = breakdown(r);
  return { typed: !r.live && !r.logged, p: gpPct(r), rate: rateFor(gpPct(r), planAt(ym)), hit: !!(bd && bd.hit), flat: bd ? bd.flat : 0 };
}
// Say what a sale just did to the month: hit target, or moved the GP % step (why commission went down or up).
function saleNews(ym, b, a) {
  if (!a || a.typed) return;
  const mn = MONTHS[Number(ym.slice(5)) - 1];
  if (a.hit && !(b && b.hit) && planAt(ym).quotaPer === 'month') {
    toast('Target hit for ' + mn + '!' + (a.flat ? ' Your ' + money(a.flat) + ' bonus is in.' : ''), 6000);
    return;
  }
  const steps = planAt(ym).stepBy !== 'amount' && planAt(ym).tiers.length > 1;
  if (!steps || !b || b.p == null || a.p == null || a.rate === b.rate) return;
  if (a.rate < b.rate) toast('This sale took ' + mn + '\'s GP to ' + pct2(a.p) + ', so the month now pays ' + pct2(a.rate) + ' instead of ' + pct2(b.rate) + '. Today shows what gets it back.', 8000);
  else toast(mn + '\'s GP is up to ' + pct2(a.p) + ': the month now pays ' + pct2(a.rate) + '.', 6000);
}
$('f-ord-del').addEventListener('click', async () => {
  if (!ordEdit || !(await ask('Delete this sale?', { ok: 'Delete', danger: true }))) return;
  db.orders = db.orders.filter((x) => x.id !== ordEdit);
  save();
  $('dlg-ord').close();
  render();
  if ($('dlg-view').open && openId) openView(openId);
});

/* ---------- Print a report ---------- */
function periodOptions(by) {
  const months = new Set([thisMonth()]);
  allMonths().forEach((m) => months.add(m.month));
  db.orders.forEach((o) => months.add(o.d.slice(0, 7)));
  db.accounts.forEach((a) => { a.sales.forEach((x) => months.add(x.month)); a.log.forEach((l) => months.add(l.d.slice(0, 7))); });
  const list = [...months].sort().reverse();
  if (by === 'month') return list.map((m) => ({ value: m, label: monthLabel(m) }));
  const seen = new Map();
  for (const m of list) { const f = fiscal(m); if (!seen.has(f.key)) seen.set(f.key, { value: f.key, label: quarterLabel(f) }); }
  return [...seen.values()];
}
function fillPrint() {
  const keep = $('pr-which').value;
  const opts = periodOptions($('pr-kind').value);
  $('pr-which').replaceChildren(...opts.map((o) => { const op = el('option', null, o.label); op.value = o.value; return op; }));
  if (opts.some((o) => o.value === keep)) $('pr-which').value = keep;
}
$('pr-kind').addEventListener('change', fillPrint);
function rTable(heads, rows, nums) {
  const t = el('table');
  const thead = el('thead');
  const hr = el('tr');
  heads.forEach((h, i) => hr.append(el('th', nums.includes(i) ? 'num' : null, h)));
  thead.append(hr);
  const tb = el('tbody');
  for (const r of rows) {
    const tr = el('tr', r.cls || null);
    r.cells.forEach((c, i) => tr.append(el('td', nums.includes(i) ? 'num' : heads[i] === 'Date' ? 'day' : null, c)));
    tb.append(tr);
  }
  t.append(thead, tb);
  return t;
}
// The plan for these months. If it changed part way, say which plan covers which months.
function planLines(months) {
  const plans = [];
  months.forEach((ym) => { const p = planAt(ym); if (!plans.some((x) => x.p === p)) plans.push({ p, from: ym }); });
  if (plans.length === 1) return describePlan(plans[0].p);
  return plans.map((x) => 'Plan from ' + monthLabel(x.from) + ': ' + describePlan(x.p).replace(/^Your plan: /, '')).join(' ');
}
function buildReport(by, val) {
  let months, title;
  if (by === 'month') { months = [val]; title = monthLabel(val); }
  else {
    const [y, q] = val.split('-Q').map(Number);
    const first = addMonths(y + '-' + pad(db.settings.fyStart), (q - 1) * 3);
    months = [first, addMonths(first, 1), addMonths(first, 2)];
    title = quarterLabel({ startYear: y, q }) + ' (' + monthLabel(months[0], true) + ' – ' + monthLabel(months[2]) + ')';
  }
  const inP = (ym) => months.includes(ym);
  const box = $('print-area');
  box.replaceChildren();
  box.append(el('h1', null, 'Book Of Mine Report · ' + title));
  box.append(el('p', 'pr-sub', 'Printed ' + dayLabel(todayStr()) + ' · ' + planLines(months)));

  box.append(el('h2', null, 'Commission'));
  const ms = months.map(monthRow).filter(Boolean);
  const zeros = drawZeros();
  const expZ = (m) => (zeros.has(m.month) ? zeros.get(m.month).r.pay : expected(m));
  if (ms.length) {
    let tS = 0, tGS = 0, tG = 0, tE = 0, tP = 0, hasP = false;
    const rows = ms.map((m) => {
      const e = expZ(m);
      tS += m.sales || 0; tG += m.gp || 0; tE += e || 0;
      if (m.gp != null) tGS += m.gpSales != null ? m.gpSales : m.sales || 0;
      if (m.paid != null) { tP += m.paid; hasP = true; }
      const gap = m.paid != null && e != null ? m.paid - e : null;
      return { cells: [[monthLabel(m.month), loggedNote(m), zeros.has(m.month) ? drawNote(zeros.get(m.month)) : '', m.noGp ? missingGp(m.noGp, m.month) : ''].filter(Boolean).join(' · '), money(m.sales), money(m.gp), pct(gpPct(m)), money(e, true), m.paid == null ? 'Not yet' : money(m.paid, true), gap == null ? '' : Math.abs(gap) < 0.5 ? 'Even' : signed(gap, true)] };
    });
    if (ms.length > 1) rows.push({ cls: 'tot', cells: ['Total', money(tS), money(tG), pct(tGS ? (tG / tGS) * 100 : null), money(tE, true), hasP ? money(tP, true) : '', ''] });
    box.append(rTable(['Month', 'Sales', 'GP', 'GP %', 'Expected', 'Paid', 'Diff'], rows, [1, 2, 3, 4, 5, 6]));
    const bases = ms.map((m) => basePay(planAt(m.month)));
    const baseSum = bases.reduce((t, b) => t + b, 0);
    if (baseSum) box.append(el('p', null, (bases.every((b) => b === bases[0]) ? 'Base pay ' + money(bases[0]) + ' a month.' : 'Base pay ' + money(baseSum) + ' in all.') + ' Total pay for the ' + ms.length + (ms.length === 1 ? ' month' : ' months') + ' above: ' + money(ms.reduce((t, m) => t + (actual(m) || 0), 0) + baseSum, true) + '.'));
    const goal = months.reduce((t, ym) => t + (targetOf(planAt(ym)) || 0), 0);
    if (goal) {
      const base = ms.reduce((t, m) => t + (basisVal(m) || 0), 0);
      const words = [...new Set(months.map((ym) => basisWord(planAt(ym))))].join(' and ');
      box.append(el('p', null, 'Target: ' + money(base) + ' of ' + money(goal) + ' ' + words + ' (' + pct((base / goal) * 100, 0) + ')' + (ms.length < months.length ? ', with ' + ms.length + ' of ' + months.length + ' months counted' : '') + '.'));
    }
  } else box.append(el('p', null, 'No commission months for this period.'));
  months.filter((ym) => zeros.has(ym) && zeros.get(ym).gap).forEach((ym) => box.append(el('p', null, monthLabel(ym) + ': ' + drawNote(zeros.get(ym)).replace(/^No/, 'no') + '. Not in the table above.')));

  box.append(el('h2', null, 'Sales By Account'));
  const accRows = db.accounts.map((a) => {
    let sl = 0, g = 0, gs = 0, any = false, hasG = false;
    for (const x of acctMonths(a)) if (inP(x.month)) {
      sl += x.sales || 0; any = true;
      if (x.gp != null) { g += x.gp; gs += x.gpSales != null ? x.gpSales : x.sales || 0; hasG = true; }
    }
    return { a, sl, g, gs, hasG, any };
  }).filter((r) => r.any).sort((x, y) => y.g - x.g);
  if (accRows.length) box.append(rTable(['Account', 'Sales', 'GP', 'GP %'], accRows.map((r) => ({ cells: [r.a.name, money(r.sl), money(r.hasG ? r.g : null), pct(r.gs ? (r.g / r.gs) * 100 : null)] })), [1, 2, 3]));
  else box.append(el('p', null, 'No account sales for this period.'));

  box.append(el('h2', null, 'Every Sale Logged'));
  const ords = db.orders.filter((o) => inP(o.d.slice(0, 7))).sort((x, y) => (x.d < y.d ? -1 : x.d > y.d ? 1 : 0));
  if (ords.length) {
    const rows = ords.map((o) => ({ cells: [dayLabel(o.d, true), acctName(o.acct), [o.product, o.note].filter(Boolean).join(' · '), money(o.sale, true), o.gp == null ? '' : money(o.gp, true), pct(gpPctOf(o.sale, o.gp))] }));
    const tS = ords.reduce((t, o) => t + (o.sale || 0), 0);
    const tG = ords.reduce((t, o) => t + (o.gp || 0), 0);
    const tGS = ords.reduce((t, o) => t + (o.gp != null ? o.sale || 0 : 0), 0); // a sale with no GP can't pull the % down
    rows.push({ cls: 'tot', cells: ['Total', ords.length + (ords.length === 1 ? ' sale' : ' sales'), '', money(tS, true), money(tG, true), pct(tGS ? (tG / tGS) * 100 : null)] });
    box.append(rTable(['Date', 'Customer', 'Product / Note', 'Sale', 'GP', 'GP %'], rows, [3, 4, 5]));
  } else box.append(el('p', null, 'No sales logged in the Sales tab for this period.'));

  box.append(el('h2', null, 'Calls, Visits, Texts And Emails'));
  const logs = [];
  db.accounts.forEach((a) => a.log.forEach((l) => { if (inP(l.d.slice(0, 7))) logs.push({ a, l }); }));
  logs.sort((x, y) => (x.l.d < y.l.d ? -1 : x.l.d > y.l.d ? 1 : 0));
  if (logs.length) {
    const count = {};
    logs.forEach(({ l }) => { count[l.type] = (count[l.type] || 0) + 1; });
    box.append(el('p', null, LOG_TYPES.filter((t) => count[t]).map((t) => count[t] + ' ' + TYPE_WORD[t].toLowerCase() + (count[t] === 1 ? '' : 's')).join(' · ')));
    box.append(rTable(['Date', 'Type', 'Account', 'Note'], logs.map(({ a, l }) => ({ cells: [dayLabel(l.d, true), TYPE_WORD[l.type], a.name, l.note] })), []));
  } else box.append(el('p', null, 'Nothing logged for this period.'));
  return 'Book Of Mine ' + title;
}
$('pr-go').addEventListener('click', () => {
  const v = $('pr-which').value;
  if (!v) return;
  const name = buildReport($('pr-kind').value, v);
  const old = document.title;
  document.title = name; // becomes the PDF file name
  const back = () => { document.title = old; };
  window.addEventListener('afterprint', back, { once: true });
  setTimeout(back, 60000);
  window.print();
});

/* ---------- Settings ---------- */
let draftTiers = []; // the steps on screen
let draftKind = 'flat'; // flat, gpPct or amount
let drafts = {}; // steps typed under each choice, so looking at another one loses nothing
let tierIns = [], prodIns = []; // the inputs on screen, row by row
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
$('set-fy').replaceChildren(...MONTHS.map((n, i) => { const o = el('option', null, n); o.value = String(i + 1); return o; }));
function renderSettings() {
  $('set-show-contact').checked = db.settings.showContact;
  $('set-show-hist').checked = db.settings.showHistory;
  $('set-show-sales').checked = db.settings.trackSales;
  drawColors();
  $('set-basis').value = db.settings.basis;
  $('set-stale').value = db.settings.staleDays;
  $('set-flag-c').checked = db.settings.flagContact;
  $('set-flag-v').checked = db.settings.flagVisits;
  $('set-notify').checked = !!db.settings.notify && canNotify() && Notification.permission === 'granted';
  $('set-stale-f').hidden = !db.settings.flagContact;
  $('set-visit-f').hidden = !db.settings.flagVisits;
  $('set-visit').value = db.settings.visitDays;
  $('set-cur').value = db.settings.currency;
  $('set-bak').value = String(db.settings.backupEvery);
  renderDays();
  $('set-target').value = db.settings.target == null ? '' : db.settings.target;
  $('set-target-l').textContent = 'Monthly Target (' + (db.settings.basis === 'gp' ? 'GP' : 'Sales') + ')';
  $('set-fy').value = String(db.settings.fyStart);
  draftKind = db.settings.tiers.length === 1 ? 'flat' : db.settings.stepBy;
  drafts = { [draftKind]: draftTiers = db.settings.tiers.map((t) => ({ ...t })) };
  document.querySelectorAll('#plan-kind input').forEach((r) => { r.checked = r.value === draftKind; });
  $('plan-new').hidden = !samePlan(db.settings, { ...DEF_SETTINGS, prodRates: [] });
  clearErrs();
  draftProd = db.settings.prodRates.map((x) => ({ ...x }));
  drawProd();
  $('set-stepmode').value = db.settings.stepMode;
  $('set-bonus').value = db.settings.bonusFlat == null ? '' : db.settings.bonusFlat;
  $('set-qper').value = db.settings.quotaPer;
  $('set-btarget').value = db.settings.target == null ? '' : db.settings.target;
  $('set-quota').value = db.settings.quota == null ? '' : db.settings.quota;
  $('set-draw').value = db.settings.draw == null ? '' : db.settings.draw;
  $('set-drawtype').value = db.settings.drawType;
  $('set-accel').value = db.settings.accelRate == null ? '' : db.settings.accelRate;
  $('set-base').value = db.settings.basePay == null ? '' : db.settings.basePay;
  drawTiers();
  drawPast();
  fillPrint();
  renderVersions();
  drawCatalog();
  renderSetMenu();
}
function renderVersions() {
  $('ver-now').textContent = 'You are on version ' + APP_VERSION + ', updated ' + dayLabel(VERSIONS[0].date) + '.';
  // Same day, same kind (test build or release): one entry.
  const groups = [];
  for (const x of VERSIONS) {
    const g = groups[groups.length - 1];
    const rel = x.v >= RELEASE_BASE;
    if (g && g.date === x.date && g.rel === rel) g.list.push(x); else groups.push({ date: x.date, rel, list: [x] });
  }
  $('ver-list').replaceChildren(...groups.map((g) => {
    const li = el('li');
    const hi = g.list[0].v, lo = g.list[g.list.length - 1].v;
    const name = g.rel ? 'Version ' + (hi === lo ? verName(hi) : verName(lo) + ' to ' + verName(hi)) : 'Test Builds ' + (hi === lo ? hi : lo + ' to ' + hi);
    li.append(el('b', null, name + ' · ' + dayLabel(g.date, true)));
    const ul = el('ul');
    for (const x of g.list) ul.append(...x.items.map((t) => el('li', null, t)));
    li.append(ul);
    return li;
  }));
}
// Send Feedback opens a short Google Form (v43). Only the app version goes along, in its own question.
const FEEDBACK_URL = 'https://docs.google.com/forms/d/e/1FAIpQLScbsYB9J08Fqkr-1s-QmQh-YlEWUkkrbTPkVTXSUoQMAoVYQw/viewform?usp=pp_url&entry.1429633296=';
$('fb-open').href = FEEDBACK_URL + encodeURIComponent(APP_VERSION);
$('ver-tag').textContent = 'Test Version · ' + APP_VERSION;
let draftProd = [];
function drawProd() {
  const box = $('prates');
  box.replaceChildren();
  prodIns = [];
  $('prate-head').hidden = !draftProd.length;
  $('prate-list').replaceChildren(...[...new Set([...db.settings.catalog.map((c) => c.name), ...db.settings.catalog.flatMap((c) => c.items), ...db.orders.map((o) => o.product)].filter(Boolean))].slice(0, 300).map((p) => { const o = el('option'); o.value = p; return o; }));
  draftProd.forEach((t, i) => {
    const row = el('div', 'tier');
    const lp = el('label', 'no-pct');
    const ip = el('input');
    ip.maxLength = 60; ip.value = t.p; ip.placeholder = 'e.g. Lighting'; ip.autocomplete = 'off';
    ip.setAttribute('list', 'prate-list');
    ip.setAttribute('aria-label', 'Product ' + (i + 1));
    ip.addEventListener('input', () => { t.p = ip.value; });
    lp.append(ip);
    const lr = el('label');
    const ir = el('input');
    ir.inputMode = 'decimal'; ir.maxLength = 6; ir.value = t.rate == null ? '' : t.rate;
    ir.setAttribute('aria-label', 'Rate for product ' + (i + 1));
    ir.addEventListener('input', () => { t.rate = ir.value; });
    lr.append(ir);
    const x = el('button', 'x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', 'Remove product rate ' + (i + 1));
    x.addEventListener('click', () => { draftProd.splice(i, 1); drawProd(); refreshPlan(); (prodIns.length ? prodIns[Math.min(i, prodIns.length - 1)].p : $('prate-add')).focus(); });
    row.append(lp, lr, x);
    box.append(row);
    prodIns.push({ p: ip, rate: ir });
  });
}
$('prate-add').addEventListener('click', () => {
  if (draftProd.length >= 50) return;
  draftProd.push({ p: '', rate: '' });
  drawProd();
  refreshPlan();
  prodIns[prodIns.length - 1].p.focus();
});
// Step rows for the choice picked: one rate box, or a list of steps.
function drawTiers() {
  const box = $('tiers');
  box.replaceChildren();
  tierIns = [];
  const flat = draftKind === 'flat', byAmt = draftKind === 'amount';
  const gp = $('set-basis').value !== 'sales';
  const bw = gp ? 'GP' : 'Sales';
  $('basis-h').textContent = (gp ? 'GP is the sale price minus what the product cost. Sell something for $1,000 that cost $750 and your GP is $250.' : 'The full amount you sold, before costs.')
    + (draftKind === 'gpPct' ? ' GP % is GP divided by sales' + (gp ? ', so that one is 25%.' : '. A $1,000 sale that cost $750 is 25%.') : '');
  $('set-stepmode-f').hidden = !byAmt;
  $('tier-head').hidden = $('tier-add-r').hidden = $('step-eg').hidden = flat;
  $('tier-from-h').textContent = byAmt ? 'From This Much Monthly ' + bw + ' ($)' : 'When GP % Is At Least';
  const qp = $('set-qper').value;
  const qWord = qp === 'quarter' ? 'Quarterly' : qp === 'year' ? 'Yearly' : 'Monthly';
  $('set-quota-f').hidden = qp === 'month';
  $('set-btarget-f').hidden = qp !== 'month';
  $('set-quota-l').textContent = qWord + ' Quota (' + bw + ' $)';
  $('set-btarget-l').textContent = 'Monthly Target (' + bw + ' $)';
  const tgt = db.settings.target;
  $('set-quota').placeholder = tgt ? String(tgt * (qp === 'quarter' ? 3 : 12)) : 'e.g. 75000';
  $('set-quota-h').textContent = qp === 'month' ? 'Same as the Monthly Target on your Today and Commission screens. Changing it here changes it there.'
    : 'A quota is the total your company wants from you. This pays in the last month of each ' + (qp === 'quarter' ? 'quarter' : 'year') + ', on the total for it.' + (tgt ? ' Blank uses your monthly target × ' + (qp === 'quarter' ? 3 : 12) + '.' : '');
  $('set-bonus-l').textContent = 'Bonus When I Hit My ' + qWord + (qp === 'month' ? ' Target' : ' Quota') + ' ($)';
  $('set-accel-l').textContent = 'Extra Rate On ' + bw + ' Above ' + (qp === 'month' ? 'Target' : 'Quota') + ' (%)';
  $('set-draw-h').textContent = $('set-drawtype').value === 'non' ? 'Guaranteed: a short month is topped up to the draw and you keep it.'
    : 'Recoverable: a short month is topped up to the draw. You pay that back out of later months, once you earn more than the draw.';
  draftTiers.forEach((t, i) => {
    const mkIn = (key, label) => {
      const inp = el('input');
      inp.inputMode = 'decimal';
      inp.maxLength = key === 'from' && byAmt ? 12 : 6;
      if (key === 'from' && i === 0 && (byAmt || typed(t.from) === 0)) { t.from = 0; inp.readOnly = true; inp.title = 'The first step starts at 0'; }
      inp.value = t[key];
      inp.placeholder = key === 'rate' ? 'e.g. ' + (10 + i * 2) : byAmt ? 'e.g. 20000' : 'e.g. 25';
      if (label) inp.setAttribute('aria-label', label + ' for step ' + (i + 1));
      inp.addEventListener('input', () => { t[key] = inp.value; });
      return inp;
    };
    if (flat) {
      const lab = el('label', 'field');
      const rate = mkIn('rate');
      lab.append(el('span', null, 'My Rate (%)'), rate);
      box.append(lab);
      tierIns.push({ rate });
      return;
    }
    const row = el('div', 'tier');
    const from = mkIn('from', byAmt ? 'Monthly amount from' : 'GP % at least'), rate = mkIn('rate', 'Rate');
    const lf = el('label', byAmt ? 'no-pct' : null), lr = el('label');
    lf.append(from);
    lr.append(rate);
    const x = el('button', 'x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', 'Remove step ' + (i + 1));
    x.disabled = draftTiers.length === 1;
    x.addEventListener('click', () => { draftTiers.splice(i, 1); drawTiers(); tierIns[Math.min(i, tierIns.length - 1)].rate.focus(); });
    row.append(lf, lr, x);
    box.append(row);
    tierIns.push({ from, rate });
  });
  refreshPlan();
}
$('tier-add').addEventListener('click', () => {
  if (draftTiers.length >= 10) return;
  draftTiers.push({ from: '', rate: '' });
  drawTiers();
  tierIns[tierIns.length - 1].from.focus();
});
$('plan-kind').addEventListener('change', (e) => {
  draftKind = e.target.value;
  // First look at this choice: start from the rate already typed. GP % numbers make no sense as dollars, so steps don't carry over.
  if (!drafts[draftKind]) drafts[draftKind] = [{ from: 0, rate: draftTiers[0].rate }].concat(draftKind === 'flat' ? [] : [{ from: '', rate: '' }]);
  draftTiers = drafts[draftKind];
  drawTiers();
});
for (const id of ['set-stepmode', 'set-qper', 'set-drawtype', 'set-basis']) $(id).addEventListener('change', drawTiers);
/* What's on screen, as a plan. Nothing here changes saved data. */
// A number that was really typed: "$" or "%" alone is not a 0.
const typed = (v) => { const n = numOrNull(v); return n === 0 && !/\d/.test(String(v)) ? null : n; };
const isBlank = (v) => !String(v == null ? '' : v).trim();
// -> { next: the plan fields, errs: [{ at: the input, text }], stepsOk }
function readPlan() {
  const errs = [], byAmt = draftKind === 'amount';
  const bad = (at, text) => { errs.push({ at, text }); };
  const rateErr = (inp) => { const r = typed(inp.value); if (r == null || r < 0 || r > 100) bad(inp, isBlank(inp.value) ? 'Type the rate, like 10.' : 'The rate has to be a number from 0 to 100.'); };
  // An added step left empty is ignored. The first two are needed: one is a flat rate.
  const rows = draftTiers.map((x, i) => ({ ...x, ins: tierIns[i] })).filter((x, i) => i < 2 || !isBlank(x.from) || !isBlank(x.rate));
  rows.forEach((x, i) => {
    const f = typed(x.from);
    if (x.ins.from && (f == null || f < 0 || f > (byAmt ? 1e9 : 100))) {
      bad(x.ins.from, isBlank(x.from) ? 'Type the ' + (byAmt ? 'dollar amount' : 'GP %') + ' where this step starts.' : byAmt ? 'This has to be a dollar amount, like 20000.' : 'GP % has to be a number from 0 to 100.');
    } else if (rows.slice(0, i).some((y) => typed(y.from) === f)) bad(x.ins.from, 'Another step already starts at ' + (byAmt ? money(f) : pct2(f)) + '.');
    rateErr(x.ins.rate);
  });
  const stepsOk = !errs.length;
  const tiers = rows.map((x) => ({ from: typed(x.from), rate: typed(x.rate) })).sort((x, y) => x.from - y.from);
  if (byAmt) tiers[0].from = 0;
  const next = {
    prodRates: [], tiers,
    stepBy: draftKind === 'flat' ? db.settings.stepBy : draftKind, // makes no difference with one rate
    stepMode: $('set-stepmode').value === 'whole' ? 'whole' : 'above',
    quotaPer: ['quarter', 'year'].includes($('set-qper').value) ? $('set-qper').value : 'month',
    drawType: $('set-drawtype').value === 'non' ? 'non' : 'rec',
    basis: $('set-basis').value === 'sales' ? 'sales' : 'gp'
  };
  for (const [k, id, max, label, eg] of [['target', 'set-btarget', 1e12, 'The target', 25000], ['quota', 'set-quota', 1e12, 'The quota', 75000], ['bonusFlat', 'set-bonus', 1e9, 'The bonus', 500], ['accelRate', 'set-accel', 100, 'The extra rate', 0], ['basePay', 'set-base', 1e9, 'Base pay', 4000], ['draw', 'set-draw', 1e9, 'The draw', 3000]]) {
    const raw = $(id).value, v = typed(raw);
    if (!isBlank(raw) && (v == null || v < 0 || v > max)) {
      // Not on screen for this kind of goal, so leave what's saved.
      if (k === (next.quotaPer === 'month' ? 'quota' : 'target')) next[k] = db.settings[k];
      else bad($(id), label + (eg ? ' has to be a dollar amount, like ' + eg + '.' : ' has to be a number from 0 to 100.') + ' Leave it blank if you don\'t have one.');
    } else next[k] = v || null;
  }
  if (next.quotaPer !== 'month') next.target = db.settings.target;
  draftProd.forEach((x, i) => {
    const p = String(x.p || '').trim(), ins = prodIns[i];
    if (!p && isBlank(x.rate)) return;
    if (!p) bad(ins.p, 'Type the product or group this rate is for.');
    else if (next.prodRates.some((y) => y.p.toLowerCase() === p.toLowerCase())) bad(ins.p, p + ' is in the list twice.');
    rateErr(ins.rate);
    next.prodRates.push({ p, rate: typed(x.rate) });
  });
  return { next, errs, stepsOk };
}
function clearErr(inp) {
  const p = $(inp.getAttribute('aria-describedby') || 'none');
  if (p) p.remove();
  inp.removeAttribute('aria-invalid');
  inp.removeAttribute('aria-describedby');
}
function clearErrs() { document.querySelectorAll('#view-settings [data-grp=plan] [aria-invalid]').forEach(clearErr); }
// Each message goes right under its field. The first one gets the cursor.
function showErrs(errs) {
  clearErrs();
  errs.forEach(({ at, text }, i) => {
    const p = el('p', 'f-err', text);
    p.id = 'plan-err-' + i;
    at.setAttribute('aria-invalid', 'true');
    at.setAttribute('aria-describedby', p.id);
    let after = at.closest('.tier, .field');
    while (after.nextElementSibling && after.nextElementSibling.classList.contains('f-err')) after = after.nextElementSibling;
    after.after(p);
    const box = at.closest('details');
    if (box) box.open = true;
  });
  errs[0].at.focus({ preventScroll: true });
  errs[0].at.scrollIntoView({ block: 'center' });
}
// The example: a pretend book holding only this plan and these numbers goes through the app's own commission code.
// Everything here runs in one go and db is put back before anything else can look at it. Nothing is saved.
function planExample(next, sales, gp) {
  const real = db;
  db = { ...real, accounts: [], orders: [], quotes: [], months: [], settings: { ...real.settings, ...next, planPast: [] } };
  try {
    const st = db.settings;
    let end = thisMonth(), n = 1;
    if (st.quotaPer !== 'month' && (st.bonusFlat || st.accelRate) && quotaFor(st)) { // paid in the period's last month
      n = quotaPeriod(end).n;
      while (!quotaPeriod(end).last) end = addMonths(end, 1);
    }
    for (let i = n - 1; i >= 0; i--) db.months.push({ month: addMonths(end, -i), sales, gp, bonus: null, paid: null, notes: '' });
    const m = db.months[n - 1];
    return { pay: expected(m), b: breakdown(m), draw: drawFor(m), base: basePay(st), goal: quotaFor(st), n };
  } finally { db = real; }
}
// Reads your own steps back in words.
function stepWords(st) {
  const t = st.tiers, bw = st.basis === 'gp' ? 'GP' : 'sales';
  if (t.length < 2) return ['With one step, this is one flat rate. Add a step for a higher rate.'];
  const at = (x) => (st.stepBy === 'amount' ? money(x.from) : pct2(x.from) + ' GP');
  return t.map((x, i) => {
    const up = t[i + 1];
    if (st.stepBy !== 'amount') return (i === 0 ? 'Under ' + at(up) : up ? at(x) + ' up to ' + at(up) : at(x) + ' or better') + ': ' + pct2(x.rate) + ' of your ' + bw + ' for the month.';
    if (st.stepMode === 'whole') return (i === 0 ? 'Under ' + at(up) : up ? at(x) + ' up to ' + at(up) : at(x) + ' or more') + ': ' + pct2(x.rate) + ' on the whole month\'s ' + bw + '.';
    return (i === 0 ? 'The first ' + at(up) : up ? 'The part from ' + at(x) + ' to ' + at(up) : 'Everything above ' + at(x)) + ': ' + pct2(x.rate) + '.';
  });
}
const cash = (n) => money(n, Math.round(n * 100) % 100 !== 0);
function drawExample(r) {
  const out = $('eg-out'), bar = $('eg-bar'), list = $('eg-list');
  const needGp = r.next.basis === 'gp' || draftKind === 'gpPct';
  $('eg-gp-f').hidden = !needGp;
  const sales = typed($('eg-sales').value), gp = needGp ? typed($('eg-gp').value) : null;
  const wait = !r.stepsOk ? 'Fill in your rate above to see what you\'d be paid.' : r.errs.length ? 'One of the boxes below needs fixing before this can add up.'
    : sales == null || sales < 0 || (needGp && gp == null) ? 'Type ' + (needGp ? 'sales and GP' : 'sales') + ' to see what you\'d be paid.' : needGp && gp > sales ? 'GP can\'t be more than sales.' : '';
  const set = (t, n, lines) => { if (out.textContent !== t) out.textContent = t; bar.textContent = n; list.replaceChildren(...lines.map((x) => el('li', null, x))); };
  if (wait) { set(wait, '—', []); return; }
  const x = planExample(r.next, sales, gp), b = x.b, st = r.next, per = st.quotaPer;
  const goalWord = per === 'quarter' ? 'quarterly quota' : per === 'year' ? 'yearly quota' : 'monthly target';
  const lines = [];
  if (st.bonusFlat || st.accelRate) {
    if (x.goal == null) lines.push('No bonus counted yet. Add your ' + goalWord + ' under Bonus Or Quota.');
    else {
      if (st.bonusFlat) lines.push(b.hit ? 'Bonus for hitting your ' + goalWord + ': ' + cash(b.flat) : 'No bonus: ' + cash(x.goal - b.quota.total) + ' short of your ' + cash(x.goal) + ' ' + goalWord);
      if (b.accel) lines.push('Extra rate above your ' + goalWord + ': ' + cash(b.accel));
      else if (!st.bonusFlat) lines.push('No extra rate: not above your ' + cash(x.goal) + ' ' + goalWord);
    }
  }
  if (x.draw && x.draw.topUp) lines.push('Topped up to your ' + cash(st.draw) + ' draw: ' + cash(x.draw.topUp) + (st.drawType === 'non' ? ', yours to keep' : ', paid back later'));
  if (x.draw && x.draw.back) lines.push('Draw paid back from the months before: −' + cash(x.draw.back));
  if (lines.length) lines.unshift('Commission: ' + cash(b.comm));
  if (x.base) lines.push('Base pay on top: ' + cash(x.base) + ', so ' + cash(x.pay + x.base) + ' in all');
  if (x.n > 1) lines.push('This is the last month of the ' + per + ', when the bonus is paid, if all ' + x.n + ' months were like this.');
  if (st.prodRates.length || db.accounts.some((a) => a.rate != null)) lines.push('Special product and account rates aren\'t in this example.');
  set('If you sell ' + cash(sales) + (needGp ? ' with ' + cash(gp) + ' GP' + (sales ? ' (' + pct((gp / sales) * 100) + ')' : '') : '') + ' in a month, you\'d be paid ' + cash(x.pay) + (x.base ? ' plus your base pay' : '') + '.', cash(x.pay), lines);
}
// After any edit: the steps in words, the extras in use, the example and whether it's saved.
function refreshPlan() {
  const r = readPlan(), st = db.settings;
  $('step-eg').replaceChildren(...(draftKind === 'flat' ? [] : r.stepsOk ? stepWords(r.next) : ['Fill in every step and it\'s read back to you here.']).map((t) => el('p', null, t)));
  const amt = (id, f) => { const v = typed($(id).value); return v ? f(v) : ''; };
  const per = $('set-qper').value;
  const rates = draftProd.filter((x) => !isBlank(x.p) || !isBlank(x.rate)).length;
  const vals = {
    bonus: [amt('set-bonus', (v) => cash(v) + ' bonus'), amt('set-accel', (v) => pct2(v) + ' extra'), per !== 'month' ? amt('set-quota', (v) => cash(v) + ' a ' + per) : ''],
    base: [amt('set-base', (v) => cash(v) + ' a month')],
    draw: [amt('set-draw', (v) => cash(v) + ' a month')],
    prod: [rates ? plural(rates, 'rate') : '']
  };
  for (const k of Object.keys(vals)) {
    const t = vals[k].filter(Boolean).join(', '), v = $('ext-' + k + '-v');
    v.textContent = t || 'None';
    v.classList.toggle('on', !!t);
  }
  drawExample(r);
  const msg = $('plan-msg');
  msg.classList.remove('err');
  msg.textContent = r.errs.length || !samePlan({ ...st, ...r.next }, st) || r.next.target !== st.target ? 'Not saved yet.' : '';
  msg.classList.toggle('wait', !!msg.textContent);
}
for (const t of ['input', 'change']) document.querySelector('#view-settings [data-grp=plan]').addEventListener(t, (e) => { clearErr(e.target); refreshPlan(); });
/* When a plan change starts: asked only if there are finished months it would change. */
const hasPast = () => allMonths().some((m) => m.month < thisMonth()) || db.orders.some((o) => o.d.slice(0, 7) < thisMonth());
let startDone = null;
function startNote() {
  const f = $('f-plan').elements, ym = f.month.value, past = db.settings.planPast;
  const all = f.scope.value === 'all';
  $('f-plan-m').hidden = all;
  $('f-plan-err').textContent = '';
  let t = '';
  if (all) t = 'Every month is worked out again with this plan' + (past.length ? ', and your earlier plans are removed' : '') + '. Use this if your plan was typed in wrong.';
  else if (isMonth(ym)) {
    const gone = past.filter((p) => p.until >= ym).map((p) => monthLabel(addMonths(p.until, 1)));
    t = 'Months before ' + monthLabel(ym) + ' keep the plan they had.' + (gone.length ? ' This replaces the plan ' + (gone.length === 1 ? 'change' : 'changes') + ' you made from ' + gone.join(', ') + '.'
      : past.length ? ' The plan you have now started ' + monthLabel(addMonths(past[past.length - 1].until, 1)) + '.' : '');
  }
  $('f-plan-note').textContent = t;
}
// -> the start month, 'all' for every month, or null if they cancelled.
function askStart() {
  const f = $('f-plan').elements;
  f.scope.value = 'from';
  f.month.value = f.month.max = thisMonth();
  startNote();
  $('dlg-plan').showModal();
  return new Promise((res) => { startDone = res; });
}
$('f-plan').addEventListener('input', startNote);
$('f-plan').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target.elements, ym = f.month.value;
  if (f.scope.value !== 'all') {
    if (!isMonth(ym) || ym.slice(5) < '01' || ym.slice(5) > '12') { $('f-plan-err').textContent = 'Pick the month the plan starts.'; f.month.focus(); return; }
    if (ym > thisMonth()) { $('f-plan-err').textContent = 'Pick this month or an earlier one. For a plan that starts later, change it here once that month begins.'; f.month.focus(); return; }
  }
  const done = startDone;
  startDone = null;
  $('dlg-plan').close();
  if (done) done(f.scope.value === 'all' ? 'all' : ym);
});
$('dlg-plan').addEventListener('close', () => {
  if (!startDone || $('dlg-plan').open) return;
  const done = startDone;
  startDone = null;
  done(null);
});
// Save changed plan settings. -> the start month, 'all', or null if they cancelled and nothing was saved.
async function changePlan(next) {
  let start = 'all';
  if (samePlan({ ...db.settings, ...next }, db.settings)) Object.assign(db.settings, next);
  else {
    if (hasPast()) start = await askStart();
    if (!start) return null;
    setPlan(next, start === 'all' ? null : start);
  }
  save();
  return start;
}
function drawPast() {
  const past = db.settings.planPast;
  $('plan-past').hidden = !past.length;
  $('plan-past-list').replaceChildren(...past.map((p, i) => {
    const li = el('li');
    li.append(el('b', null, (i ? monthLabel(addMonths(past[i - 1].until, 1)) + ' To ' : 'Up To ') + monthLabel(p.until)), el('p', null, describePlan(p).replace(/^Your plan: /, '')));
    return li;
  }));
}
$('plan-past-clear').addEventListener('click', async () => {
  if (!(await ask('Use the plan you have now for every month? Your earlier plans are removed, and what past months should have paid is worked out again.', { ok: 'Use For Every Month', danger: true }))) return;
  setPlan({}, null);
  save();
  drawPast();
  $('plan-msg').classList.remove('err', 'wait');
  $('plan-msg').textContent = 'Done. Every month now uses this plan: ' + planShort() + '.';
});
$('plan-save').addEventListener('click', async () => {
  const msg = $('plan-msg');
  const { next, errs } = readPlan();
  if (errs.length) {
    showErrs(errs);
    msg.classList.remove('wait');
    msg.classList.add('err');
    msg.textContent = 'Not saved. ' + (errs.length === 1 ? 'Fix the box marked in red.' : 'Fix the ' + errs.length + ' boxes marked in red.');
    return;
  }
  const start = await changePlan(next);
  if (start) startSet({ plan: true });
  msg.classList.toggle('wait', !start);
  if (!start) { msg.textContent = 'Not saved. Tap Save Plan when you\'re ready.'; return; }
  renderSettings();
  msg.textContent = 'Saved: ' + planShort() + '.' + (start === 'all' ? ' Expected amounts were recalculated; what you were paid stays as you typed it.' : ' It starts ' + monthLabel(start) + '. Earlier months keep the plan they had.');
});
$('set-target').addEventListener('change', async (e) => {
  const v = numOrNull(e.target.value);
  await changePlan({ target: v != null && v > 0 ? v : null });
  drawPast();
  e.target.value = $('set-btarget').value = db.settings.target == null ? '' : db.settings.target;
  drawTiers();
});
$('set-fy').addEventListener('change', (e) => { const v = Number(e.target.value); if (v >= 1 && v <= 12) { db.settings.fyStart = v; save(); } });
$('set-stale').addEventListener('change', (e) => {
  const v = numOrNull(e.target.value);
  if (v && v >= 1 && v <= 365) { db.settings.staleDays = Math.round(v); save(); }
  e.target.value = db.settings.staleDays;
});
$('set-show-contact').addEventListener('change', (e) => { db.settings.showContact = e.target.checked; save(); });
$('set-show-hist').addEventListener('change', (e) => { db.settings.showHistory = e.target.checked; save(); });
$('set-show-sales').addEventListener('change', (e) => {
  db.settings.trackSales = e.target.checked;
  save();
  document.querySelector('.tabs button[data-view=sales]').hidden = !db.settings.trackSales;
});
function drawColors() {
  $('set-colors').replaceChildren(...Object.keys(COLORS).map((k) => {
    const b = el('button', 'swatch');
    b.type = 'button';
    b.setAttribute('aria-pressed', String(db.settings.color === k));
    const dot = el('i');
    dot.style.background = COLORS[k][0];
    b.append(dot, document.createTextNode(COLORS[k][2]));
    b.addEventListener('click', () => { db.settings.color = k; save(); applyColor(); drawColors(); });
    return b;
  }));
}
$('set-flag-c').addEventListener('change', (e) => { db.settings.flagContact = e.target.checked; save(); $('set-stale-f').hidden = !e.target.checked; });
$('set-flag-v').addEventListener('change', (e) => { db.settings.flagVisits = e.target.checked; save(); $('set-visit-f').hidden = !e.target.checked; });
$('set-visit').addEventListener('change', (e) => {
  const v = numOrNull(e.target.value);
  if (v && v >= 1 && v <= 365) { db.settings.visitDays = Math.round(v); save(); }
  e.target.value = db.settings.visitDays;
});
$('set-cur').addEventListener('change', (e) => { db.settings.currency = e.target.value === 'USD' ? 'USD' : 'CAD'; save(); });

const dMsg = (t, bad) => { const m = $('d-msg'); m.textContent = t; m.classList.toggle('err', !!bad); };
// Save Backup: on phones, the share menu (iCloud Drive, Google Drive, email). Everywhere else, or if sharing fails, a download.
let sharing = false;
async function saveBackup() {
  if (sharing) return;
  const name = 'book-of-mine-backup-' + todayStr() + '.json';
  const blob = new Blob([JSON.stringify(db)], { type: 'application/json' });
  const say = (t) => { dMsg(t); toast(t); }; // the message line can be off the screen
  let shared = false;
  if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare) {
    sharing = true;
    try {
      const file = new File([blob], name, { type: 'application/json' });
      if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); shared = true; }
    } catch (e) {
      if (e && e.name === 'AbortError') { say('Backup not saved.'); return; }
    } finally { sharing = false; }
  }
  if (!shared) {
    const a = el('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  try { localStorage.setItem(BAKKEY, todayStr()); localStorage.removeItem(BAKSNOOZE); } catch (e) { /* fine */ }
  if (db.accounts.length) startSet({ backup: true });
  render();
  say(shared ? 'Backup shared. Keep it somewhere that isn\'t only this phone.' : 'Backup saved to your downloads.');
}
$('d-export').addEventListener('click', saveBackup);
$('set-bak').addEventListener('change', (e) => { db.settings.backupEvery = e.target.value === '1' ? 1 : 7; save(); });
/* ---------- Spreadsheet export (.xlsx, opens in Excel and Google Sheets) ---------- */
const xmlEsc = (v) => String(v).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const colName = (i) => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
const xlDate = (iso) => { if (!iso) return null; const [y, m, d] = iso.split('-').map(Number); return (Date.UTC(y, m - 1, d || 1) - Date.UTC(1899, 11, 30)) / 864e5; };
// Cell styles in styles.xml: 1 header, 2 date, 3 money, 4 percent, 5 month
const XF = { h: 1, date: 2, money: 3, pct: 4, month: 5 };
function sheetXml(cols, rows) {
  const out = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'];
  cols.forEach((c, i) => out.push('<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + (c.w || 14) + '" customWidth="1"/>'));
  out.push('</cols><sheetData><row r="1">');
  cols.forEach((c, i) => out.push('<c r="' + colName(i) + '1" t="inlineStr" s="1"><is><t xml:space="preserve">' + xmlEsc(c.h) + '</t></is></c>'));
  out.push('</row>');
  rows.forEach((row, ri) => {
    const r = ri + 2;
    out.push('<row r="' + r + '">');
    row.forEach((v, i) => {
      if (v == null || v === '') return;
      const t = cols[i].t || 's';
      const ref = colName(i) + r;
      if (t === 's') { out.push('<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + xmlEsc(v) + '</t></is></c>'); return; }
      const n = t === 'date' || t === 'month' ? xlDate(v) : Number(v);
      if (n == null || !Number.isFinite(n)) return;
      out.push('<c r="' + ref + '"' + (XF[t] ? ' s="' + XF[t] + '"' : '') + '><v>' + n + '</v></c>');
    });
    out.push('</row>');
  });
  out.push('</sheetData></worksheet>');
  return out.join('');
}
const STYLES_XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
  + '<numFmts count="3"><numFmt numFmtId="164" formatCode="yyyy-mm-dd"/><numFmt numFmtId="165" formatCode="0.0%"/><numFmt numFmtId="166" formatCode="mmm yyyy"/></numFmts>'
  + '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>'
  + '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>'
  + '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
  + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
  + '<cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
  + '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>'
  + '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'
  + '<xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'
  + '<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'
  + '<xf numFmtId="166" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>'
  + '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
let crcTable = null;
function crc32(bytes) {
  if (!crcTable) { crcTable = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crcTable[n] = c >>> 0; } }
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
// Plain zip (stored, no compression): enough for a spreadsheet file.
function zipFiles(files) {
  const enc = new TextEncoder();
  const now = new Date();
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const parts = [], central = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0, true); h.setUint16(8, 0, true);
    h.setUint16(10, time, true); h.setUint16(12, date, true); h.setUint32(14, crc, true);
    h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
    parts.push(h.buffer, name, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0, true); c.setUint16(10, 0, true);
    c.setUint16(12, time, true); c.setUint16(14, date, true); c.setUint32(16, crc, true);
    c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true);
    c.setUint16(30, 0, true); c.setUint16(32, 0, true); c.setUint16(34, 0, true); c.setUint16(36, 0, true); c.setUint32(38, 0, true); c.setUint32(42, offset, true);
    central.push(c.buffer, name);
    offset += 30 + name.length + data.length;
  }
  const cdSize = central.reduce((s, p) => s + p.byteLength, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(4, 0, true); e.setUint16(6, 0, true);
  e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdSize, true); e.setUint32(16, offset, true); e.setUint16(20, 0, true);
  return new Blob([...parts, ...central, e.buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
function buildWorkbook() {
  const end = latestMonth();
  const byDate = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const zeros = drawZeros();
  const sheets = [
    { name: 'Accounts', cols: [{ h: 'Name', w: 28 }, { h: 'Type', w: 10 }, { h: 'Main Contact', w: 22 }, { h: 'Job', w: 18 }, { h: 'Phone', w: 16 }, { h: 'Email', w: 26 }, { h: 'Address', w: 32 }, { h: 'What They Do', w: 32 }, { h: 'What They Buy', w: 28 }, { h: 'Competitor Supplier', w: 24 }, { h: 'Last Contacted', t: 'date', w: 14 }, { h: 'Last Visit', t: 'date', w: 14 }, { h: 'Next Follow-Up', t: 'date', w: 14 }, { h: 'Follow-Up Type', w: 14 }, { h: 'Follow-Up About', w: 28 }, { h: 'GP Last 12 Months', t: 'money', w: 18 }, { h: 'Notes', w: 40 }],
      rows: db.accounts.slice().sort((a, b) => a.name.localeCompare(b.name)).map((a) => [a.name, a.kind, a.contact, a.role, a.phone, a.email, a.address, a.what, a.buys, a.supplier, a.last, lastVisit(a), a.next, a.next ? TYPE_WORD[a.nextType] : '', a.nextNote, gp12(a, end), a.notes]) },
    { name: 'Contacts', cols: [{ h: 'Account', w: 28 }, { h: 'Contact', w: 24 }, { h: 'Job', w: 20 }, { h: 'Phone', w: 16 }, { h: 'Email', w: 28 }, { h: 'Main Contact', w: 13 }],
      rows: db.accounts.slice().sort((a, b) => a.name.localeCompare(b.name)).flatMap((a) => [{ name: a.contact, role: a.role, phone: a.phone, email: a.email, main: true }, ...a.people].filter((p) => p.name || p.phone || p.email).map((p) => [a.name, p.name, p.role, p.phone, p.email, p.main ? 'Yes' : ''])) },
    { name: 'Sales', cols: [{ h: 'Date', t: 'date', w: 12 }, { h: 'Customer', w: 28 }, { h: 'Product Type', w: 20 }, { h: 'Sale', t: 'money', w: 14 }, { h: 'GP', t: 'money', w: 14 }, { h: 'GP %', t: 'pct', w: 9 }, { h: 'PO Or Note', w: 24 }],
      rows: db.orders.slice().sort((x, y) => byDate(x.d, y.d)).map((o) => [o.d, acctName(o.acct), o.product, o.sale, o.gp, o.sale && o.gp != null ? o.gp / o.sale : null, o.note]) },
    { name: 'Commission', cols: [{ h: 'Month', t: 'month', w: 12 }, { h: 'Sales', t: 'money', w: 14 }, { h: 'GP', t: 'money', w: 14 }, { h: 'GP %', t: 'pct', w: 9 }, { h: 'Expected', t: 'money', w: 14 }, { h: 'Paid', t: 'money', w: 14 }, { h: 'Paid Minus Expected', t: 'money', w: 20 }, { h: 'Bonus Or Spiff', t: 'money', w: 16 }, { h: 'Base Pay', t: 'money', w: 12 }, { h: 'Total Pay', t: 'money', w: 14 }, { h: 'Notes', w: 32 }],
      rows: allMonths().map((m) => { const z = zeros.get(m.month); const e = z ? z.r.pay : expected(m); const a = actual(m); const p = gpPct(m); const bp = basePay(planAt(m.month)); return [m.month, m.sales, m.gp, p != null ? p / 100 : null, e, m.paid, m.paid != null && e != null ? m.paid - e : null, m.bonus, bp || null, a != null ? a + bp : null, [m.notes, loggedNote(m), z ? drawNote(z) : '', m.noGp ? missingGp(m.noGp, m.month) : ''].filter(Boolean).join(' · ')]; })
        .concat([...zeros.values()].filter((x) => x.gap).map((x) => [x.month, null, null, null, x.r.pay, null, null, null, basePay(planAt(x.month)) || null, null, drawNote(x)])).sort((x, y) => byDate(x[0], y[0])) },
    { name: 'Sales By Account', cols: [{ h: 'Month', t: 'month', w: 12 }, { h: 'Account', w: 28 }, { h: 'Sales', t: 'money', w: 14 }, { h: 'GP', t: 'money', w: 14 }, { h: 'From', w: 14 }],
      rows: db.accounts.flatMap((a) => acctMonths(a).map((x) => [x.month, a.name, x.sales, x.gp, x.src === 'orders' ? 'Sales tab' : 'Typed in'])).sort((x, y) => byDate(x[0], y[0]) || x[1].localeCompare(y[1])) },
    { name: 'History', cols: [{ h: 'Date', t: 'date', w: 12 }, { h: 'Type', w: 10 }, { h: 'Account', w: 28 }, { h: 'Note', w: 60 }],
      rows: db.accounts.flatMap((a) => a.log.map((l) => [l.d, TYPE_WORD[l.type], a.name, l.note])).sort((x, y) => byDate(x[0], y[0])) }
  ];
  const files = [
    { name: '[Content_Types].xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
      + sheets.map((s, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>' },
    { name: '_rels/.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
    { name: 'xl/workbook.xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'
      + sheets.map((s, i) => '<sheet name="' + xmlEsc(s.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets></workbook>' },
    { name: 'xl/_rels/workbook.xml.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + sheets.map((s, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('')
      + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
    { name: 'xl/styles.xml', text: STYLES_XML },
    ...sheets.map((s, i) => ({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', text: sheetXml(s.cols, s.rows) }))
  ];
  return zipFiles(files);
}
$('d-xlsx').addEventListener('click', () => {
  if (!db.accounts.length && !allMonths().length) { dMsg('Nothing to export yet.'); return; }
  const blob = buildWorkbook();
  const a = el('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'book-of-mine-' + todayStr() + '.xlsx';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  dMsg('Spreadsheet saved to your downloads.');
});
$('d-import').addEventListener('change', (e) => {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (file.size > 40 * 1024 * 1024) { dMsg('That file is too big to be a Book Of Mine backup.', true); return; }
  file.text().then(async (txt) => {
    let data;
    try { data = JSON.parse(txt); } catch (err) { dMsg('That file isn\'t a Book Of Mine backup.', true); return; }
    if (!isBackup(data)) { dMsg('That file isn\'t a Book Of Mine backup, so nothing was changed.', true); return; }
    const next = clean(data);
    const held = heldRaw;
    if (!(await ask('Replace what\'s here with ' + next.accounts.length + ' accounts and ' + next.months.length + ' months from the backup?', { ok: 'Restore', danger: true })) || !(await letGo())) return;
    // Check it fits before letting go of what's here. A failed write leaves the saved data as it was.
    try { localStorage.setItem(KEY, JSON.stringify(next)); }
    catch (err) { heldRaw = held; dMsg('There isn\'t enough room on this device for that backup, so nothing was changed.', true); return; }
    db = next;
    startSet({ off: true });
    save();
    renderSettings();
    dMsg('Backup restored.' + rescueKept());
  }).catch(() => dMsg('Book Of Mine couldn\'t read that file.', true));
});
// ---- Import accounts from a spreadsheet (v19) ----
// CSV / TSV parser: quotes, commas or newlines inside quotes, BOM, ; or tab separators.
function parseCSV(txt) {
  txt = txt.replace(/^﻿/, '');
  const first = txt.split(/\r?\n/, 1)[0] || '';
  const cnt = (ch) => first.split(ch).length - 1;
  const sep = cnt('\t') > cnt(',') && cnt('\t') >= cnt(';') ? '\t' : cnt(';') > cnt(',') ? ';' : ',';
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) {
      if (c === '"') { if (txt[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"' && cell === '') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && txt[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
// Excel on Windows can save a CSV in its older encoding, which broke accented letters (v35).
async function csvText(file) {
  const b = await file.arrayBuffer();
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); }
  catch (e) { return new TextDecoder('windows-1252').decode(b); }
}
// Minimal .xlsx reader: unzip with the browser's own DecompressionStream, read the first sheet.
async function readXLSX(buf) {
  const dv = new DataView(buf), u8 = new Uint8Array(buf);
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('zip');
  const files = {};
  let p = dv.getUint32(eocd + 16, true);
  const n = dv.getUint16(eocd + 10, true);
  for (let k = 0; k < n; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('zip');
    const method = dv.getUint16(p + 10, true), size = dv.getUint32(p + 20, true);
    const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
    const off = dv.getUint32(p + 42, true);
    files[new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl))] = { method, size, off };
    p += 46 + nl + xl + cl;
  }
  const read = async (name) => {
    const f = files[name];
    if (!f) return null;
    const s = f.off + 30 + dv.getUint16(f.off + 26, true) + dv.getUint16(f.off + 28, true);
    const data = u8.subarray(s, s + f.size);
    if (f.method === 0) return new TextDecoder().decode(data);
    if (f.method !== 8) throw new Error('zip');
    return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  };
  const xml = (t) => new DOMParser().parseFromString(t, 'application/xml');
  const tags = (d, t) => Array.from(d.getElementsByTagNameNS('*', t));
  let sheet = 'xl/worksheets/sheet1.xml';
  const wb = await read('xl/workbook.xml'), rels = await read('xl/_rels/workbook.xml.rels');
  if (wb && rels) {
    const s1 = tags(xml(wb), 'sheet')[0];
    const rid = s1 && (s1.getAttribute('r:id') || s1.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'));
    const rel = tags(xml(rels), 'Relationship').find((r) => r.getAttribute('Id') === rid);
    if (rel) { const t = rel.getAttribute('Target'); sheet = t.startsWith('/') ? t.slice(1) : 'xl/' + t.replace(/^\.\//, ''); }
  }
  const sst = await read('xl/sharedStrings.xml');
  const shared = sst ? tags(xml(sst), 'si').map((si) => tags(si, 't').filter((t) => t.parentNode.localName !== 'rPh').map((t) => t.textContent).join('')) : [];
  const sx = await read(sheet);
  if (!sx) throw new Error('sheet');
  const colNum = (ref) => { let c = 0; for (const ch of ref.replace(/\d+/g, '')) c = c * 26 + ch.charCodeAt(0) - 64; return c - 1; };
  const rows = [];
  tags(xml(sx), 'row').forEach((r, ri) => {
    const idx = Number(r.getAttribute('r')) - 1;
    const out = [];
    tags(r, 'c').forEach((c, ci) => {
      const ref = c.getAttribute('r');
      const col = ref ? colNum(ref) : ci;
      const t = c.getAttribute('t'), v = tags(c, 'v')[0];
      let val = '';
      if (t === 's') val = shared[Number(v && v.textContent)] || '';
      else if (t === 'inlineStr') val = tags(c, 't').map((x) => x.textContent).join('');
      else val = v ? v.textContent : '';
      out[col] = val;
    });
    rows[idx >= 0 ? idx : ri] = Array.from(out, (x) => x || '');
  });
  return Array.from(rows, (x) => x || []);
}

const IMP_FIELDS = [
  ['name', 'Company', ['accountname', 'company', 'companyname', 'account', 'customer', 'customername', 'business', 'businessname', 'organization', 'organisation', 'organizationname', 'client', 'clientname', 'name']],
  ['contact', 'Contact Or First Name', ['contactname', 'fullname', 'contact', 'primarycontact', 'contactperson', 'firstname', 'first']],
  ['contact2', 'Last Name', ['lastname', 'surname', 'last']],
  ['role', 'Job Title', ['jobtitle', 'title', 'contacttitle', 'job', 'position', 'role', 'contactrole']],
  ['phone', 'Phone', ['phone', 'businessphone', 'mainphone', 'workphone', 'telephone', 'tel', 'phonenumber', 'mobile', 'mobilephone', 'cell', 'cellphone']],
  ['email', 'Email', ['email', 'emailaddress', 'workemail', 'businessemail']],
  ['street', 'Street Address', ['billingstreet', 'street', 'address', 'streetaddress', 'address1', 'addressline1', 'mailingstreet', 'shippingstreet', 'billingaddress', 'mailingaddress']],
  ['city', 'City', ['billingcity', 'city', 'mailingcity', 'shippingcity', 'town']],
  ['prov', 'Province / State', ['billingstateprovince', 'billingprovince', 'billingstate', 'province', 'stateprovince', 'state', 'mailingstateprovince', 'mailingstate', 'shippingstateprovince', 'region']],
  ['postal', 'Postal Code', ['billingzippostalcode', 'billingpostalcode', 'billingzip', 'postalcode', 'zippostalcode', 'zip', 'zipcode', 'postcode', 'mailingzippostalcode', 'shippingzippostalcode']],
  ['what', 'What They Do', ['industry', 'whattheydo', 'businesstype', 'sector', 'accounttype']],
  ['buys', 'What They Buy', ['whattheybuy', 'products', 'productinterest', 'buys']],
  ['notes', 'Notes', ['description', 'notes', 'note', 'comments', 'comment', 'accountdescription']],
  ['last', 'Last Contact Date', ['lastactivity', 'lastactivitydate', 'lastcontact', 'lastcontacted', 'lastcontactdate', 'lastvisit']]
];
const impNorm = (h) => String(h).toLowerCase().replace(/[^a-z0-9]/g, '');
function impGuess(headers) {
  const norm = headers.map(impNorm), used = new Set(), map = {};
  for (const [k, , cands] of IMP_FIELDS) {
    for (const c of cands) { const i = norm.findIndex((h, j) => h === c && !used.has(j)); if (i >= 0) { map[k] = i; used.add(i); break; } }
  }
  const loose = { phone: 'phone', email: 'email', name: 'company' };
  for (const k in loose) if (map[k] == null) { const i = norm.findIndex((h, j) => h.includes(loose[k]) && !used.has(j)); if (i >= 0) { map[k] = i; used.add(i); } }
  return map;
}
// Dates: only ones that can't be misread (2026-03-04, an Excel day number, or 25/03/2026 where one side is over 12).
function impDate(v) {
  v = String(v || '').trim();
  if (!v) return '';
  let m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  let y, mo, d;
  if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; }
  else if (/^\d{5}(\.\d+)?$/.test(v)) {
    const dt = new Date(Date.UTC(1899, 11, 30) + Math.floor(+v) * 864e5);
    y = dt.getUTCFullYear(); mo = dt.getUTCMonth() + 1; d = dt.getUTCDate();
  } else if ((m = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/))) {
    const a = +m[1], b = +m[2];
    if (a > 12 && b <= 12) { d = a; mo = b; } else if (b > 12 && a <= 12) { mo = a; d = b; } else return '';
    y = +m[3];
  } else return '';
  if (y < 1990 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) return '';
  const s = y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
  return s <= todayStr() ? s : '';
}

let imp = null; // { headers, rows, file }
function impBuild() {
  const f = $('f-imp'), map = {};
  for (const [k] of IMP_FIELDS) { const v = f.elements['m-' + k].value; if (v !== '') map[k] = Number(v); }
  const kind = f.elements.kind.value === 'Prospect' ? 'Prospect' : 'Account';
  const skip = f.elements.skip.checked;
  const have = new Set(db.accounts.map((a) => a.name.toLowerCase()));
  const get = (r, k) => (map[k] == null ? '' : String(r[map[k]] == null ? '' : r[map[k]]).trim());
  const byName = new Map(), res = { add: [], dupes: 0, noName: 0, merged: 0, repeat: 0 };
  for (const r of imp.rows) {
    const name = get(r, 'name');
    if (!name) { res.noName++; continue; }
    const key = name.toLowerCase();
    if (skip && have.has(key)) { res.dupes++; continue; }
    const contact = [get(r, 'contact'), get(r, 'contact2')].filter(Boolean).join(' ');
    const role = get(r, 'role'), phone = get(r, 'phone'), email = get(r, 'email');
    if (byName.has(key)) {
      // Same company again (a contacts export): another contact (v43). The first person found is the main one.
      const a = byName.get(key);
      if (!contact && !phone && !email) { res.repeat++; continue; }
      const same = (p) => [p.name, p.phone, p.email].join('\n').toLowerCase() === [contact, phone, email].join('\n').toLowerCase();
      if (same({ name: a.contact, phone: a.phone, email: a.email }) || a.people.some(same)) { res.repeat++; continue; }
      if (!a.contact && !a.phone && !a.email) Object.assign(a, { contact, role, phone, email });
      else if (a.people.length < MAX_PEOPLE) a.people.push({ name: contact, role, phone, email });
      else a.notes = (a.notes ? a.notes + '\n' : '') + 'Also: ' + [contact, role, phone, email].filter(Boolean).join(', ');
      res.merged++;
      continue;
    }
    const cityLine = [get(r, 'city'), [get(r, 'prov'), get(r, 'postal')].filter(Boolean).join(' ')].filter(Boolean).join(', ');
    const a = {
      kind, name, contact, role, phone, email, people: [],
      address: [get(r, 'street').replace(/\s*\n\s*/g, ', '), cityLine].filter(Boolean).join(', '),
      what: get(r, 'what'), buys: get(r, 'buys'), notes: get(r, 'notes'), last: impDate(get(r, 'last')), added: todayStr()
    };
    byName.set(key, a);
    res.add.push(a);
  }
  return res;
}
function impPreview() {
  const word = $('f-imp').elements.kind.value === 'Prospect' ? 'prospect' : 'account';
  if ($('f-imp').elements['m-name'].value === '') {
    $('imp-sum').textContent = 'Pick which column has the company name.';
    $('imp-sample').replaceChildren();
    $('imp-go').textContent = 'Import';
    $('imp-go').setAttribute('aria-disabled', 'true');
    return;
  }
  const r = impBuild();
  const bits = [plural(r.add.length, 'new ' + word)];
  if (r.dupes) bits.push(plural(r.dupes, 'company') + ' you already have, skipped');
  if (r.merged) bits.push(plural(r.merged, 'more contact') + ' at those companies');
  if (r.repeat) bits.push(plural(r.repeat, 'repeated row') + ', skipped');
  if (r.noName) bits.push(plural(r.noName, 'row') + ' with no company name, skipped');
  $('imp-sum').textContent = bits.join(' · ');
  $('imp-sample').replaceChildren(...r.add.slice(0, 4).map((a) => el('li', null, [a.name, a.contact, a.phone || a.email, a.address].filter(Boolean).join(' · '))));
  if (r.add.length > 4) $('imp-sample').append(el('li', 'muted', 'and ' + (r.add.length - 4) + ' more'));
  $('imp-go').textContent = r.add.length ? 'Add ' + plural(r.add.length, word) : 'Nothing To Add';
  $('imp-go').setAttribute('aria-disabled', r.add.length ? 'false' : 'true');
}
function impOpen(rows, fileName) {
  rows = rows.filter((r) => r.some((c) => String(c).trim()));
  const hi = rows.findIndex((r) => r.filter((c) => String(c).trim()).length >= 1);
  if (hi < 0 || rows.length - hi < 2) { dMsg('That file has no rows to import.', true); return; }
  const headers = rows[hi].map((h, i) => String(h).trim() || 'Column ' + (i + 1));
  imp = { headers, rows: rows.slice(hi + 1).slice(0, 5000), file: fileName };
  const guess = impGuess(headers);
  const box = $('imp-map');
  box.replaceChildren();
  for (const [k, label] of IMP_FIELDS) {
    const sel = document.createElement('select');
    sel.name = 'm-' + k;
    sel.append(new Option('Not used', ''));
    headers.forEach((h, i) => sel.append(new Option(h, String(i))));
    sel.value = guess[k] != null ? String(guess[k]) : '';
    const lab = el('label', 'field');
    lab.append(el('span', null, label), sel);
    box.append(lab);
  }
  $('f-imp').elements.kind.value = 'Account';
  $('f-imp').elements.skip.checked = true;
  $('imp-file').textContent = fileName + ' · ' + plural(imp.rows.length, 'row');
  $('imp-err').textContent = '';
  impPreview();
  $('dlg-imp').showModal();
}
$('d-imp').addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (file.size > 15 * 1024 * 1024) { dMsg('That file is too big. Export just your accounts or contacts and try again.', true); return; }
  const nm = file.name.toLowerCase();
  try {
    if (nm.endsWith('.xls')) { dMsg('That\'s an old Excel file. Open it in Excel and save it as .xlsx or .csv, then try again.', true); return; }
    if (nm.endsWith('.xlsx') || nm.endsWith('.xlsm')) impOpen(await readXLSX(await file.arrayBuffer()), file.name);
    else impOpen(parseCSV(await csvText(file)), file.name);
  } catch (err) {
    dMsg('Book Of Mine couldn\'t read that file. Save it as .csv or .xlsx and try again.', true);
  }
});
$('f-imp').addEventListener('change', impPreview);
$('f-imp').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!imp || $('imp-go').getAttribute('aria-disabled') === 'true') return;
  const r = impBuild();
  const room = 5000 - db.accounts.length;
  if (r.add.length > room) { $('imp-err').textContent = 'Book Of Mine holds up to 5,000 accounts. You have room for ' + Math.max(0, room) + ' more.'; return; }
  const recs = clean({ accounts: r.add.map((a) => ({ ...a, id: uid(), log: [], sales: [] })) }).accounts;
  db.accounts.push(...recs);
  save();
  $('dlg-imp').close();
  imp = null;
  const word = recs[0] && recs[0].kind === 'Prospect' ? 'prospect' : 'account';
  dMsg('Added ' + plural(recs.length, word) + '. Find them on the Accounts tab.');
  render();
});
$('dlg-imp').addEventListener('close', () => { imp = null; });

$('d-sample').addEventListener('click', async () => {
  const has = db.accounts.length || db.months.length;
  if (has && !(await ask('This replaces everything here with made-up sample data. Save a backup first if you want to keep yours.', { ok: 'Load Sample Data', danger: true }))) return;
  if (!(await letGo())) return;
  db = sampleData();
  startSet({ off: true }); // Clear or Erase brings the list back for your own book
  save();
  renderSettings();
  dMsg('Sample data loaded. Have a look at Accounts and Commission.');
});
$('d-clear').addEventListener('click', async () => {
  const n = db.accounts.length, o = db.orders.length, m = db.months.length;
  if (!n && !o && !m) { dMsg('Nothing to clear.'); return; }
  const t = await ask('This deletes ' + plural(n, 'account') + ' and prospects, ' + plural(o, 'sale') + ' and ' + plural(m, 'month') + ' on this device. Your plan, product types and colour stay. Save a backup first if you might want them back. Your daily copies are kept.', { word: 'CLEAR', ok: 'Clear', danger: true });
  if (!t || !(await letGo())) return;
  db.accounts = [];
  db.orders = [];
  db.quotes = [];
  db.months = [];
  db.settings.planPast = [];
  startSet(null);
  save();
  renderSettings();
  dMsg('Accounts, prospects, sales and months cleared. Your settings are kept.' + rescueKept());
});
$('d-erase').addEventListener('click', async () => {
  const t = await ask('This deletes every account, sale and month AND resets your plan and settings on this device. Your daily copies go too.' + (heldRaw != null || rescued().length ? ' The saved data Book Of Mine couldn\'t read goes too, so download it from Today first if you want it.' : ''), { word: 'ERASE', ok: 'Erase Everything', danger: true });
  if (!t) return;
  rescueDrop();
  const gone = await daysDrop();
  startSet(null);
  // The privacy page says this removes everything, so a new localStorage key has to be added here too.
  for (const k of [UIKEY, TOURKEY, CHKKEY, NOTEKEY, BAKKEY, BAKSNOOZE, TALKKEY]) { try { localStorage.removeItem(k); } catch (e) { /* storage is off */ } }
  talkOk = false;
  ui = { charts: {} };
  applyCharts();
  db = clean(null);
  save();
  renderSettings();
  dMsg(gone ? 'Everything erased, daily copies too.' : 'Your book is erased, but the daily copies couldn\'t be deleted. Tap Delete Daily Copies to try again.', !gone);
});

/* ---------- Sample data (made up) ---------- */
function sampleData() {
  const ago = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return dayStr(d); };
  let nPh = 0;
  const A = (kind, name, who, what, buys, supplier, days, notes, next, nextNote, log) => { const [, contact, role] = who.match(/^(.*?)(?: \((.*)\))?$/); return {
    id: uid(), kind, name, contact, role: role || '', people: [], phone: '(555) 010-' + (1000 + 11 * ++nPh), email: contact.split(' ')[0].toLowerCase() + '@example.com', what, buys, supplier, last: days == null ? '' : ago(days), notes: notes || '',
    next: next == null ? '' : ago(-next), nextNote: nextNote || '', nextType: 'call', visitEvery: null,
    log: (log || []).map(([d, note, type]) => ({ d: ago(d), note, type: type || 'call' })), sales: []
  }; };
  const accounts = [
    A('Account', 'Northline Mechanical', 'Dave R. (Purchasing)', 'Commercial HVAC contractor, about 20 techs', 'Wire, disconnects, breakers', 'Big-box store (small orders)', 3, 'Orders every Monday. Wants pricing by Friday.', 4, 'Send pricing on the rooftop units job', [[40, 'Walked the shop with Dave, met the new estimator', 'visit'], [30, 'Quoted disconnects, won it'], [3, 'Asked for rooftop unit job pricing']]),
    A('Account', 'Brightway Electric', 'Sam K. (Owner)', 'Residential and small commercial electrician', 'Lighting, panels, boxes', 'None', 19, 'Quiet lately.', -2, 'Ask about the new subdivision job', [[19, 'Said business is slow until spring']]),
    A('Account', 'Maple Ridge Builders', 'Priya S. (Site Super)', 'Townhouse builder', 'Rough-in material by the job', 'Splits jobs with a national distributor', 9, '', null, '', [[9, 'Dropped off catalogue at site trailer', 'visit']]),
    A('Account', 'Harbourview Property Mgmt', 'Tom L.', 'Manages 14 apartment buildings', 'LED retrofit, emergency lighting', 'None', 33, 'Budget resets in January.', 0, 'Call about January retrofit budget'),
    A('Prospect', 'Summit Controls', 'Unknown', 'Industrial controls panel shop', 'Terminals, enclosures, wire', 'A national distributor', null, 'Drove past, big shop. Find the buyer.', 6, 'Walk in, find the buyer'),
    A('Prospect', 'Greenleaf Solar', 'Ana M.', 'Solar installer', 'PV wire, breakers, racking hardware', 'Online', 12)
  ];
  // Fill out to 30 accounts and 20 prospects. Seeded, so every load gives the same made-up book.
  let seed = 20261216;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const TRADES = [
    { sfx: ['Mechanical', 'HVAC', 'Heating & Cooling'], what: 'Commercial HVAC contractor', buys: 'Wire, disconnects, controls', prods: ['Wire', 'Disconnects', 'Controls', 'Breakers'] },
    { sfx: ['Electric', 'Electrical', 'Power Services'], what: 'Electrical contractor', buys: 'Lighting, panels, boxes, wire', prods: ['Lighting', 'Panels', 'Boxes', 'Wire'] },
    { sfx: ['Builders', 'Homes', 'Construction'], what: 'Builder', buys: 'Rough-in material by the job', prods: ['Rough-in', 'Boxes', 'Wire'] },
    { sfx: ['Property Mgmt', 'Properties', 'Facilities'], what: 'Property manager', buys: 'LED retrofit, emergency lighting', prods: ['LED retrofit', 'Emergency lighting', 'Lamps'] },
    { sfx: ['Industrial', 'Manufacturing', 'Plastics'], what: 'Plant maintenance', buys: 'Motors, starters, VFDs', prods: ['Motors', 'Starters', 'VFDs'] },
    { sfx: ['Solar', 'Energy'], what: 'Solar installer', buys: 'PV wire, breakers, racking hardware', prods: ['PV wire', 'Breakers', 'Racking'] },
    { sfx: ['Signs', 'Sign Co.'], what: 'Sign shop', buys: 'LED modules, power supplies', prods: ['LED modules', 'Power supplies'] },
    { sfx: ['Controls', 'Automation'], what: 'Controls panel shop', buys: 'Terminals, enclosures, PLC parts', prods: ['Terminals', 'Enclosures', 'PLC parts'] }
  ];
  const PRE = ['Ironwood', 'Lakeshore', 'Bluewater', 'Cedar Point', 'Northgate', 'Riverbend', 'Stonebridge', 'Fairview', 'Kingsway', 'Oakridge', 'Pinecrest', 'Westbrook', 'Silverline', 'Redstone', 'Highland', 'Eastview', 'Trillium', 'Granite', 'Copperfield', 'Birchmount', 'Summerhill', 'Ashford', 'Wellington', 'Crestview', 'Hillcrest', 'Bayside', 'Elmwood', 'Glenview', 'Rockport', 'Sterling', 'Meadowvale', 'Brookside', 'Thornhill', 'Clearwater', 'Falcon', 'Victoria', 'Lighthouse', 'Keystone', 'Harvest', 'Centennial', 'Woodbine', 'Morningside', 'Parkview', 'Sandalwood', 'Heritage', 'Kensington', 'Dufferin', 'Rosedale', 'Algonquin', 'Muskoka'];
  const FIRST = ['Mike', 'Jen', 'Raj', 'Lisa', 'Carlos', 'Emma', 'Kevin', 'Aisha', 'Paul', 'Nina', 'Greg', 'Sofia', 'Dan', 'Mei', 'Steve', 'Olivia', 'Marco', 'Hannah', 'Tariq', 'Rachel', 'Luc', 'Grace', 'Ben', 'Fatima', 'Chris', 'Laura', 'Amir', 'Julie', 'Owen', 'Kim'];
  const ROLE = ['Purchasing', 'Owner', 'Project Manager', 'Estimator', 'Site Super', 'Maintenance', 'Operations', 'Foreman'];
  const STREET = ['Dundas St W', 'Bloor St W', 'Eglinton Ave E', 'Lakeshore Blvd W', 'Steeles Ave W', 'Hurontario St', 'Queen St E', 'King St E', 'Kennedy Rd', 'Warden Ave', 'Dixie Rd', 'Weston Rd', 'Jane St', 'Finch Ave W', 'Sheppard Ave E', 'Highway 7', 'Main St N', 'Brant St'];
  const CITY = ['Toronto', 'Mississauga', 'Brampton', 'Vaughan', 'Markham', 'Oakville', 'Burlington', 'Hamilton', 'Pickering', 'Oshawa'];
  const COMP = ['A national distributor', 'Big-box store', 'Online', 'Local supply house', 'Splits with a national distributor', 'None'];
  const NOTES = ['Pays on time.', 'Wants quotes by email.', 'Busy season is spring.', 'Likes a visit before big jobs.', 'Price shopper, watch margin.', 'Prefers early morning calls.', '', '', ''];
  const CALL = ['Checked in, nothing new', 'Quoted the next job', 'Followed up on the quote', 'Asked about delivery times', 'Sent the new price list', 'Talked about spring work', 'Left a voicemail'];
  const VISIT = ['Dropped off samples', 'Walked the shop', 'Met the new buyer', 'Coffee with the owner', 'Site walk on the new job'];
  const used = new Set(accounts.map((a) => a.name));
  const makeOne = (kind) => {
    const tr = pick(TRADES);
    let name;
    do { name = pick(PRE) + ' ' + pick(tr.sfx); } while (used.has(name));
    used.add(name);
    const first = pick(FIRST);
    const contact = first + ' ' + String.fromCharCode(65 + Math.floor(rnd() * 26)) + '. (' + pick(ROLE) + ')';
    const log = [];
    const n = kind === 'Account' ? 5 + Math.floor(rnd() * 8) : Math.floor(rnd() * 4);
    for (let k = 0; k < n; k++) {
      // First touch is recent-ish; the rest are spread over the past year (prospects: past 4 months).
      const d = k === 0 ? 1 + Math.floor(rnd() * (kind === 'Account' ? 70 : 45)) : 1 + Math.floor(rnd() * (kind === 'Account' ? 365 : 120));
      const r = rnd();
      const type = r < 0.55 ? 'call' : r < 0.8 ? 'visit' : r < 0.9 ? 'email' : 'text';
      log.push([d, type === 'visit' ? pick(VISIT) : type === 'call' ? pick(CALL) : type === 'email' ? 'Emailed' : 'Texted', type]);
    }
    const last = log.length ? Math.min(...log.map((x) => x[0])) : null;
    const hasNext = rnd() < (kind === 'Account' ? 0.3 : 0.45);
    const nx = hasNext ? Math.floor(rnd() * 18) - 3 : null;
    const a = A(kind, name, contact, tr.what + (kind === 'Account' ? ', ' + (5 + Math.floor(rnd() * 40)) + ' staff' : ''), tr.buys, pick(COMP), last, pick(NOTES), nx,
      hasNext ? pick(kind === 'Account' ? ['Follow up on the quote', 'Check on the next job', 'Ask about spring work', 'Bring the new catalogue'] : ['Book a first meeting', 'Find the buyer', 'Send a line card', 'Drop in with samples']) : '', log);
    if (hasNext && rnd() < 0.4) a.nextType = 'visit';
    a.address = (100 + Math.floor(rnd() * 8900)) + ' ' + pick(STREET) + ', ' + pick(CITY) + ', ON';
    a.trade = tr;
    if (kind === 'Account' && rnd() < 0.15) a.visitEvery = pick([14, 21, 60]);
    return a;
  };
  accounts[0].people.push({ id: uid(), name: 'Renee B.', role: 'Owner', phone: '(555) 010-2001', email: 'renee@example.com' }, { id: uid(), name: 'Marcus T.', role: 'Site Super', phone: '(555) 010-2002', email: '' });
  while (accounts.filter((a) => a.kind === 'Account').length < 30) accounts.push(makeOne('Account'));
  while (accounts.filter((a) => a.kind === 'Prospect').length < 20) accounts.push(makeOne('Prospect'));

  const back = [];
  for (let i = 11; i >= 0; i--) back.push(addMonths(thisMonth(), -i));
  const sales = [52000, 49000, 57000, 61000, 58000, 72000, 69000, 80000, 77000, 91000, 86000, 94000];
  const gpp = [0.2, 0.18, 0.19, 0.19, 0.21, 0.2, 0.22, 0.23, 0.21, 0.24, 0.25, 0.24];
  const settings = { basis: 'gp', tiers: [{ from: 0, rate: 5 }, { from: 20, rate: 6 }, { from: 25, rate: 7 }], staleDays: 14, currency: db.settings.currency, target: 20000, fyStart: 1 };
  const tmp = clean({ settings });
  db = tmp; // so expected() uses the sample plan below
  const months = back.map((m, i) => {
    const row = { month: m, sales: sales[i], gp: Math.round(sales[i] * gpp[i]), notes: i === 9 ? 'Northline big order' : i === 7 ? 'Lighting spiff' : '' };
    if (i === 7) row.bonus = 250;
    // Paid for every month but the newest; one month was short.
    if (i < back.length - 1) { const e = expected(row); row.paid = Math.round((i === 8 ? e - 85 : e) * 100) / 100; }
    return row;
  });
  // Split each month's GP across the 30 accounts (made up). A few big ones, a long tail.
  // Brightway fades, two others fade, two are new in the last 4 months. About 92% of GP gets entered by account.
  const accs = accounts.filter((a) => a.kind === 'Account');
  const base = accs.map((a, k) => (k < 4 ? 0 : 0.004 + Math.pow(rnd(), 2.2) * 0.07));
  const fading = new Set([accs[6], accs[11]]);
  const fresh = new Set([accs[9], accs[17]]);
  back.forEach((m, i) => {
    const fixed = [0.13, 0.12 - i * 0.008, 0.07, 0.04 + i * 0.004];
    const rest = accs.map((a, k) => {
      if (k < 4) return 0;
      if (fresh.has(a) && i < 8) return 0;
      let w = base[k] * (0.85 + rnd() * 0.3);
      if (fading.has(a)) w *= Math.max(0.2, 1 - i * 0.075);
      return w;
    });
    const restSum = rest.reduce((t, x) => t + x, 0);
    const restShare = 0.92 - fixed.reduce((t, x) => t + x, 0);
    accs.forEach((a, k) => {
      const sh = k < 4 ? fixed[k] : (rest[k] / restSum) * restShare;
      if (!sh) return;
      const g = Math.round(months[i].gp * sh);
      if (g < 1) return;
      const gpRate = gpp[i] * (k < 4 ? 1 : 0.85 + rnd() * 0.3);
      a.sales.push({ month: m, sales: Math.round(g / gpRate), gp: g });
    });
  });
  // Every month as individual sales (Sales tab) instead of one total per account.
  const prods = { 'Northline Mechanical': ['Wire', 'Disconnects', 'Breakers'], 'Brightway Electric': ['Lighting', 'Panels'], 'Maple Ridge Builders': ['Rough-in', 'Boxes', 'Wire'], 'Harbourview Property Mgmt': ['LED retrofit', 'Emergency lighting'] };
  const orders = [];
  const today = new Date().getDate();
  const nowYm = thisMonth();
  accounts.forEach((a) => a.sales.splice(0).forEach((x) => {
    const ym = x.month;
    const list = prods[a.name] || (a.trade ? a.trade.prods.slice(0, x.sales > 4000 ? 3 : x.sales > 1500 ? 2 : 1) : ['Material']);
    list.forEach((prod, j) => {
      const isLast = j === list.length - 1;
      const sale = isLast ? x.sales - Math.round(x.sales / list.length) * j : Math.round(x.sales / list.length);
      const gp = isLast ? x.gp - Math.round(x.gp / list.length) * j : Math.round(x.gp / list.length);
      const day = 1 + Math.floor(rnd() * 28);
      orders.push({ id: uid(), acct: a.id, d: ym + '-' + pad(ym === nowYm ? ((day - 1) % today) + 1 : day), product: prod, sale, gp, note: rnd() < 0.4 ? 'PO ' + (4100 + orders.length) : '' });
    });
  }));
  // Made-up addresses on real streets for the four main accounts.
  ['100 Queen St W, Toronto, ON', '50 Bay St, Toronto, ON', '1 Yonge St, Toronto, ON', '200 Front St W, Toronto, ON', '2500 Dixie Rd, Mississauga, ON', '400 Steeles Ave W, Vaughan, ON']
    .forEach((ad, i) => { if (accounts[i]) accounts[i].address = ad; });
  accounts.forEach((a) => { delete a.trade; });
  // Brightway gets a shorter visit cycle.
  accounts[1].visitEvery = 14;
  [accs[9], accs[17]].forEach((a) => { a.rate = 10; a.rateUntil = addMonths(thisMonth(), 6); });
  const quotes = [[0, 'Rooftop units, 3 x 10 ton', 48500, 4], [3, 'LED retrofit, warehouse', 12800, 11], [6, 'Panel upgrade, 400 A', 9200, 19], [9, 'Boiler replacement', 31000, 26], [12, 'Site lighting, parking lot', 7400, 34]]
    .filter(([i]) => accounts[i]).map(([i, what, amount, n]) => ({ id: uid(), acct: accounts[i].id, d: ago(n), what, amount, stage: 'open' }));
  if (accounts[2]) quotes.push({ id: uid(), acct: accounts[2].id, d: ago(40), what: 'Switchgear', amount: 22000, stage: 'won', closed: ago(20) });
  if (accounts[5]) quotes.push({ id: uid(), acct: accounts[5].id, d: ago(50), what: 'Heat pumps, 6 units', amount: 18500, stage: 'lost', closed: ago(30) });
  const out = clean({ accounts, months, orders, quotes, settings: { ...settings, visitDays: 30, prodRates: [{ p: 'LED retrofit', rate: 8 }] } });
  // Work out what was paid now that special rates and sales are in.
  db = out;
  out.months.forEach((row, i) => { if (row.paid != null) { const e = expected(row); row.paid = Math.round((i === 8 ? e - 85 : e) * 100) / 100; } });
  return out;
}

/* ---------- Start ---------- */
/* ---------- Settings as a grouped list (v13) ---------- */
function planShort() {
  const st = db.settings;
  const rates = st.tiers.map((x) => x.rate);
  const lo = Math.min(...rates), hi = Math.max(...rates);
  return (lo === hi ? pct(lo, 2) : pct(lo, 2) + '–' + pct(hi, 2)) + ' of ' + basisWord() + (st.tiers.length > 1 ? ', ' + st.tiers.length + ' steps' : '') + (st.basePay ? ', base pay' : '');
}
const SET_GROUPS = [
  ['plan', 'Commission Plan', planShort],
  ['target', 'Target, Year And Currency', () => { const st = db.settings; return (st.target ? money(st.target) + ' ' + basisWord() + ' a month' : 'No target set') + ' · Year from ' + MONTHS[st.fyStart - 1] + ' · ' + st.currency; }],
  ['follow', 'Follow-Ups And Visits', () => { const st = db.settings; return (st.flagContact ? 'Flag after ' + st.staleDays + ' days' : 'Contact flag off') + ' · ' + (st.flagVisits ? 'Visit every ' + st.visitDays + ' days' : 'Visits off'); }],
  ['products', 'Product Types', () => { const c = db.settings.catalog; return plural(c.length, 'group') + ', ' + plural(c.reduce((s, x) => s + x.items.length, 0), 'type'); }],
  ['look', 'Customize And Colour', () => { const st = db.settings; const off = [!st.showContact, !st.showHistory, !st.trackSales].filter(Boolean).length; return (COLORS[st.color] || COLORS.green)[2] + (off ? ' · ' + off + ' hidden' : ' · Everything on'); }],
  ['data', 'Your Data And Privacy', () => 'Backup, spreadsheet, print a report, erase'],
  ['words', 'Words Explained', () => 'GP, quota, draw and the rest in plain words'],
  ['about', 'Version And Feedback', () => 'Version ' + APP_VERSION],
  ['tour', 'Take The Tour', () => 'A two-minute walk through the app']
];
let setGrp = null;
function renderSetMenu() {
  $('set-menu').replaceChildren(...SET_GROUPS.map(([k, title, sum]) => {
    const li = el('li');
    const b = el('button', 'set-row');
    b.type = 'button';
    b.append(el('span', 'set-t', title), el('span', 'set-v', sum()), el('span', 'chev'));
    b.lastChild.setAttribute('aria-hidden', 'true');
    b.addEventListener('click', () => (k === 'tour' ? tourStart() : k === 'words' ? openWords() : openGrp(k)));
    li.append(b);
    return li;
  }));
  applyGrp();
}
function applyGrp() {
  $('set-menu').hidden = !!setGrp;
  $('set-head').hidden = !!setGrp;
  $('set-back').hidden = !setGrp;
  document.querySelectorAll('#view-settings [data-grp]').forEach((p) => { p.hidden = p.dataset.grp !== setGrp; });
}
function openGrp(k) { setGrp = k; applyGrp(); window.scrollTo(0, 0); }
document.querySelectorAll('[data-privacy]').forEach((b) => b.addEventListener('click', () => {
  show('settings');
  openGrp('data');
  $('privacy').scrollIntoView();
  $('privacy-h').focus({ preventScroll: true });
}));
$('set-back').addEventListener('click', () => { setGrp = null; renderSetMenu(); window.scrollTo(0, 0); });

/* ---------- Product types (v13) ---------- */
const openCats = new Set();
const catMsg = (t, bad) => { const m = $('cat-msg'); m.textContent = t; m.classList.toggle('err', !!bad); };
function drawCatalog(focusCat) {
  const box = $('cat-list');
  box.replaceChildren();
  const cats = db.settings.catalog;
  cats.forEach((c) => {
    const d = el('details', 'cat');
    d.open = openCats.has(c.name);
    d.addEventListener('toggle', () => { if (d.open) openCats.add(c.name); else openCats.delete(c.name); });
    const sm = el('summary');
    sm.append(el('b', null, c.name), el('span', 'cat-n', plural(c.items.length, 'type')));
    d.append(sm);
    const chips = el('ul', 'chips');
    c.items.forEach((x, xi) => {
      const li = el('li', 'chip');
      li.append(el('span', null, x));
      const rm = el('button', 'chip-x', '×');
      rm.type = 'button';
      rm.setAttribute('aria-label', 'Remove ' + x);
      rm.addEventListener('click', () => { c.items.splice(xi, 1); save(); catMsg('Removed ' + x + '.'); drawCatalog(); });
      li.append(rm);
      chips.append(li);
    });
    if (!c.items.length) chips.append(el('li', 'hint', 'Nothing in this group yet.'));
    d.append(chips);
    const add = el('div', 'cat-add');
    const ip = el('input');
    ip.maxLength = 60; ip.autocomplete = 'off'; ip.placeholder = 'Add to ' + c.name;
    ip.setAttribute('aria-label', 'New product type in ' + c.name);
    const ab = el('button', 'btn', 'Add');
    ab.type = 'button';
    const doAdd = () => {
      const v = str(ip.value, 60);
      if (!v) { ip.focus(); return; }
      if (c.items.some((x) => x.toLowerCase() === v.toLowerCase())) { catMsg(v + ' is already in ' + c.name + '.', true); return; }
      if (c.items.length >= 100) { catMsg('A group holds up to 100 types.', true); return; }
      c.items.push(v);
      save();
      catMsg('Added ' + v + ' to ' + c.name + '.');
      drawCatalog(c.name);
    };
    ab.addEventListener('click', doAdd);
    ip.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); doAdd(); } });
    add.append(ip, ab);
    d.append(add);
    const tools = el('div', 'row-btns cat-tools');
    const rn = el('button', 'btn', 'Rename Group');
    rn.type = 'button';
    rn.addEventListener('click', async () => {
      const v = str(await ask('New name for ' + c.name, { input: c.name, label: 'Group Name', ok: 'Rename' }), 40);
      if (!v || v === c.name) return;
      if (cats.some((x) => x !== c && x.name.toLowerCase() === v.toLowerCase())) { catMsg('There is already a group called ' + v + '.', true); return; }
      openCats.delete(c.name); openCats.add(v);
      c.name = v;
      save(); catMsg('Renamed to ' + v + '.'); drawCatalog();
    });
    const del = el('button', 'btn danger', 'Delete Group');
    del.type = 'button';
    del.addEventListener('click', async () => {
      if (!(await ask('Delete the ' + c.name + ' group' + (c.items.length ? ' and its ' + plural(c.items.length, 'type') : '') + '? Sales you already logged keep their product.', { ok: 'Delete Group', danger: true }))) return;
      db.settings.catalog = cats.filter((x) => x !== c);
      save(); catMsg('Deleted ' + c.name + '.'); drawCatalog();
    });
    tools.append(rn, del);
    d.append(tools);
    box.append(d);
    if (focusCat === c.name) setTimeout(() => ip.focus(), 0);
  });
  if (!cats.length) box.append(el('p', 'hint', 'No groups. Tap + Add Group, or Restore Starter List.'));
}
$('cat-add').addEventListener('click', async () => {
  const v = str(await ask('Name the new group.', { input: '', label: 'e.g. Lighting, Tools, or a brand', ok: 'Add Group' }), 40);
  if (!v) return;
  const cats = db.settings.catalog;
  if (cats.some((x) => x.name.toLowerCase() === v.toLowerCase())) { catMsg('There is already a group called ' + v + '.', true); return; }
  if (cats.length >= 40) { catMsg('Up to 40 groups.', true); return; }
  cats.push({ name: v, items: [] });
  openCats.add(v);
  save(); catMsg('Added the ' + v + ' group. Add its types below.'); drawCatalog(v);
});
$('cat-reset').addEventListener('click', () => {
  const cats = db.settings.catalog;
  let n = 0;
  for (const s of starterCatalog()) {
    let c = cats.find((x) => x.name.toLowerCase() === s.name.toLowerCase());
    if (!c) { c = { name: s.name, items: [] }; cats.push(c); }
    for (const it of s.items) if (!c.items.some((x) => x.toLowerCase() === it.toLowerCase())) { c.items.push(it); n++; }
  }
  save();
  catMsg(n ? 'Put back ' + plural(n, 'starter type') + '. Nothing of yours was removed.' : 'The starter list is already all there.');
  drawCatalog();
});

/* ---------- Product picker in New Sale (v13) ---------- */
let ordCat = '';
function catOf(p) {
  const k = String(p || '').trim().toLowerCase();
  if (!k) return '';
  for (const c of db.settings.catalog) if (c.items.some((x) => x.toLowerCase() === k)) return c.name;
  return '';
}
// Every product sold before, newest first, once each.
function soldProducts() {
  const seen = new Set();
  const out = [];
  for (const o of [...db.orders].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0))) {
    if (!o.product) continue;
    const k = o.product.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ p: o.product, cat: catOf(o.product) || o.cat || '' });
    if (out.length >= 300) break;
  }
  return out;
}
function pickProduct(p, cat) {
  $('ord-prod').value = p;
  ordCat = cat || '';
  $('ord-prod-res').hidden = true;
  $('f-ord').elements.sale.focus();
}
function prodResults() {
  const q = $('ord-prod').value.trim().toLowerCase();
  const ul = $('ord-prod-res');
  ul.replaceChildren();
  const head = (t) => ul.append(el('li', 'res-h', t));
  const item = (p, cat, showCat) => {
    const li = el('li');
    const b = el('button', 'res', p);
    b.type = 'button';
    if (showCat && cat) b.append(el('small', null, cat));
    b.addEventListener('click', () => pickProduct(p, cat));
    li.append(b);
    ul.append(li);
  };
  const cats = db.settings.catalog;
  const inList = new Set(cats.flatMap((c) => c.items.map((x) => x.toLowerCase())));
  const sold = soldProducts();
  if (q) {
    const hits = [];
    const seen = new Set();
    const add = (p, cat) => { const k = p.toLowerCase(); if (!seen.has(k)) { seen.add(k); hits.push({ p, cat }); } };
    for (const c of cats) for (const x of c.items) if ((x + ' ' + c.name).toLowerCase().includes(q)) add(x, c.name);
    for (const s of sold) if (s.p.toLowerCase().includes(q)) add(s.p, s.cat);
    hits.sort((a, b) => (a.p.toLowerCase().startsWith(q) ? 0 : 1) - (b.p.toLowerCase().startsWith(q) ? 0 : 1));
    hits.slice(0, 30).forEach((h) => item(h.p, h.cat, true));
    if (!hits.length) ul.append(el('li', 'hint', 'New product. It saves with this sale and shows up here next time. To keep it in a group, add it in Settings, Product Types.'));
  } else {
    if (sold.length) { head('Recent'); sold.slice(0, 6).forEach((s) => item(s.p, s.cat, true)); }
    for (const c of cats) if (c.items.length) { head(c.name); c.items.forEach((x) => item(x, c.name, false)); }
    const other = sold.slice(6).filter((s) => !inList.has(s.p.toLowerCase())).slice(0, 40);
    if (other.length) { head('Other Products You Have Sold'); other.forEach((s) => item(s.p, s.cat, false)); }
    if (!ul.children.length) ul.append(el('li', 'hint', 'No product types yet. Add them in Settings, Product Types, or type one here.'));
  }
  ul.hidden = false;
}
$('ord-prod').addEventListener('focus', prodResults);
$('ord-prod').addEventListener('click', () => { if ($('ord-prod-res').hidden) prodResults(); });
$('ord-prod').addEventListener('input', () => { ordCat = catOf($('ord-prod').value); prodResults(); });
$('ord-prod').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const first = $('ord-prod-res').querySelector('button.res');
  if (first && !$('ord-prod-res').hidden && $('ord-prod').value.trim()) first.click();
  else { $('ord-prod-res').hidden = true; $('f-ord').elements.sale.focus(); }
});
// Close the list when you move on to another field.
$('f-ord').addEventListener('focusin', (e) => { if (e.target.id !== 'ord-prod' && !$('ord-prod-res').contains(e.target)) $('ord-prod-res').hidden = true; });

/* ---------- Today (v10) ---------- */
// One card for the Today lists. logType adds Call + Log buttons under it.
function todayCard(a, tag, tagCls, sub, logType) {
  const li = el('li', logType ? 'has-acts' : null);
  const b = el('button', 'card-b');
  b.type = 'button';
  const top = el('div', 'card-top');
  top.append(el('b', null, a.name), el('span', 'age ' + (tagCls || ''), tag));
  b.append(top);
  if (sub) b.append(el('span', 'card-sub ink', sub));
  if (a.contact) b.append(el('span', 'card-sub', a.contact + (a.kind === 'Prospect' ? ' · Prospect' : '')));
  b.addEventListener('click', () => openView(a.id));
  li.append(b);
  if (!logType) return li;
  const acts = el('div', 'card-acts');
  acts.append(...contactBtns(a, ['call']));
  acts.append(actBtn('Log ' + TYPE_WORD[logType], 'a-log', null, () => openLog(a.id, null, null, logType)));
  li.append(acts);
  return li;
}
const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
// GP % steps (v31): where the month sits, and what the next step is worth. Explains why commission can drop
// when you log a low-margin sale: the whole month's rate follows the month's GP %.
function stepLine(row) {
  const st = planAt(row.month);
  if (st.stepBy === 'amount' || st.tiers.length < 2) return null;
  const p = gpPct(row);
  if (p == null || !row.sales || row.sales <= 0) return null;
  const rate = rateFor(p, st);
  const gpS = row.gpSales != null ? row.gpSales : row.sales;
  const next = st.tiers.find((t) => t.from > p + 1e-9);
  if (next) {
    const needGp = Math.max(1, (next.from / 100) * gpS - row.gp);
    const base = basisVal(row);
    const gain = commissionOn(st.basis === 'gp' ? row.gp + needGp : base, next.from, st) - commissionOn(base, p, st);
    return { warn: true, text: 'Month GP ' + pct2(p) + ', paid at ' + pct2(rate) + '. Reach ' + pct2(next.from) + ' GP for ' + pct2(next.rate) + ': ' + money(needGp) + ' more GP on the same sales, about +' + money(gain) + ' commission.' };
  }
  const cur = [...st.tiers].reverse().find((t) => p + 1e-9 >= t.from);
  const close = cur && cur.from > 0 && p - cur.from < 1;
  return { warn: false, text: 'Month GP ' + pct2(p) + ', paid at ' + pct2(rate) + (close ? '. Stay at ' + pct2(cur.from) + ' or higher to keep it.' : '.') };
}
// Pace (v31): Monday to Friday work days in this month, gone so far vs left.
function paceLine(bv, goal) {
  if (!bv) return null;
  const t = startToday(), y = t.getFullYear(), mo = t.getMonth();
  const days = new Date(y, mo + 1, 0).getDate();
  let work = 0, gone = 0;
  for (let d = 1; d <= days; d++) {
    const wd = new Date(y, mo, d).getDay();
    if (wd === 0 || wd === 6) continue;
    work++;
    if (d <= t.getDate()) gone++;
  }
  if (!gone || gone >= work) return null;
  let s = 'On pace for ' + money((bv / gone) * work) + ' ' + basisWord() + ' (' + gone + ' of ' + work + ' work days gone).';
  if (goal && bv < goal) {
    const bonus = db.settings.bonusFlat ? ' and your ' + money(db.settings.bonusFlat) + ' bonus' : '';
    s += ' ' + money((goal - bv) / (work - gone)) + ' a work day gets you to target' + bonus + '.';
  }
  return s;
}
let todVisAll = false;
$('tod-vis-all').addEventListener('click', () => { todVisAll = !todVisAll; renderToday(); });
function renderToday() {
  const today = todayStr();
  renderCheckin();
  renderStart();
  renderBackupNudge();
  renderRescue();
  $('tod-date').textContent = dayLabel(today);

  // This month so far: the month typed in Commission if there is one, else what's logged on the Sales tab.
  const ym = thisMonth();
  const box = $('tod-month');
  box.replaceChildren();
  const head = el('div', 'panel-h');
  const go = el('button', 'link', 'Commission');
  go.type = 'button';
  go.addEventListener('click', () => show('commission'));
  head.append(el('h2', null, monthLabel(ym) + ' So Far'), go);
  box.append(head);
  const typed = db.months.find((m) => m.month === ym);
  const ot = orderTotals(ym);
  const row = monthRow(ym);
  if (!row) {
    box.append(el('p', 'hint tod-none', db.settings.trackSales ? 'Nothing logged this month yet. Tap + to log a sale.' : 'Nothing entered for this month yet. Add it in Commission.'));
  } else {
    const k = el('div', 'kpis two-only');
    const kpi = (label, val, sub) => { const d = el('div', 'kpi'); d.append(el('small', null, label), el('b', null, val), el('span', null, sub)); k.append(d); };
    const bv = basisVal(row);
    kpi(basisWord() === 'GP' ? 'GP' : 'Sales', money(bv), typed && !row.logged ? 'From your Commission entry' : plural(ot.n, 'sale') + ' logged');
    const ex = expected(row);
    const bd = breakdown(row);
    kpi('Commission', money(ex), ex == null ? 'Add GP to work it out' : bd && bd.flat ? 'Includes your ' + money(bd.flat) + ' target bonus' : 'Expected at your plan');
    if (ex != null) {
      const how = el('button', 'link how', 'How It\'s Worked Out');
      how.type = 'button';
      how.addEventListener('click', () => openPay(row));
      k.lastChild.append(how);
    }
    box.append(k);
    if (db.settings.target) box.append(bar('Monthly Target', bv || 0, db.settings.target));
    const notes = el('ul', 'tod-notes');
    const sl = stepLine(row);
    if (sl) notes.append(el('li', sl.warn ? 'warn-note' : null, sl.text));
    if (row.noGp) notes.append(el('li', 'warn-note', missingGp(row.noGp, ym) + '.'));
    const pl = paceLine(bv || 0, db.settings.quotaPer === 'month' ? db.settings.target : null);
    if (pl) notes.append(el('li', null, pl));
    if (basePay() && ex != null) notes.append(el('li', null, 'With base pay: ' + money(ex + basePay()) + ' this month.'));
    if (notes.children.length) box.append(notes);
  }
  const acts = el('div', 'tod-acts');
  const eg = el('button', 'link', (typed ? 'Edit ' : 'Enter ') + basisWord() + ' For ' + MONTHS[Number(ym.slice(5)) - 1]);
  eg.type = 'button';
  eg.addEventListener('click', () => {
    openMonth(typed ? ym : null);
    if (!typed) { $('f-mon').elements.month.value = ym; monPreview(); }
  });
  const et = el('button', 'link', db.settings.target ? 'Change Target' : 'Set A Monthly Target');
  et.type = 'button';
  et.addEventListener('click', openTarget);
  acts.append(eg, et);
  box.append(acts);

  // What's been logged today.
  const counts = {};
  for (const a of db.accounts) for (const l of a.log) if (l.d === today) counts[l.type] = (counts[l.type] || 0) + 1;
  const parts = LOG_TYPES.filter((t) => counts[t]).map((t) => plural(counts[t], TYPE_WORD[t].toLowerCase()));
  const sold = db.orders.filter((o) => o.d === today);
  if (sold.length) parts.push(plural(sold.length, 'sale') + ' (' + money(sold.reduce((s, o) => s + (o.sale || 0), 0)) + ')');
  $('tod-done').textContent = parts.length ? 'Done today: ' + parts.join(' · ') : 'Nothing logged yet today.';

  // Follow-ups due today or late, latest first.
  const due = db.accounts.filter((a) => a.next && a.next <= today).sort((x, y) => (x.next < y.next ? -1 : x.next > y.next ? 1 : x.name.localeCompare(y.name)));
  $('tod-fol').replaceChildren(...due.map((a) => {
    const n = -daysUntil(a.next);
    return todayCard(a, n > 0 ? (n === 1 ? '1 day late' : n + ' days late') : 'Today', n > 0 ? 'late' : 'due', TYPE_WORD[a.nextType] + (a.nextNote ? ': ' + a.nextNote : ''), a.nextType);
  }));
  $('tod-fol-wrap').hidden = !due.length;

  // Visits due (accounts already in follow-ups are left out), most overdue first.
  const dueIds = new Set(due.map((a) => a.id));
  const vis = db.settings.flagVisits ? db.accounts.filter((a) => !dueIds.has(a.id) && visitFlag(a) && visitOver(a) > 0).sort((x, y) => visitOver(y) - visitOver(x) || x.name.localeCompare(y.name)) : [];
  const VIS_MAX = 5;
  $('tod-vis').replaceChildren(...(todVisAll ? vis : vis.slice(0, VIS_MAX)).map((a) => {
    const lv = lastVisit(a);
    return todayCard(a, 'Visit due', 'due', (lv ? 'Last visit ' + ageText(daysSince(lv)).toLowerCase() : 'Not visited yet') + ' · every ' + visitEvery(a) + ' days', 'visit');
  }));
  $('tod-vis-wrap').hidden = !vis.length;
  $('tod-vis-all').hidden = vis.length <= VIS_MAX;
  $('tod-vis-all').textContent = todVisAll ? 'Show Fewer' : 'Show All ' + vis.length;

  // Coming up in the next 7 days.
  const soon = db.accounts.filter((a) => a.next && a.next > today && daysUntil(a.next) <= 7).sort((x, y) => (x.next < y.next ? -1 : x.next > y.next ? 1 : 0));
  $('tod-soon').replaceChildren(...soon.map((a) => todayCard(a, daysUntil(a.next) === 1 ? 'Tomorrow' : dayLabel(a.next, true), '', TYPE_WORD[a.nextType] + (a.nextNote ? ': ' + a.nextNote : ''), null)));
  $('tod-soon-wrap').hidden = !soon.length;

  const empty = $('tod-empty');
  empty.hidden = due.length + vis.length > 0;
  empty.textContent = !db.accounts.length ? 'No accounts yet. Tap + to add your first one, or load sample data in Settings to try it out.'
    : 'Nothing due today. Follow-ups you set when you log a call or visit show up here.';
}

/* ---------- How a month's pay is worked out ---------- */
// One line per part of the month's pay. The lines with an amount (v) add up to what the app expects for the month.
// Lines with v null only explain. All amounts come from the same functions as every other number in the app.
const cents = (n) => (n < 0 ? '−' : '') + money(Math.abs(n), true);
function payLines(m) {
  const st = planAt(m.month), bw = basisWord(st), t = st.tiers;
  const z = noTotals(m) && m.bonus == null ? drawZeros().get(m.month) : null;
  const b = z ? null : breakdown(m);
  if (!z && !b) return null;
  const lines = [], add = (text, v, sub) => { lines.push({ text, v, sub: sub || '' }); };
  if (z) add('No sales this month', 0);
  else if (b.noBase) add('No ' + bw + ' entered, so no commission yet', 0);
  else {
    const base = basisVal(m), p = gpPct(m);
    const of = (rate, amt) => pct2(rate) + ' of ' + cash(amt) + ' ' + bw;
    if (st.stepBy !== 'amount' || t.length < 2) {
      const at = [...t].reverse().find((x) => p != null && p + 1e-9 >= x.from);
      add(of(rateFor(p, st), base), b.plain, t.length < 2 ? 'Your flat rate' : p == null ? 'No GP % for this month, so your first step is used' : 'The month\'s GP is ' + pct2(p) + ', which ' + (at ? 'reaches your ' + pct2(at.from) + ' step' : 'is under your first step'));
    } else if (st.stepMode === 'whole' || base <= 0) {
      const at = [...t].reverse().find((x) => base + 1e-9 >= x.from) || t[0];
      add(of(at.rate, base), b.plain, 'The month reached your ' + cash(at.from) + ' step, and that rate pays on all of it');
    } else {
      t.forEach((x, i) => {
        const top = i + 1 < t.length ? t[i + 1].from : Infinity, slice = Math.min(base, top) - x.from;
        if (slice > 0) add(of(x.rate, slice), (slice * x.rate) / 100, i ? 'The part above ' + cash(x.from) : top < base ? 'The first ' + cash(top) : 'Under your next step');
      });
    }
    if (b.specialN) add('Special rates on ' + plural(b.specialN, 'sale'), b.special, 'The difference from your normal rate');
    const q = b.quota, goal = st.quotaPer === 'month' ? 'monthly target' : st.quotaPer === 'quarter' ? 'quarterly quota' : 'yearly quota';
    if (q && (st.bonusFlat || st.accelRate)) {
      const got = cash(q.total) + ' of ' + cash(q.goal);
      if (!q.last) add('Bonus not worked out yet', null, 'It\'s paid in the last month of ' + q.label + '. You\'re at ' + got + '.');
      else {
        if (b.flat) add('Bonus for hitting your ' + goal, b.flat, got);
        else if (st.bonusFlat) add('No target bonus', null, got + ' toward your ' + goal);
        if (b.accel) add(of(st.accelRate, q.total - q.goal), b.accel, 'Extra rate above your ' + goal);
      }
    }
  }
  if (b && b.spiff) add('Bonus or spiff you added', b.spiff);
  const dw = z ? { ...z.r, before: z.before } : drawFor(m);
  if (dw && dw.topUp) add('Topped up to your ' + cash(st.draw) + ' draw', dw.topUp, st.drawType === 'non' ? 'Yours to keep' : m.month >= thisMonth() ? 'This month isn\'t over. If it ended today, you\'d owe this back, for a total of ' + cents(dw.bal) : 'You owe this back. Total owed after this month: ' + cents(dw.bal));
  if (dw && dw.back) add('Draw paid back', -dw.back, 'You owed ' + cents(dw.before) + ' before this month. Still owed: ' + cents(dw.bal));
  return { lines, pay: z ? z.r.pay : expected(m), base: basePay(st), st };
}
function openPay(m) {
  const r = payLines(m);
  if (!r) return;
  const row = (text, v, sub, cls) => {
    const li = el('li', cls), w = el('span');
    w.append(el('b', null, text));
    if (sub) w.append(el('small', null, sub));
    li.append(w, el('span', 'pay-v' + (v < 0 ? ' down' : ''), v == null ? '' : cents(v)));
    return li;
  };
  const from = loggedNote(m);
  $('pay-from').textContent = monthLabel(m.month) + '. ' + (from ? from + '.' : 'From the numbers in Commission.') + (m.noGp ? ' ' + missingGp(m.noGp, m.month) + '.' : '');
  const out = r.lines.map((x) => row(x.text, x.v, x.sub, x.v == null ? 'pay-info' : ''));
  out.push(row('Expected commission', r.pay, '', 'pay-tot'));
  if (r.base) out.push(row('Base pay', r.base), row('Total with base pay', r.pay + r.base, '', 'pay-tot'));
  if (m.paid != null) {
    const gap = m.paid - r.pay;
    out.push(row('Commission you were paid', m.paid, Math.abs(gap) < 0.5 ? 'Matches what was expected' : cents(Math.abs(gap)) + (gap < 0 ? ' less' : ' more') + ' than expected'));
  }
  $('pay-list').replaceChildren(...out);
  $('pay-plan').textContent = describePlan(r.st).replace(/^Your plan: /, 'Plan for this month: ');
  $('dlg-pay').showModal();
  $('dlg-pay').scrollTop = 0;
}
$('k-how').addEventListener('click', () => { const m = monthRow($('k-how').dataset.ym || ''); if (m) openPay(m); });
$('f-mon-how').addEventListener('click', () => openPay(withLogged(readMonth())));

/* ---------- Words explained ---------- */
const WORDS = [
  ['Sales', 'The full amount you sold, before costs.'],
  ['GP (Gross Profit)', 'The sale price minus what the product cost. Sell something for $1,000 that cost $750 and the GP is $250.'],
  ['GP % (Margin)', 'GP divided by sales. $250 GP on a $1,000 sale is 25%.'],
  ['Commission', 'What your plan pays you on your sales or your GP.'],
  ['Rate Step', 'A point where your rate changes, like 10% normally and 12% once the month reaches 25% GP.'],
  ['Expected', 'What your plan says you should be paid for a month. Book Of Mine works it out for you.'],
  ['Daily Copy', 'A copy of your book that Book Of Mine makes by itself each day you open it. It\'s kept on this device, so it can undo a mistake but can\'t replace a lost phone.'],
  ['Backup', 'A file with your whole book in it. Keep it off your phone, so you can get everything back on a new one.'],
  ['Paid', 'What actually showed up on your cheque. You type this in.'],
  ['Diff', 'Paid minus expected. If it\'s below zero, you may have been short paid, so ask about it.'],
  ['Target', 'Your goal for one month. It fills the progress bars, and it can trigger a bonus if your plan has one.'],
  ['Quota', 'A goal for a whole quarter or year. Its bonus is worked out in the last month of that quarter or year.'],
  ['Extra Rate', 'A higher rate on only the part above your target or quota.'],
  ['Bonus Or Spiff', 'A one-time extra, like $100 for selling a certain product. You add it to the month yourself.'],
  ['Base Pay', 'A set amount you get every month, on top of commission.'],
  ['Draw', 'A minimum you\'re paid in a slow month. If you earn less than the draw, you\'re topped up to it.'],
  ['Recoverable Draw', 'A draw you pay back. The top-up is taken off later months, once you earn more than the draw.'],
  ['Guaranteed Draw', 'A draw you keep. The top-up is never paid back.'],
  ['Special Rate', 'A different rate for one account, product or group. An account\'s rate is used before a product\'s.'],
  ['Prospect', 'A company you\'re chasing that isn\'t a customer yet.'],
  ['Follow-Up', 'A reminder to call or see someone on a certain day. It shows on Today when it\'s due.']
];
function openWords() {
  if (!$('words-list').firstChild) $('words-list').append(...WORDS.flatMap(([w, d]) => [el('dt', null, w), el('dd', null, d)]));
  $('dlg-words').showModal();
  $('dlg-words').scrollTop = 0;
}
document.querySelectorAll('[data-words]').forEach((b) => b.addEventListener('click', openWords));

/* ---------- Getting started checklist ---------- */
// { plan, backup, off } on this device only. Missing means Book Of Mine has never shown the list here.
const STARTKEY = 'repbook.start';
function startGet() { try { const s = JSON.parse(localStorage.getItem(STARTKEY)); return s && typeof s === 'object' ? s : null; } catch (e) { return null; } }
function startSet(x) { try { if (x) localStorage.setItem(STARTKEY, JSON.stringify({ ...startGet(), ...x })); else localStorage.removeItem(STARTKEY); } catch (e) { /* storage is off */ } }
function renderStart() {
  const box = $('tod-start');
  box.hidden = true;
  if (heldRaw != null || rescued().length) return; // sort out unreadable data first
  const sold = db.orders.length > 0 || db.months.some((m) => !noTotals(m));
  let s = startGet();
  if (!s) { s = { off: db.accounts.length > 0 && sold }; startSet(s); } // a book already in use doesn't need the list
  if (s.off) return;
  const track = db.settings.trackSales;
  const steps = [
    ['Set Your Commission Plan', 'So Book Of Mine knows what you should be paid', !!s.plan || !samePlan(db.settings, { ...DEF_SETTINGS, prodRates: [] }), () => { show('settings'); openGrp('plan'); }],
    ['Add Your First Account', 'A customer you already sell to', db.accounts.length > 0, () => openForm(null)],
    [track ? 'Log A Sale' : 'Add A Month Of Sales', 'Your commission shows up right away', sold, () => (track ? openOrder(null) : openMonth(null))],
    ['Save A Backup', 'Everything lives on this device only', !!s.backup, () => (db.accounts.length ? $('d-export').click() : toast('Add an account first, so there\'s something to back up.'))]
  ];
  const done = steps.filter((x) => x[2]).length;
  if (done === steps.length) { startSet({ off: true }); toast('You\'re all set. Book Of Mine is ready to go.'); return; }
  box.hidden = false;
  $('st-n').textContent = done + ' of ' + steps.length + ' done';
  $('st-list').replaceChildren(...steps.map(([t, sub, ok, go]) => {
    const li = el('li', ok ? 'done' : null), w = el(ok ? 'div' : 'button', 'st-row'), x = el('span', 'st-x');
    if (!ok) { w.type = 'button'; w.addEventListener('click', go); }
    const tick = el('span', 'st-tick', ok ? '✓' : '');
    tick.setAttribute('aria-hidden', 'true');
    x.append(el('b', null, t), el('small', null, ok ? 'Done' : sub));
    w.append(tick, x);
    li.append(w);
    return li;
  }));
}
$('st-hide').addEventListener('click', () => { startSet({ off: true }); renderStart(); renderBackupNudge(); });

/* ---------- One + button for logging (v10) ---------- */
let qType = null;
function quickStart() {
  qType = null;
  $('q-h').textContent = 'Log Something';
  $('q-types').hidden = false;
  $('q-acct').hidden = true;
  document.querySelector('.q-b[data-q=sale]').hidden = !db.settings.trackSales;
}
$('fab').addEventListener('click', () => { quickStart(); $('dlg-quick').showModal(); });
$('q-back').addEventListener('click', quickStart);
document.querySelectorAll('.q-b').forEach((b) => b.addEventListener('click', () => {
  const q = b.dataset.q;
  if (q === 'sale') { $('dlg-quick').close(); openOrder(null, null); return; }
  if (q === 'account') { $('dlg-quick').close(); openForm(null); return; }
  qType = q;
  $('q-h').textContent = q === 'note' ? 'Add A Note' : q === 'quote' ? 'New Quote' : 'Log A ' + TYPE_WORD[q];
  $('q-types').hidden = true;
  $('q-acct').hidden = false;
  $('q-search').value = '';
  quickResults(); // no auto focus: on a phone the keyboard would cover the list
}));
function quickResults() {
  const q = $('q-search').value.trim().toLowerCase();
  const ul = $('q-results');
  ul.replaceChildren();
  if (!db.accounts.length) { ul.append(el('li', 'hint', 'No accounts yet. Tap Back, then New Account.')); return; }
  const today = todayStr();
  // Without a search: follow-ups due first (and visits due, when logging a visit), then the ones you talked to last.
  const rank = (a) => (a.next && a.next <= today ? 0 : qType === 'visit' && visitFlag(a) && visitOver(a) > 0 ? 1 : 2);
  const list = q
    ? db.accounts.filter((a) => (a.name + ' ' + peopleText(a)).toLowerCase().includes(q))
      .sort((x, y) => (x.name.toLowerCase().startsWith(q) ? 0 : 1) - (y.name.toLowerCase().startsWith(q) ? 0 : 1) || x.name.localeCompare(y.name))
    : [...db.accounts].sort((x, y) => rank(x) - rank(y) || (y.last || '').localeCompare(x.last || '') || x.name.localeCompare(y.name));
  $('q-acct-h').textContent = q ? 'Which account?' : 'Which account? Due ones first, then the ones you talked to last.';
  if (!list.length) { ul.append(el('li', 'hint', 'No account matches "' + q + '".')); return; }
  for (const a of list.slice(0, 8)) {
    const li = el('li');
    const b = el('button', 'res', a.name);
    b.type = 'button';
    const r = q ? 2 : rank(a);
    const sub = r === 0 ? 'Due: ' + nextText(a) : r === 1 ? 'Visit due' : [a.contact, a.kind === 'Prospect' ? 'Prospect' : ''].filter(Boolean).join(' · ');
    if (sub) b.append(el('small', null, sub));
    b.addEventListener('click', () => { $('dlg-quick').close(); if (qType === 'quote') openQuote(null, a.id); else openLog(a.id, null, null, qType); });
    li.append(b);
    ul.append(li);
  }
}
$('q-search').addEventListener('input', quickResults);
$('q-search').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const first = $('q-results').querySelector('button.res');
  if (first) first.click();
});

/* ---------- App tour (v15) ---------- */
const TOURKEY = 'repbook.tour';
const tourSeen = () => { try { return !!localStorage.getItem(TOURKEY); } catch (e) { return true; } };
const tourMark = () => { try { localStorage.setItem(TOURKEY, 'done'); } catch (e) { /* private mode: offer again next time */ } };
const TOUR = [
  { view: 'today', t: 'Welcome To Book Of Mine', p: 'Your accounts and your commission in one place. This takes about two minutes. Tap Next, or Skip Tour any time.' },
  { view: 'today', sel: '#tod-month', t: 'Today: This Month So Far', p: 'How the month is going against your target, your pace, and what you logged today. The app opens here.' },
  { view: 'today', sel: '#tod-fol > li', t: 'Follow-Ups And Visits Due', p: 'Who to call back and who is due a visit, most overdue first. Tap one to open the account.' },
  { view: 'today', sel: '#fab', t: 'One Button Logs Anything', p: 'Tap + for a new sale, quote, account, call, visit or note. It asks which account, with the due ones first.' },
  { view: 'accounts', sel: '#view-accounts .seg', t: 'Accounts, Prospects, Follow-Ups', p: 'Switch between your customers, the ones you are chasing, and everyone with a follow-up set.' },
  { view: 'accounts', sel: '#acc-tools', t: 'Search And Sort', p: 'Find an account by name or by what they buy, or sort by last contact, sales, visit due and more.' },
  { view: 'accounts', sel: '#acc-sum', t: 'Your Book At A Glance', p: 'Tap a number to sort by it. The amber one counts accounts you have not contacted in a while.' },
  { view: 'accounts', sel: '#acc-list > li', t: 'Each Account', p: 'Tap a card for contacts, history, sales, quotes and any special rate. The Call, Text, Email and Visit buttons log themselves.' },
  { view: 'sales', sel: '#view-sales .kpis', needSales: true, t: 'Sales', p: 'Every order with its sale and GP. Pick a month or search. These feed the Commission tab.' },
  { view: 'commission', sel: '#mon-add', t: 'Commission: Your Months', p: 'Sales you log fill in each month for you. Type in the final sales and GP when you have them, and what you were paid, to catch a short pay.' },
  { view: 'commission', sel: '#view-commission .kpis', t: 'How You Are Doing', p: 'Latest month, year to date, and paid against expected. Tap How It\'s Worked Out to see where a number comes from.' },
  { view: 'commission', sel: '#target-box', t: 'Target And Quota', p: 'How close you are to your target, or to your quarterly or yearly quota if your plan has one.' },
  { view: 'commission', sel: '#view-commission .chart-tg', t: 'Charts', p: 'Tap the chart icon on a table to show or hide its chart.' },
  { view: 'settings', sel: '#set-menu', t: 'Settings: Tap A Row To Open It', p: 'Each row opens one part of Settings. Words Explained covers any term you don\'t know. Next, a look inside the main ones.' },
  { view: 'settings', grp: 'plan', sel: '#tiers', t: 'Commission Plan: Your Rates', p: 'Set what you are paid on, GP or sales, and your rates, like 10% up to a 25% margin and 12% above it. If you change your plan later, Book Of Mine asks for a start month, so earlier months keep the old plan.' },
  { view: 'settings', grp: 'plan', sel: '#plan-extras', t: 'Quota, Bonus And Draw', p: 'These are optional: a quota, a bonus for hitting it, base pay, a draw, and special rates for some products. Skip anything your plan doesn\'t have.' },
  { view: 'settings', grp: 'target', sel: '#set-target', up: '.field', t: 'Your Monthly Target', p: 'This drives the progress bars on Today and Commission. You also set when your year starts and CAD or USD here.' },
  { view: 'settings', grp: 'follow', sel: '#set-flag-c', up: 'label', t: 'Follow-Ups, Visits And Reminders', p: 'Choose how long before an account is flagged for no contact, how often each one needs a visit, and turn on reminders.' },
  { view: 'settings', grp: 'products', sel: '#cat-list', t: 'Product Types', p: 'The list you pick from when you log a sale. Change it to match what you sell.' },
  { view: 'settings', grp: 'look', sel: '#set-colors', t: 'Customize And Colour', p: 'Pick the main colour, and hide what you don\'t use, like the Sales tab.' },
  { view: 'settings', grp: 'data', sel: '#d-export', up: '.row-btns', t: 'Your Data: Back It Up', p: 'Everything lives on this device only, so save a backup now and then. You can also import accounts from a spreadsheet, export to Excel or print a report here.' },
  { view: 'settings', t: 'You\'re Set', p: 'Set your plan, then add your accounts. Something missing or annoying? Tap Send Feedback at the top of Version And Feedback. You can take this tour again from Settings any time.' }
];
let tourI = -1, tourEls = null, tourTarget = null, tourPrev = null;
let tourY = 0, tourTouch = null, tourUndo = []; // where the page is held, where a touch started, what to put back at the end
const tourList = () => TOUR.filter((s) => !s.needSales || db.settings.trackSales);
function tourStart() {
  if (tourEls) return;
  const wrap = el('div', 'tour');
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-labelledby', 'tour-t');
  const spot = el('div', 'tour-spot');
  spot.setAttribute('aria-hidden', 'true');
  const card = el('div', 'tour-card');
  const body = el('div', 'tour-body'); // the words scroll if the screen is too short; the buttons always show
  const n = el('p', 'tour-n');
  const t = el('h2');
  t.id = 'tour-t';
  const p = el('p', 'tour-p');
  p.setAttribute('aria-live', 'polite');
  const skip = el('button', 'link tour-skip', 'Skip Tour');
  const back = el('button', 'btn', 'Back');
  const next = el('button', 'btn primary', 'Next');
  [skip, back, next].forEach((b) => { b.type = 'button'; });
  skip.addEventListener('click', tourEnd);
  back.addEventListener('click', () => tourStep(-1));
  next.addEventListener('click', () => tourStep(1));
  const btns = el('div', 'tour-btns');
  btns.append(skip, el('span', 'tour-gap'), back, next);
  body.append(n, t, p);
  card.append(body, btns);
  wrap.append(spot, card);
  document.body.append(wrap);
  tourEls = { wrap, spot, card, body, n, t, p, back, next, skip };
  tourPrev = document.activeElement;
  tourLock();
  tourGo(0);
}
/* Nothing behind the tour can be scrolled, zoomed or tapped (v34). iPhone Safari ignores overflow: hidden, so
   touches are stopped too. The page stays in normal flow, so the tour can still scroll it to each part. */
function tourLock() {
  const root = document.documentElement;
  const on = (tg, type, fn) => {
    const opt = { capture: true, passive: false };
    tg.addEventListener(type, fn, opt);
    tourUndo.push(() => tg.removeEventListener(type, fn, opt));
  };
  const cls = window.innerWidth > root.clientWidth ? ['tour-on', 'tour-gut'] : ['tour-on']; // keep the scrollbar's space, so nothing shifts
  root.classList.add(...cls);
  tourUndo.push(() => root.classList.remove(...cls));
  for (const x of document.body.children) {
    if (x === tourEls.wrap || x.inert) continue;
    x.inert = true;
    tourUndo.push(() => { x.inert = false; });
  }
  on(document, 'keydown', tourKey);
  on(document, 'touchstart', (e) => { tourTouch = e.touches.length === 1 ? e.touches[0].clientY : null; });
  on(document, 'touchmove', (e) => {
    const t = e.touches[0];
    if (!tourFree(e, e.touches.length === 1 && tourTouch != null ? tourTouch - t.clientY : 0) && e.cancelable) e.preventDefault();
  });
  on(document, 'wheel', (e) => { if (!tourFree(e, e.ctrlKey ? 0 : e.deltaY) && e.cancelable) e.preventDefault(); });
  ['gesturestart', 'gesturechange'].forEach((g) => on(document, g, (e) => { if (!tourZoomed()) e.preventDefault(); })); // pinch in Safari
  on(tourEls.wrap, 'mousedown', (e) => { if (!e.target.closest('button')) e.preventDefault(); }); // keep focus on the buttons
  on(window, 'resize', tourFit);
  if (window.visualViewport) on(window.visualViewport, 'resize', () => { if (!tourZoomed()) tourFit(); });
  on(window, 'scroll', () => { // anything that still got through: put the page back
    if (!tourZoomed() && Math.abs(window.scrollY - tourY) > 1) window.scrollTo(0, tourY);
    tourPlace();
  });
}
// Someone already zoomed in must be able to move around and zoom out, or they couldn't reach the buttons.
const tourZoomed = () => !!window.visualViewport && window.visualViewport.scale > 1.05;
// May this touch or wheel scroll? Only the tour's own words, and only while there's more to see that way.
function tourFree(e, dy) {
  if (tourZoomed()) return true;
  const b = tourEls.body;
  if (!dy || !b.contains(e.target)) return false;
  return dy < 0 ? b.scrollTop > 0 : b.scrollTop + b.clientHeight < b.scrollHeight - 1;
}
function tourStep(dir) {
  const list = tourList();
  const pos = list.indexOf(TOUR[tourI]) + dir;
  if (pos >= list.length) { tourEnd(); return; }
  if (pos < 0) return;
  tourGo(TOUR.indexOf(list[pos]));
}
function tourGo(i) {
  const E = tourEls;
  tourI = i;
  const s = TOUR[i];
  if ($('view-' + s.view).hidden) show(s.view);
  if (s.view === 'settings') {
    const want = s.grp || null;
    if (setGrp !== want) { if (want) openGrp(want); else { setGrp = null; renderSetMenu(); } }
  }
  let tg = s.sel ? document.querySelector(s.sel) : null;
  if (tg && s.up) tg = tg.closest(s.up) || tg;
  tourTarget = tg && tg.getClientRects().length ? tg : null;
  const list = tourList();
  const pos = list.indexOf(s);
  E.n.textContent = (pos + 1) + ' of ' + list.length;
  E.t.textContent = s.t;
  E.p.textContent = s.p;
  E.back.setAttribute('aria-disabled', pos === 0 ? 'true' : 'false');
  E.next.textContent = pos === list.length - 1 ? 'Done' : 'Next';
  E.skip.hidden = pos === list.length - 1;
  tourFit();
  E.body.scrollTop = 0;
  E.next.focus({ preventScroll: true });
}
// Scroll the page to this step's target, then place the highlight and the card.
function tourFit() {
  if (!tourEls) return;
  const E = tourEls;
  tourPlace(); // sizes the card
  if (!tourTarget) window.scrollTo(0, 0);
  else if (getComputedStyle(tourTarget).position !== 'fixed') {
    const r = tourTarget.getBoundingClientRect();
    let top = (E.wrap.clientHeight - r.height) / 2;
    if (top < E.card.offsetHeight + 26) top = document.querySelector('.top').offsetHeight + 12; // no room for the card when centred
    window.scrollTo(0, window.scrollY + r.top - top);
  }
  tourY = window.scrollY;
  tourPlace();
}
function tourPlace() {
  if (!tourEls) return;
  const E = tourEls;
  const vw = E.wrap.clientWidth, vh = E.wrap.clientHeight;
  const cw = Math.min(360, vw - 24);
  E.card.style.width = cw + 'px';
  E.card.style.maxHeight = vh - 16 + 'px';
  const ch = E.card.offsetHeight;
  if (!tourTarget) {
    E.spot.hidden = true;
    E.wrap.classList.add('dim');
    E.card.style.left = Math.round((vw - cw) / 2) + 'px';
    E.card.style.top = Math.round(Math.max(8, (vh - ch) / 2)) + 'px';
    return;
  }
  E.wrap.classList.remove('dim');
  E.spot.hidden = false;
  const r = tourTarget.getBoundingClientRect();
  const pad = 6;
  const top = Math.max(r.top - pad, 4), bot = Math.min(r.bottom + pad, vh - 4);
  E.spot.style.left = Math.round(r.left - pad) + 'px';
  E.spot.style.top = Math.round(top) + 'px';
  E.spot.style.width = Math.round(r.width + pad * 2) + 'px';
  E.spot.style.height = Math.round(Math.max(0, bot - top)) + 'px';
  let y;
  if (bot + 12 + ch <= vh - 8) y = bot + 12;
  else if (top - 12 - ch >= 8) y = top - 12 - ch;
  else y = top > vh / 3 ? 8 : vh - ch - 8; // no full gap: leave the start of the target showing
  const x = Math.min(Math.max(12, r.left + r.width / 2 - cw / 2), vw - cw - 12);
  E.card.style.left = Math.round(x) + 'px';
  E.card.style.top = Math.round(Math.max(8, y)) + 'px';
}
function tourKey(e) {
  if (!tourEls) return;
  if (e.key === 'Escape') { e.preventDefault(); tourEnd(); return; }
  const mod = e.altKey || e.ctrlKey || e.metaKey;
  if (e.key === 'ArrowRight' && !mod) { e.preventDefault(); tourStep(1); return; }
  if (e.key === 'ArrowLeft' && !mod) { e.preventDefault(); tourStep(-1); return; }
  const by = { ArrowUp: -48, ArrowDown: 48, PageUp: -160, PageDown: 160, Home: -1e5, End: 1e5 }[e.key];
  if (by) { e.preventDefault(); tourEls.body.scrollTop += by; return; }
  // Space and Enter press the focused tour button, and do nothing anywhere else.
  if ((e.key === ' ' || e.key === 'Enter') && !tourEls.card.contains(document.activeElement)) { e.preventDefault(); return; }
  if (e.key === 'Tab') { // keep focus on the tour card
    const f = [tourEls.skip, tourEls.back, tourEls.next].filter((b) => b.getAttribute('aria-disabled') !== 'true');
    const at = f.indexOf(document.activeElement);
    e.preventDefault();
    f[(at + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
  }
}
function tourEnd() {
  if (!tourEls) return;
  tourEls.wrap.remove();
  tourEls = null;
  tourTarget = null;
  tourUndo.splice(0).forEach((f) => f());
  tourMark();
  render();
  if (tourPrev && tourPrev.isConnected && !tourPrev.closest('[hidden]')) tourPrev.focus();
}
$('tour-hi-go').addEventListener('click', tourStart);
$('tour-hi-no').addEventListener('click', () => { tourMark(); $('tour-hi').hidden = true; });

// ---- Talk To Type (v18): speech to text for long text boxes ----
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
let dict = null; // { rec, ta, btn, msg, base, stopped, heard }

function dictEnd() {
  if (!dict) return;
  const d = dict; dict = null;
  d.btn.textContent = 'Talk To Type';
  d.btn.setAttribute('aria-pressed', 'false');
  d.btn.classList.remove('on');
  if (!d.msg.dataset.err) d.msg.textContent = '';
}
function dictStop() {
  if (!dict) return;
  dict.stopped = true;
  try { dict.rec.stop(); } catch (e) { dictEnd(); }
}
function dictListen(d) {
  // One phrase per run (more reliable on Android than continuous mode); restart until Stop.
  const rec = new SpeechRec();
  rec.lang = navigator.language || 'en-CA';
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;
  d.rec = rec;
  d.base = d.ta.value.replace(/\s+$/, '');
  rec.onresult = (e) => {
    let t = '';
    for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
    t = t.trim();
    if (!t) return;
    d.heard = true;
    const startCap = !d.base || /[.!?]$/.test(d.base);
    if (startCap) t = t.charAt(0).toUpperCase() + t.slice(1);
    let v = d.base ? d.base + ' ' + t : t;
    const max = Number(d.ta.getAttribute('maxlength')) || 0;
    if (max && v.length > max) v = v.slice(0, max);
    d.ta.value = v;
    d.ta.dispatchEvent(new Event('input', { bubbles: true }));
  };
  rec.onerror = (e) => {
    const why = {
      'not-allowed': 'The microphone is blocked. Allow it for this site in your browser settings, then try again.',
      'service-not-allowed': 'The microphone is blocked. Allow it for this site in your browser settings, then try again.',
      'audio-capture': 'No microphone found.',
      'network': 'Talk To Type needs an internet connection here. Check your signal and try again.',
      'language-not-supported': 'Your phone’s language isn’t supported for Talk To Type.'
    }[e.error];
    if (why) { d.stopped = true; d.msg.dataset.err = '1'; d.msg.textContent = why; }
    else if (e.error === 'no-speech' && !d.heard) { d.stopped = true; d.msg.dataset.err = '1'; d.msg.textContent = 'Didn’t hear anything. Tap Talk To Type and start speaking.'; }
  };
  rec.onend = () => {
    if (dict === d && !d.stopped && d.ta.isConnected) {
      try { dictListen(d); return; } catch (e) { /* fall through */ }
    }
    if (dict === d) dictEnd();
  };
  rec.start();
}
const TALKKEY = 'repbook.talk';
let talkOk = false;
try { talkOk = localStorage.getItem(TALKKEY) === 'ok'; } catch (e) { /* ask each time */ }
async function dictStart(ta, btn, msg) {
  if (dict) { const same = dict.ta === ta; dictStop(); if (same) return; }
  if (!talkOk) {
    if (!(await ask('Talk To Type uses your browser\'s speech service, which may send your voice to a company like Apple or Google. Book Of Mine doesn\'t keep the audio. Avoid saying private customer details. Use it?', { ok: 'Use Talk To Type', no: 'Not Now' }))) return;
    talkOk = true;
    try { localStorage.setItem(TALKKEY, 'ok'); } catch (e) { /* asks again next time */ }
  }
  delete msg.dataset.err;
  const d = { ta, btn, msg, stopped: false, heard: false };
  dict = d;
  btn.textContent = 'Stop';
  btn.setAttribute('aria-pressed', 'true');
  btn.classList.add('on');
  msg.textContent = 'Listening… tap Stop when you’re done.';
  try { dictListen(d); }
  catch (e) { d.msg.dataset.err = '1'; d.msg.textContent = 'Talk To Type couldn’t start. Try again.'; dictEnd(); }
}
function dictSetup() {
  if (!SpeechRec) return; // Browser has no speech to text: no buttons.
  document.querySelectorAll('.field textarea').forEach((ta) => {
    const label = ta.closest('label');
    if (!label || label.nextElementSibling?.classList.contains('dict')) return;
    const row = document.createElement('div');
    row.className = 'dict';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'link dict-btn';
    btn.textContent = 'Talk To Type';
    btn.setAttribute('aria-pressed', 'false');
    const name = label.querySelector('span')?.textContent || 'this box';
    btn.setAttribute('aria-label', 'Talk To Type into ' + name);
    const msg = document.createElement('span');
    msg.className = 'dict-msg';
    msg.setAttribute('role', 'status');
    btn.addEventListener('click', () => dictStart(ta, btn, msg));
    row.append(btn, msg);
    label.after(row);
  });
  // Closing any sheet stops listening and clears old messages.
  document.querySelectorAll('dialog').forEach((dl) => dl.addEventListener('close', () => {
    if (dict && dl.contains(dict.ta)) dictStop();
    dl.querySelectorAll('.dict-msg').forEach((m) => { if (!dict || !dl.contains(dict.ta)) { m.textContent = ''; delete m.dataset.err; } });
  }));
}
dictSetup();

// ---- Monthly check-in (v20) ----
const CHKKEY = 'repbook.checkin';
function prevMonthOf(ym) { let [y, m] = ym.split('-').map(Number); m--; if (!m) { m = 12; y--; } return y + '-' + pad(m); }
function checkinDone(ym) { try { localStorage.setItem(CHKKEY, ym); } catch (e) { /* shows again next time */ } renderCheckin(); }
function renderCheckin() {
  const box = $('tod-check');
  const ym = thisMonth(), pm = prevMonthOf(ym);
  let seen = '';
  try { seen = localStorage.getItem(CHKKEY) || ''; } catch (e) { /* none */ }
  const typed = db.months.find((m) => m.month === pm);
  const row = monthRow(pm);
  box.replaceChildren();
  // Nothing logged or entered for last month (like your first month on Book Of Mine): no wrap-up (v31).
  if (seen === ym || !row || !(db.accounts.length || db.months.length) || tourEls) { box.hidden = true; return; }
  box.hidden = false;
  const pn = MONTHS[Number(pm.slice(5)) - 1], cn = MONTHS[Number(ym.slice(5)) - 1];
  const st = planAt(pm), was = targetOf(st), goal = db.settings.target; // was: last month's target
  box.append(el('h2', null, pn + ' Wrap-Up'));
  if (row) {
    const bv = basisVal(row) || 0;
    const k = el('div', 'kpis two-only');
    const kpi = (label, val, sub) => { const d = el('div', 'kpi'); d.append(el('small', null, label), el('b', null, val), el('span', null, sub)); k.append(d); };
    kpi(basisWord(st), money(bv), was ? (bv >= was ? 'Target hit' : money(was - bv) + ' short') : (typed && !row.logged ? 'From your Commission entry' : 'From sales logged'));
    const ex = expected(row);
    kpi('Commission', ex == null ? '—' : money(ex), ex == null ? 'Add GP to work it out' : 'At your plan');
    box.append(k);
    if (was) box.append(bar(pn + ' vs Target', bv, was, basisWord(st)));
    if (was && bv >= was) box.append(el('p', 'chk-win', 'You hit your target. Nice work.'));
    if (!typed) box.append(el('p', 'hint', 'This is from the sales you logged. Enter the final ' + basisWord(st) + ' from your pay statement when you have it.'));
  } else box.append(el('p', 'hint', 'Nothing was entered for ' + pn + '.'));
  box.append(el('p', 'chk-q', goal ? 'Your target for ' + cn + ' is ' + money(goal) + '. Keep it or change it?' : 'Want to set a target for ' + cn + '?'));
  const acts = el('div', 'row-btns');
  if (!typed) {
    const eg = el('button', 'btn', 'Enter Final ' + basisWord(st));
    eg.type = 'button';
    eg.addEventListener('click', () => { openMonth(null); $('f-mon').elements.month.value = pm; monPreview(); });
    acts.append(eg);
  }
  const ct = el('button', 'btn', goal ? 'Change Target' : 'Set Target');
  ct.type = 'button';
  ct.addEventListener('click', openTarget);
  const ok = el('button', 'btn primary', goal ? 'Keep ' + money(goal) : 'Not Now');
  ok.type = 'button';
  ok.addEventListener('click', () => checkinDone(ym));
  acts.append(ct, ok);
  box.append(acts);
}

// ---- Follow-up reminders (v20) ----
// No server, so Book Of Mine can't wake a closed phone. It notifies when opened (once a day), and Add To Calendar covers set-time alarms.
const NOTEKEY = 'repbook.notified';
const canNotify = () => 'Notification' in window;
async function showNote(title, body) {
  const opt = { body, tag: 'repbook-due', icon: 'icon-192.png', badge: 'icon-192.png', data: { url: './#today' } };
  try {
    const reg = navigator.serviceWorker && (await navigator.serviceWorker.getRegistration());
    if (reg) { await reg.showNotification(title, opt); return true; }
  } catch (e) { /* try the plain way */ }
  try { new Notification(title, opt); return true; } catch (e) { return false; }
}
async function notifyDue() {
  if (!db.settings.notify || !canNotify() || Notification.permission !== 'granted') return;
  const t = todayStr();
  let last = '';
  try { last = localStorage.getItem(NOTEKEY) || ''; } catch (e) { /* none */ }
  if (last === t) return;
  const due = db.accounts.filter((a) => a.next && a.next <= t).sort((x, y) => (x.next < y.next ? -1 : 1));
  if (!due.length) return;
  const names = due.slice(0, 4).map((a) => a.name).join(', ') + (due.length > 4 ? ' and ' + (due.length - 4) + ' more' : '');
  const late = due.filter((a) => a.next < t).length;
  if (await showNote(plural(due.length, 'follow-up') + ' due' + (late ? ' (' + late + ' late)' : ' today'), names)) {
    try { localStorage.setItem(NOTEKEY, t); } catch (e) { /* may repeat */ }
  }
}
const notifyMsg = (t, bad) => { const m = $('set-notify-msg'); m.textContent = t; m.classList.toggle('err', !!bad); };
$('set-notify').addEventListener('change', async (e) => {
  const box = e.target;
  if (!box.checked) { db.settings.notify = false; save(); notifyMsg('Reminders are off.'); return; }
  if (!canNotify()) {
    box.checked = false;
    notifyMsg('This browser can\u2019t show notifications. On iPhone, add Book Of Mine to your Home Screen first (Share, then Add To Home Screen) and turn this on from there.', true);
    return;
  }
  let p = Notification.permission;
  if (p === 'default') { try { p = await Notification.requestPermission(); } catch (err) { p = 'denied'; } }
  if (p !== 'granted') {
    box.checked = false;
    notifyMsg('Notifications are blocked for Book Of Mine. Allow them in your phone or browser settings, then try again.', true);
    return;
  }
  db.settings.notify = true;
  save();
  const sent = await showNote('Reminders are on', 'Book Of Mine will let you know when follow-ups are due.');
  notifyMsg(sent ? 'Reminders are on. You should see a test notification now.' : 'Reminders are on.');
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') notifyDue(); });
setInterval(notifyDue, 30 * 60 * 1000);
setTimeout(notifyDue, 1500);

// Add To Calendar: a one-event .ics file with an alert at 9 am on the follow-up day.
function icsFor(a) {
  const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const fold = (line) => { const out = []; while (line.length > 73) { out.push(line.slice(0, 73)); line = ' ' + line.slice(73); } out.push(line); return out.join('\r\n'); };
  const d = a.next.replace(/-/g, '');
  const what = (TYPE_WORD[a.nextType] || 'Follow up') + ': ' + a.name;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const desc = [a.nextNote, whoText(a.contact, a.role), a.phone, a.email].filter(Boolean).join('\n');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Book Of Mine//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    'UID:' + uid() + '@repbook', 'DTSTAMP:' + stamp, 'DTSTART:' + d + 'T090000', 'DTEND:' + d + 'T091500', 'SUMMARY:' + esc(what)];
  if (desc) lines.push('DESCRIPTION:' + esc(desc));
  if (a.address) lines.push('LOCATION:' + esc(a.address));
  lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(what), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
function addToCalendar(a) {
  const url = URL.createObjectURL(new Blob([icsFor(a)], { type: 'text/calendar' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'follow-up-' + (a.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'account') + '.ics';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// ---- Quotes (v21) ----
let qtEdit = null, qtAcct = null, qtShowClosed = false, qtAll = false;
function quoteItem(q, withName) {
  const li = el('li');
  const b = el('button', 'card-b');
  b.type = 'button';
  const top = el('div', 'card-top');
  const age = daysSince(q.d);
  top.append(el('b', null, withName ? acctName(q.acct) : (q.what || 'Quote')),
    el('span', 'age' + (q.stage === 'open' && age >= 14 ? ' qt-old' : ''), q.stage === 'open' ? 'Quoted ' + ageText(age).toLowerCase() : dayLabel(q.closed || q.d, true)));
  b.append(top);
  const amt = el('div', 'amt');
  amt.append(el('span', 'amt-n', q.amount == null ? 'No amount' : money(q.amount)));
  if (q.stage !== 'open') amt.append(el('span', 'pill qt-' + q.stage, q.stage === 'won' ? 'Won' : 'Lost'));
  b.append(amt);
  const extra = [withName ? q.what : '', q.stage === 'lost' && q.why ? 'Lost: ' + q.why : '', q.note].filter(Boolean).join(' · ');
  if (extra) b.append(el('span', 'card-sub', extra));
  b.addEventListener('click', () => openQuoteView(q.id));
  li.append(b);
  return li;
}
function renderQuotes() {
  const open = db.quotes.filter((q) => q.stage === 'open').sort((x, y) => (x.d < y.d ? -1 : x.d > y.d ? 1 : 0));
  const cut = (() => { const d = new Date(); d.setDate(d.getDate() - 90); return dayStr(d); })();
  const closed = db.quotes.filter((q) => q.stage !== 'open' && (q.closed || q.d) >= cut).sort((x, y) => ((x.closed || x.d) < (y.closed || y.d) ? 1 : -1));
  $('qt-wrap').hidden = !open.length && !closed.length;
  const total = open.reduce((s, q) => s + (q.amount || 0), 0);
  $('qt-total').textContent = open.length ? plural(open.length, 'open quote') + ' · ' + money(total) : 'No open quotes';
  $('qt-list').replaceChildren(...(qtAll ? open : open.slice(0, 4)).map((q) => quoteItem(q, true)));
  if (open.length > 4) {
    const li = el('li');
    const b = el('button', 'link qt-more', qtAll ? 'Show Fewer' : 'Show All ' + open.length + ' Open Quotes');
    b.type = 'button';
    b.addEventListener('click', () => { qtAll = !qtAll; renderQuotes(); });
    li.append(b);
    $('qt-list').append(li);
  }
  const won = closed.filter((q) => q.stage === 'won');
  $('qt-more').hidden = !closed.length;
  $('qt-more').textContent = qtShowClosed ? 'Hide Won And Lost' : 'Won And Lost, Last 90 Days (' + won.length + ' of ' + closed.length + ' won)';
  $('qt-closed').hidden = !qtShowClosed;
  $('qt-closed').replaceChildren(...(qtShowClosed ? closed.map((q) => quoteItem(q, true)) : []));
}
$('qt-more').addEventListener('click', () => { qtShowClosed = !qtShowClosed; renderQuotes(); });
// Read-only look at one quote (v30). Edit opens the form.
let qvId = null;
function openQuoteView(id) {
  const q = db.quotes.find((x) => x.id === id);
  if (!q) return;
  qvId = id;
  $('qv-name').textContent = acctName(q.acct);
  const age = daysSince(q.d);
  $('qv-date').textContent = 'Quoted ' + dayLabel(q.d) + (q.stage === 'open' ? ' · ' + ageText(age).toLowerCase() : '');
  $('qv-amt').textContent = q.amount == null ? 'No amount' : money(q.amount, Math.round(q.amount * 100) % 100 !== 0);
  const st = $('qv-stage');
  st.textContent = q.stage === 'won' ? 'Won' : q.stage === 'lost' ? 'Lost' : 'Open';
  st.className = q.stage === 'open' && age >= 14 ? 'qt-old' : '';
  $('qv-stage-s').textContent = q.stage === 'open' ? (age >= 14 ? 'Getting old, follow up' : '') : q.closed ? 'Closed ' + dayLabel(q.closed, true) : '';
  const dl = $('qv-fields');
  dl.replaceChildren();
  const add = (label, val) => { if (!val) return; const d = el('div'); d.append(el('dt', null, label), el('dd', null, val)); dl.append(d); };
  add('What It Is For', q.what || 'Not entered');
  if (q.stage === 'lost') add('Why Lost', q.why);
  add('Note', q.note);
  $('qv-close').hidden = q.stage !== 'open';
  $('qv-acct').hidden = $('dlg-view').open && openId === q.acct;
  const dlg = $('dlg-qv');
  if (!dlg.open) dlg.showModal();
}
$('qv-edit').addEventListener('click', () => { $('dlg-qv').close(); openQuote(qvId); });
$('qv-acct').addEventListener('click', () => { const q = db.quotes.find((x) => x.id === qvId); $('dlg-qv').close(); if (q) openView(q.acct); });

function openQuote(id, acctId) {
  const f = $('f-qt');
  const q = id ? db.quotes.find((x) => x.id === id) : null;
  qtEdit = q ? q.id : null;
  qtAcct = q ? q.acct : acctId;
  const a = db.accounts.find((x) => x.id === qtAcct);
  if (!a) return;
  $('f-qt-h').textContent = q ? 'Edit Quote' : 'New Quote';
  $('f-qt-acct').textContent = a.name;
  f.elements.what.value = q ? q.what : '';
  f.elements.amount.value = q && q.amount != null ? q.amount : '';
  f.elements.d.value = q ? q.d : todayStr();
  f.elements.stage.value = q ? q.stage : 'open';
  f.elements.note.value = q ? q.note : '';
  const fu = (() => { const d = new Date(); d.setDate(d.getDate() + 7); return dayStr(d); })();
  f.elements.fu.value = q || a.next ? '' : fu;
  $('f-qt-fu').hidden = !!q || !!a.next;
  $('f-qt-has').hidden = !!q || !a.next;
  if (a.next) $('f-qt-has').textContent = 'This account already has a follow-up, so it stays as it is: ' + TYPE_WORD[a.nextType] + ' on ' + dayLabel(a.next) + (a.nextNote ? ', ' + a.nextNote : '') + '.';
  $('f-qt-del').hidden = !q;
  $('f-qt-err').textContent = '';
  const dl = $('dlg-qt');
  if (!dl.open) dl.showModal();
  if (!q) f.elements.what.focus();
}
$('f-qt').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const err = $('f-qt-err');
  const raw = f.elements.amount.value.replace(/[$,\s]/g, '');
  const amount = raw === '' ? null : Number(raw);
  if (amount != null && !(isFinite(amount) && amount >= 0 && amount <= 1e9)) { err.textContent = 'Amount should be a number, like 12500.'; f.elements.amount.focus(); return; }
  if (!f.elements.what.value.trim() && amount == null) { err.textContent = 'Add what it’s for or an amount.'; f.elements.what.focus(); return; }
  const old = qtEdit ? db.quotes.find((x) => x.id === qtEdit) : null;
  const stage = f.elements.stage.value;
  const rec = clean({ accounts: [{ id: qtAcct, name: 'x' }], quotes: [{
    id: qtEdit || uid(), acct: qtAcct, d: f.elements.d.value || todayStr(), what: f.elements.what.value, amount, stage, note: f.elements.note.value,
    closed: stage === 'open' ? '' : old && old.stage === stage && old.closed ? old.closed : todayStr()
  }] }).quotes[0];
  if (!rec) { err.textContent = 'Check the date.'; return; }
  const i = db.quotes.findIndex((x) => x.id === rec.id);
  if (i >= 0) db.quotes[i] = rec; else db.quotes.push(rec);
  // A new quote can set the account's next follow-up, but never replaces one (v37).
  const fu = f.elements.fu.value;
  const a = db.accounts.find((x) => x.id === qtAcct);
  if (!old && fu && isDay(fu) && a && !a.next) {
    a.next = fu; a.nextType = 'call'; a.nextNote = ('Quote: ' + (rec.what || money(rec.amount))).slice(0, 200);
  }
  if (old && old.why && rec.stage === 'lost') rec.why = old.why;
  save();
  $('dlg-qt').close();
  render();
  if (stage !== 'open' && (!old || old.stage !== stage)) afterQuoteClosed(rec);
});
// Won or Lost straight from the quote (v31): no need to go through Edit.
async function closeQuote(stage) {
  const q = db.quotes.find((x) => x.id === qvId);
  if (!q || q.stage === stage) return;
  q.stage = stage;
  q.closed = todayStr();
  if (stage !== 'lost') q.why = '';
  save();
  $('dlg-qv').close();
  render();
  afterQuoteClosed(q);
}
$('qv-won').addEventListener('click', () => closeQuote('won'));
$('qv-lost').addEventListener('click', () => closeQuote('lost'));
// After a quote is won or lost (v31): clear its follow-up, ask why a lost one was lost, offer to log a won one as a sale.
async function afterQuoteClosed(q) {
  const a = db.accounts.find((x) => x.id === q.acct);
  if (a && a.next) {
    const auto = a.nextNote === ('Quote: ' + (q.what || money(q.amount))).slice(0, 200);
    const soon = daysUntil(a.next) <= 14;
    const label = TYPE_WORD[a.nextType] + (a.nextNote ? ': ' + a.nextNote : '');
    if (auto || (soon && (await ask(a.name + ' still has a follow-up set (' + label + '). Clear it now that the quote is ' + (q.stage === 'won' ? 'won' : 'lost') + '?', { ok: 'Clear It', no: 'Keep It' })))) {
      a.next = ''; a.nextNote = ''; a.nextType = 'call';
      save();
      render();
    }
  }
  if (q.stage === 'lost') {
    const why = await ask('Why was it lost? It helps next time.', { input: q.why || '', label: 'Reason (e.g. price, went with Wolseley)', ok: 'Save', no: 'Skip' });
    if (why && why.trim()) { q.why = str(why.trim(), 200); save(); render(); }
    return;
  }
  if (q.stage === 'won' && db.settings.trackSales) {
    if (await ask('Nice. Log it as a sale now?', { ok: 'Log Sale', no: 'Not Now' })) {
      openOrder(null, q.acct);
      const fo = $('f-ord');
      if (q.amount != null) fo.elements.sale.value = q.amount;
      fo.elements.note.value = q.what;
      ordPreview();
    }
  }
}
$('f-qt-del').addEventListener('click', async () => {
  if (!qtEdit || !(await ask('Delete this quote?', { ok: 'Delete', danger: true }))) return;
  db.quotes = db.quotes.filter((x) => x.id !== qtEdit);
  save();
  $('dlg-qt').close();
  render();
});

// ---- Backup reminder (v21) ----
const BAKKEY = 'repbook.backup', BAKSNOOZE = 'repbook.backupSnooze';
function renderBackupNudge() {
  const box = $('tod-bak');
  let last = '', snooze = '';
  try { last = localStorage.getItem(BAKKEY) || ''; snooze = localStorage.getItem(BAKSNOOZE) || ''; } catch (e) { /* none */ }
  const t = todayStr();
  const age = last ? daysSince(last) : Infinity;
  // Never backed up: wait until you've used Book Of Mine for a week, so day one isn't a pile of reminders (v31).
  let first = t;
  for (const a of db.accounts) { if (a.added && a.added < first) first = a.added; for (const l of a.log) if (l.d < first) first = l.d; }
  for (const o of db.orders) if (o.d < first) first = o.d;
  const used = last || db.settings.backupEvery === 1 || daysSince(first) >= 7 || !db.accounts.some((a) => a.added); // older books (no added dates) keep the old rule
  const show = db.accounts.length >= 3 && age >= db.settings.backupEvery && used && !(snooze && snooze > t) && !tourEls && $('tod-start').hidden;
  box.hidden = !show;
  if (!show) return;
  $('tod-bak-t').textContent = last ? 'Your last backup was ' + plural(age, 'day') + ' ago.' : 'You haven’t saved a backup yet.';
}
$('tod-bak-go').addEventListener('click', () => $('d-export').click());
$('tod-bak-no').addEventListener('click', () => {
  const d = new Date(); d.setDate(d.getDate() + (db.settings.backupEvery === 1 ? 1 : 3));
  try { localStorage.setItem(BAKSNOOZE, dayStr(d)); } catch (e) { /* fine */ }
  renderBackupNudge();
});
// ---- Daily copies (v42) ----
// The book as it was when it was first opened each day, newest 7 kept. They live in IndexedDB, not localStorage,
// so they can never use up the room the book itself needs to save.
// Keys are days (2027-01-01), plus 'undo': what was here just before the last Go Back.
const DAYS_DB = 'repbook.days', DAYS_KEEP = 7;
let daysErr = false;
function daysRun(mode, fn) {
  return new Promise((res, rej) => {
    const open = indexedDB.open(DAYS_DB, 1);
    open.onupgradeneeded = () => open.result.createObjectStore('days');
    open.onerror = () => rej(open.error);
    open.onsuccess = () => {
      const d = open.result;
      try {
        const tx = d.transaction('days', mode);
        const out = fn(tx.objectStore('days'));
        tx.oncomplete = () => { d.close(); res(out && out.result); };
        tx.onerror = tx.onabort = () => { d.close(); rej(tx.error); };
      } catch (e) { d.close(); rej(e); }
    };
  });
}
const hasBook = (b) => b.accounts.length || b.orders.length || b.quotes.length || b.months.length;
let copiedDay = '';
async function dailyCopy() {
  const t = todayStr();
  if (copiedDay === t) return;
  // From what's saved, not what's in memory: another tab may have saved since this one loaded.
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    const d = raw && JSON.parse(raw);
    if (!d || !isBook(d) || !hasBook(clean(d))) return;
  } catch (e) { return; } // unreadable data never becomes a daily copy
  copiedDay = t;
  try {
    await daysRun('readwrite', (st) => {
      const rq = st.getAllKeys();
      rq.onsuccess = () => {
        const days = rq.result.filter(isDay);
        if (!days.includes(t)) { st.put({ raw, at: Date.now() }, t); days.push(t); }
        days.sort().slice(0, -DAYS_KEEP).forEach((k) => st.delete(k));
      };
    });
    daysErr = false;
  } catch (e) { copiedDay = ''; daysErr = true; }
}
async function daysList() {
  const out = [];
  await daysRun('readonly', (st) => {
    st.openCursor().onsuccess = (e) => {
      const c = e.target.result;
      if (!c) return;
      try { out.push({ k: c.key, at: c.value.at, book: clean(JSON.parse(c.value.raw)) }); } catch (x) { /* skip it */ }
      c.continue();
    };
  });
  return out.sort((x, y) => (x.k === 'undo' ? -1 : y.k === 'undo' ? 1 : x.k < y.k ? 1 : -1));
}
async function daysDrop() {
  try { await daysRun('readwrite', (st) => st.clear()); return true; } catch (e) { return !window.indexedDB; }
}
const dayName = (x) => (x.k === 'undo' ? 'Before You Went Back' : 'Start Of ' + dayLabel(x.k, true));
const bookSize = (b) => [plural(b.accounts.length, 'account'), plural(b.orders.length, 'sale'), plural(b.months.length, 'month')].join(', ');
let daysTurn = 0;
async function renderDays() {
  const turn = ++daysTurn;
  let list = [], bad = daysErr;
  try { list = await daysList(); } catch (e) { bad = true; }
  if (turn !== daysTurn) return; // a newer draw is on its way
  $('day-list').replaceChildren(...list.map((x) => {
    const li = el('li');
    const w = el('div');
    w.append(el('b', null, dayName(x)), el('small', null, bookSize(x.book)));
    const b = el('button', 'btn', 'Go Back');
    b.type = 'button';
    b.setAttribute('aria-label', 'Go back to ' + dayName(x));
    b.addEventListener('click', () => goBack(x));
    li.append(w, b);
    return li;
  }));
  $('day-none').hidden = !!list.length && !bad;
  $('day-none').textContent = bad ? 'This browser couldn\'t make or open daily copies, so save a backup often.' : 'No copies yet. The first one is made the next day you open Book Of Mine.';
  $('day-del').hidden = !list.length;
}
async function goBack(x) {
  const undo = x.k === 'undo';
  if (!(await ask((undo ? 'Put back what was here before you went back?' : 'Go back to the start of ' + dayLabel(x.k) + '?') + ' It has ' + bookSize(x.book) + ', plus the plan and settings from then. Anything newer goes away, but a copy of what\'s here now is kept so you can undo this.', { ok: 'Go Back', danger: true })) || !(await letGo())) return;
  const was = JSON.stringify(db), keep = hasBook(db);
  let wasRaw = null;
  try { wasRaw = localStorage.getItem(KEY); localStorage.setItem(KEY, JSON.stringify(x.book)); }
  catch (e) { ask('There isn\'t enough room on this device for that copy, so nothing was changed.', { alone: true }); return; }
  try { if (keep) await daysRun('readwrite', (st) => st.put({ raw: was, at: Date.now() }, 'undo')); }
  catch (e) {
    try { if (wasRaw == null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, wasRaw); } catch (err) { /* it fitted a moment ago */ }
    ask('Book Of Mine couldn\'t keep a copy of what\'s here now, so nothing was changed.', { alone: true });
    return;
  }
  db = x.book;
  startSet({ off: true });
  save();
  renderSettings();
  render();
  toast(undo ? 'Put back.' : 'You\'re back to the start of ' + dayLabel(x.k, true) + '.');
  dMsg(undo ? 'Put back.' : 'You\'re back to the start of ' + dayLabel(x.k) + '. To undo, pick Before You Went Back.' + rescueKept());
}
$('day-del').addEventListener('click', async () => {
  if (!(await ask('Delete all the daily copies? This can\'t be undone. Your book stays, and a new copy is made the next day you open Book Of Mine.', { ok: 'Delete Copies', danger: true }))) return;
  const ok = await daysDrop();
  toast(ok ? 'Daily copies deleted.' : 'The daily copies couldn\'t be deleted. Try again.');
  renderDays();
});
const dailyCheck = () => { if (document.visibilityState === 'visible') dailyCopy().then(() => { if (!$('view-settings').hidden && !$('day-list').closest('[data-grp]').hidden) renderDays(); }); };
document.addEventListener('visibilitychange', dailyCheck);
window.addEventListener('pageshow', dailyCheck);
setInterval(() => { if (copiedDay !== todayStr()) dailyCheck(); }, 60 * 1000);
// ---- Saved data that couldn't be read ----
function renderRescue() {
  const has = rescued().length > 0;
  $('tod-resc').hidden = !has && heldRaw == null;
  $('tod-resc-t').textContent = heldRaw != null
    ? 'There\'s no room on this device to keep a copy of it, so Book Of Mine won\'t save anything new yet. Tap Download Copy first, then restore your last backup, or go back to a daily copy.'
    : 'A copy of it was kept on this device. Restore a backup, or go back to a daily copy. You can also download the copy: someone technical may be able to get your accounts out of it.';
  $('tod-resc-del').hidden = heldRaw != null;
}
const rescueKept = () => (rescued().length ? ' The copy of the data Book Of Mine couldn\'t read is still on this device. You can delete it on Today.' : '');
function rescueDrop() {
  heldRaw = null;
  try { RESCUE_KEYS.forEach((k) => localStorage.removeItem(k)); } catch (e) { /* storage is off */ }
}
// Before replacing unreadable data that has no copy: ask. True means go ahead.
async function letGo() {
  if (heldRaw == null) return true;
  if (!(await ask('Book Of Mine couldn\'t read your earlier data and there\'s no copy of it on this device. Going ahead replaces it for good. Check the download is in your files first.', { ok: 'Replace It', danger: true }))) return false;
  heldRaw = null;
  return true;
}
async function rescueDownload() {
  const texts = rescued();
  if (heldRaw != null && !texts.includes(heldRaw)) texts.push(heldRaw);
  if (!texts.length) { renderRescue(); return; }
  const a = el('a');
  a.href = URL.createObjectURL(new Blob([texts.join('\n\n----- Next Copy -----\n\n')], { type: 'text/plain' }));
  a.download = 'book-of-mine-rescued-' + todayStr() + '.txt';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  if (heldRaw == null) { toast('Copy saved to your downloads.'); return; }
  if (await letGo()) { save(); render(); }
}
$('tod-resc-get').addEventListener('click', rescueDownload);
$('tod-resc-go').addEventListener('click', () => { show('settings'); openGrp('data'); });
$('tod-resc-del').addEventListener('click', async () => {
  if (!(await ask('Delete the copy of the data Book Of Mine couldn\'t read? This can\'t be undone. What\'s in Book Of Mine now stays.', { ok: 'Delete Copy', danger: true }))) return;
  rescueDrop();
  save(); // replaces the unreadable text too, if nothing has been saved since
  render();
});
// Keep pop-ups above the on-screen keyboard (v26). iPhone Safari doesn't shrink the page when the keyboard opens.
if (window.visualViewport) {
  const vv = window.visualViewport;
  const fitKb = () => {
    const kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
    document.documentElement.style.setProperty('--kb', (kb > 60 ? kb : 0) + 'px');
  };
  vv.addEventListener('resize', fitKb);
  vv.addEventListener('scroll', fitKb);
  fitKb();
}
document.addEventListener('focusin', (e) => {
  const t = e.target;
  if (!t.matches || !t.matches('dialog input, dialog textarea, dialog select')) return;
  setTimeout(() => { if (document.activeElement === t) t.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 350);
});
// Ask the browser to keep Book Of Mine's data even when the phone is low on space.
if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then((p) => { if (!p) navigator.storage.persist(); }).catch(() => {});

let drawnDay = '';
// Left open overnight: redraw once the date has changed (v35). Not on Settings, where it would drop a half-typed plan
// (the other tabs are drawn when you go to them), and not under the tour.
function newDay() {
  const t = todayStr();
  if (document.visibilityState !== 'visible' || drawnDay === t || tourEls || !$('view-settings').hidden) return;
  render();
  if ($('dlg-view').open && openId) openView(openId);
}
document.addEventListener('visibilitychange', newDay);
window.addEventListener('pageshow', newDay);
setInterval(newDay, 60 * 1000);
function render() {
  if (ordMonth === drawnDay.slice(0, 7) && drawnDay.slice(0, 7) !== thisMonth()) ordMonth = null; // Sales was on the month in progress: stay on it
  drawnDay = todayStr();
  $('tour-hi').hidden = tourSeen() || !!tourEls;
  applyColor(); // after a restore, sample load or erase too
  document.querySelector('.tabs button[data-view=sales]').hidden = !db.settings.trackSales;
  if (!db.settings.trackSales && !$('view-sales').hidden) { show('today'); return; }
  if (!$('view-today').hidden) renderToday();
  if (!$('view-accounts').hidden) renderAccounts();
  if (!$('view-sales').hidden) renderSales();
  if (!$('view-commission').hidden) renderCommission();
  if (!$('view-settings').hidden) renderSettings();
}
// Another tab changed the data: pick it up.
window.addEventListener('storage', (e) => { if (e.key === KEY) { db = load(); amCache = null; applyColor(); show(loadBad ? 'today' : location.hash.slice(1)); } });
applyColor();
show(loadBad ? 'today' : location.hash.slice(1)); // the unreadable data notice is on Today

// Offline support (works once served over https or from localhost).
if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
