const STORAGE_KEY = "mmt-livestock-prototype-v1";
const today = new Date();
const isoDate = (date) => {
  const adjusted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return adjusted.toISOString().slice(0, 10);
};
const daysFromToday = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return isoDate(date);
};
const demoData = {
  animals: [
    { id: "AN-001", name: "Makhetha", species: "Sheep", breed: "Merino", sex: "Female", dob: "2022-08-14", officialId: "LS-MH-02481", status: "Healthy", notes: "Strong fleece, calm temperament." },
    { id: "AN-002", name: "Lethusang Thakane", species: "Cattle", breed: "Angus cross", sex: "Male", dob: "2021-11-03", officialId: "LS-CA-01836", status: "Healthy", notes: "Breeding bull. Keep pedigree records updated." },
    { id: "AN-003", name: "Morobi", species: "Goat", breed: "Angora", sex: "Female", dob: "2023-02-20", officialId: "LS-GT-03107", status: "Pregnant", dueDate: daysFromToday(18), notes: "Pregnancy confirmed by a veterinary professional." },
    { id: "AN-004", name: "Sophia", species: "Sheep", breed: "Merino", sex: "Female", dob: "2022-10-09", officialId: "LS-MH-02622", status: "Healthy", notes: "" },
    { id: "AN-005", name: "Bokang", species: "Cattle", breed: "Jersey cross", sex: "Female", dob: "2020-06-17", officialId: "LS-CA-01509", status: "Review due", notes: "Monitor body condition and water access." },
    { id: "AN-006", name: "Mamoelo", species: "Goat", breed: "Angora", sex: "Female", dob: "2023-05-12", officialId: "LS-GT-03218", status: "Healthy", notes: "Keep fleece and health records up to date." }
  ],
  health: [
    { id: "H-01", animalId: "AN-001", type: "Vaccination", title: "Clostridial booster", date: daysFromToday(-170), nextDate: daysFromToday(12), provider: "District vet", notes: "Booster follow-up due." },
    { id: "H-02", animalId: "AN-003", type: "Health check", title: "Pregnancy check", date: daysFromToday(-10), nextDate: daysFromToday(20), provider: "District vet", notes: "Confirmed pregnant." },
    { id: "H-03", animalId: "AN-005", type: "Health check", title: "Routine body condition review", date: daysFromToday(-24), nextDate: daysFromToday(2), provider: "Farm record", notes: "Recheck condition and discuss with a vet if concerns continue." },
    { id: "H-04", animalId: "AN-002", type: "Treatment", title: "Tick treatment", date: daysFromToday(-31), nextDate: "", provider: "Farm record", notes: "Follow product label and professional advice." },
    { id: "H-05", animalId: "AN-004", type: "Vaccination", title: "Enterotoxaemia vaccine", date: daysFromToday(-60), nextDate: "", provider: "District vet", notes: "" }
  ],
  feeding: [
    { id: "F-01", animalId: "AN-001", date: daysFromToday(-1), feed: "Pasture + mineral lick", amount: "Free access", notes: "Clean water available." },
    { id: "F-02", animalId: "AN-002", date: daysFromToday(-1), feed: "Grazing + hay", amount: "As required", notes: "Check body condition weekly." },
    { id: "F-03", animalId: "AN-003", date: daysFromToday(-2), feed: "Pasture + clean water", amount: "Free access", notes: "Pregnancy-specific ration to be confirmed with local advisor." }
  ],
  breeding: [
    { id: "B-01", animalId: "AN-003", date: daysFromToday(-132), event: "Pregnancy confirmed", partner: "Lethusang Thakane (AN-002)", outcome: "Expected", notes: "Confirmation by veterinary professional." },
    { id: "B-02", animalId: "AN-001", date: daysFromToday(-94), event: "Mating recorded", partner: "Ram LS-MH-02014", outcome: "Check pending", notes: "Record pregnancy check when completed." }
  ],
  production: [
    { id: "P-01", animalId: "AN-001", date: daysFromToday(-8), metric: "Wool", value: "4.2", unit: "kg", notes: "Fleece weight at shearing." },
    { id: "P-02", animalId: "AN-003", date: daysFromToday(-18), metric: "Mohair", value: "2.1", unit: "kg", notes: "Fleece weight." },
    { id: "P-03", animalId: "AN-005", date: daysFromToday(-4), metric: "Milk", value: "8.5", unit: "L/day", notes: "Morning and evening total." },
    { id: "P-04", animalId: "AN-002", date: daysFromToday(-15), metric: "Weight", value: "486", unit: "kg", notes: "Farm scale." },
    { id: "P-05", animalId: "AN-004", date: daysFromToday(-29), metric: "Body condition", value: "3", unit: "/5", notes: "Recorded by farmer." }
  ]
};

const speciesCode = { Cattle: "CA", Sheep: "SH", Goat: "GT" };
const seededAnimalNames = new Map(demoData.animals.map((animal) => [animal.id, animal.name]));

function loadData() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return structuredClone(demoData);
  try {
    const parsed = JSON.parse(stored);
    if (!parsed || !Array.isArray(parsed.animals)) throw new Error("Stored livestock records are not valid.");
    parsed.animals = parsed.animals.map((animal) => ({
      ...animal,
      name: seededAnimalNames.get(animal.id) || animal.name
    }));
    for (const animal of demoData.animals) {
      if (!parsed.animals.some((savedAnimal) => savedAnimal.id === animal.id)) {
        parsed.animals.push(animal);
      }
    }
    return { ...structuredClone(demoData), ...parsed };
  } catch (error) {
    console.error("Could not read saved livestock records:", error);
    showToast("Saved data could not be read. Refresh or clear this prototype’s browser data.", true);
    return structuredClone(demoData);
  }
}

let data = loadData();
let activePage = "overview";
let animalSearch = "";
let animalSpecies = "All species";

const pageContent = document.querySelector("#page-content");
const modalBackdrop = document.querySelector("#modal-backdrop");
const recordForm = document.querySelector("#record-form");
const pageNames = {
  overview: "Overview",
  animals: "My animals",
  health: "Health & care",
  breeding: "Breeding",
  production: "Production",
  feeding: "Feeding plan",
  booklet: "Auction booklet"
};
const fmtDate = (value) => {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(date);
};
const animalById = (id) => data.animals.find((animal) => animal.id === id);
const animalLabel = (animal) => animal ? `${animal.name} · ${animal.id}` : "Unknown animal";
const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
const sortedByDate = (items) => [...items].sort((a, b) => (b.date || "").localeCompare(a.date || ""));

function saveData(message = "Record saved on this device.") {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    showToast(message);
  } catch (error) {
    console.error("Could not save livestock records:", error);
    showToast("Unable to save. Check available browser storage and try again.", true);
  }
  renderPage();
}

function showToast(message, isError = false) {
  const toast = document.createElement("div");
  toast.className = `toast${isError ? " error" : ""}`;
  toast.textContent = message;
  document.querySelector("#toast-region").append(toast);
  window.setTimeout(() => toast.remove(), 3600);
}

function pageHeading(eyebrow, title, subtitle, actionMarkup = "") {
  return `<div class="page-heading"><div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p class="page-subtitle">${subtitle}</p></div>${actionMarkup ? `<div class="heading-actions">${actionMarkup}</div>` : ""}</div>`;
}

function statCard(label, value, caption, symbol, tint = "") {
  return `<article class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon ${tint}">${symbol}</span></div><div class="stat-value">${value}</div><div class="stat-caption">${caption}</div></article>`;
}

function animalCard(animal) {
  const statusClass = animal.status === "Review due" ? "warning" : "";
  const age = Math.max(0, Math.floor((today - new Date(`${animal.dob}T00:00:00`)) / 31557600000));
  const latest = data.production.filter((item) => item.animalId === animal.id).sort((a, b) => b.date.localeCompare(a.date))[0];
  return `<article class="animal-card" tabindex="0" role="button" data-animal-detail="${escapeHTML(animal.id)}" aria-label="View ${escapeHTML(animal.name)} record">
    <div class="animal-art"><span class="animal-number">${escapeHTML(animal.officialId || animal.id)}</span><span class="animal-status ${statusClass}">${escapeHTML(animal.status)}</span><span class="animal-illustration ${escapeHTML((animal.species || "").toLowerCase())}" aria-label="${escapeHTML(animal.species || "Livestock")}">${speciesCode[animal.species] || "LS"}</span></div>
    <div class="animal-info"><div class="animal-name-row"><h3 class="animal-name">${escapeHTML(animal.name)}</h3><span class="animal-sex">${animal.sex === "Female" ? "♀" : "♂"}</span></div>
      <p class="animal-meta">${escapeHTML(animal.breed)} · ${age} yrs · ${escapeHTML(animal.species)}</p>
      <div class="animal-footer"><span>Latest record</span><strong>${latest ? `${escapeHTML(latest.metric)} · ${fmtDate(latest.date)}` : "No records yet"}</strong></div></div></article>`;
}

function renderOverview() {
  const femaleCount = data.animals.filter((animal) => animal.status === "Pregnant").length;
  const upcoming = data.health.filter((record) => record.nextDate).sort((a, b) => a.nextDate.localeCompare(b.nextDate));
  const reminders = upcoming.slice(0, 3).map((record) => {
    const animal = animalById(record.animalId);
    const days = Math.round((new Date(`${record.nextDate}T00:00:00`) - new Date(`${isoDate(today)}T00:00:00`)) / 86400000);
    const when = days < 0 ? "Overdue" : days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
    const marker = days <= 2 ? "red" : "";
    return `<div class="alert-item"><span class="alert-marker ${marker}">＋</span><div class="alert-copy"><strong>${escapeHTML(record.title)}</strong><p>${escapeHTML(animal?.name || "Animal")} · ${escapeHTML(record.type)}</p></div><span class="alert-date">${when}</span></div>`;
  }).join("");
  const recent = [...data.health.map((item) => ({ ...item, category: "Health", symbol: "＋" })),
    ...data.feeding.map((item) => ({ ...item, category: "Feeding", symbol: "◒" })),
    ...data.production.map((item) => ({ ...item, category: "Production", symbol: "⌂" }))].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  const activity = recent.length ? recent.map((item) => {
    const subject = item.title || item.feed || `${item.metric}: ${item.value} ${item.unit}`;
    return `<div class="activity-item"><span class="activity-symbol">${item.symbol}</span><div class="activity-copy"><strong>${escapeHTML(animalById(item.animalId)?.name || "Animal")}</strong> · ${escapeHTML(subject)}<div class="activity-time">${item.category} · ${fmtDate(item.date)}</div></div></div>`;
  }).join("") : `<div class="empty-state">No records yet.</div>`;
  const sampleAnimals = data.animals.slice(0, 4);
  const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long" }).format(today);
  pageContent.innerHTML = `${pageHeading(`${weekday.toUpperCase()}, ${new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(today).toUpperCase()}`, "Good morning, Mamoabi", "Here’s what’s happening across your farm today.", `<button class="button button-secondary" data-action="booklet"><span class="button-icon">▤</span> Auction booklet</button><button class="button button-primary" data-action="add-animal"><span class="button-icon">＋</span> Add an animal</button>`)}
    <section class="stats-grid" aria-label="Farm summary">
      ${statCard("Total animals", data.animals.length, `${new Set(data.animals.map((animal) => animal.species)).size} species on your farm`, "♧")}
      ${statCard("Care reminders", upcoming.length, upcoming.length ? "Next follow-up coming up" : "No upcoming follow-ups", "＋", "amber")}
      ${statCard("Pregnancy watch", femaleCount, femaleCount ? "Expecting on your farm" : "No current pregnancies", "⌁", "lilac")}
      ${statCard("Records this month", countThisMonth(), "Health, feeding & production", "▤", "blue")}
    </section>
    <div class="dashboard-grid">
      <section class="panel"><div class="panel-head"><div><h2 class="panel-title">Your animals</h2><p class="panel-description">A quick look at the animals in your care</p></div><button class="text-button" data-page="animals">View all <span>→</span></button></div><div class="animal-grid">${sampleAnimals.length ? sampleAnimals.map(animalCard).join("") : `<div class="empty-state"><strong>Your herd starts here</strong>Add your first animal to begin keeping its records.</div>`}</div></section>
      <div class="side-stack">
        <section class="panel"><div class="panel-head"><div><h2 class="panel-title">Coming up</h2><p class="panel-description">Planned care and follow-ups</p></div><button class="text-button" data-page="health">All reminders</button></div><div class="alert-list">${reminders || `<div class="empty-state">No reminders scheduled yet.</div>`}</div></section>
        <section class="care-banner"><p class="care-label">A LITTLE FARM WISDOM</p><h3>Good records build a stronger herd.</h3><p>Log a care visit or production result while it’s fresh, so every animal has a clearer history.</p><button data-action="add-health">Add a health record →</button></section>
        <section class="panel"><div class="panel-head"><div><h2 class="panel-title">Recent activity</h2><p class="panel-description">Latest updates from your farm</p></div><button class="text-button" data-page="animals">All records</button></div><div class="activity-list">${activity}</div></section>
      </div>
    </div>`;
}

function countThisMonth() {
  const prefix = isoDate(today).slice(0, 7);
  return ["health", "feeding", "breeding", "production"].reduce((total, key) => total + data[key].filter((record) => record.date.startsWith(prefix)).length, 0);
}

function renderAnimals() {
  const filtered = data.animals.filter((animal) => {
    const matchesText = `${animal.name} ${animal.id} ${animal.officialId} ${animal.breed} ${animal.species}`.toLowerCase().includes(animalSearch.toLowerCase());
    return matchesText && (animalSpecies === "All species" || animal.species === animalSpecies);
  });
  pageContent.innerHTML = `${pageHeading("HERD MANAGEMENT", "My animals", "Keep each animal’s identity and life history in one place.", `<button class="button button-primary" data-action="add-animal"><span class="button-icon">＋</span> Add an animal</button>`)}
    <div class="toolbar"><label class="search-box"><span>⌕</span><input id="animal-search" type="search" placeholder="Search name, tag or breed…" value="${escapeHTML(animalSearch)}" aria-label="Search animals"></label><select class="filter-select" id="species-filter" aria-label="Filter by species"><option ${animalSpecies === "All species" ? "selected" : ""}>All species</option>${["Cattle", "Sheep", "Goat"].map((item) => `<option ${animalSpecies === item ? "selected" : ""}>${item}</option>`).join("")}</select></div>
    ${filtered.length ? `<div class="animal-list-grid">${filtered.map(animalCard).join("")}</div>` : `<section class="panel empty-state"><strong>No animals found</strong>Try a different search, or add an animal to your herd.</section>`}`;
}

function animalCell(animal) {
  return `<span class="table-animal"><span class="mini-animal ${escapeHTML(animal?.species?.toLowerCase() || "")}" aria-label="${escapeHTML(animal?.species || "Livestock")}">${speciesCode[animal?.species] || "LS"}</span>${escapeHTML(animal?.name || "Unknown")}<small style="display:block;color:#9aa39c;font-size:8px;font-weight:400">${escapeHTML(animal?.officialId || animal?.id || "")}</small></span>`;
}

function tablePanel(title, description, headers, rows, emptyMessage) {
  return `<section class="panel"><div class="panel-head"><div><h2 class="panel-title">${title}</h2><p class="panel-description">${description}</p></div></div>${rows.length ? `<div class="table-wrap"><table class="data-table"><thead><tr>${headers.map((header) => `<th>${header}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>` : `<div class="empty-state"><strong>${emptyMessage}</strong>Use “Add record” to start building your farm history.</div>`}</section>`;
}

function renderHealth() {
  const records = sortedByDate(data.health);
  const due = records.filter((record) => record.nextDate && record.nextDate <= daysFromToday(30)).length;
  const rows = records.map((record) => {
    const animal = animalById(record.animalId);
    const next = record.nextDate ? fmtDate(record.nextDate) : "Not scheduled";
    const overdue = record.nextDate && record.nextDate < isoDate(today);
    return `<tr><td>${animalCell(animal)}</td><td><strong>${escapeHTML(record.title)}</strong><br><span style="color:#909a92;font-size:8px">${escapeHTML(record.type)}</span></td><td>${fmtDate(record.date)}</td><td>${escapeHTML(record.provider || "—")}</td><td><span class="tag ${overdue ? "red" : record.nextDate ? "amber" : "gray"}">${overdue ? "Overdue · " : ""}${next}</span></td></tr>`;
  });
  pageContent.innerHTML = `${pageHeading("ANIMAL WELLBEING", "Health & care", "Vaccinations, treatments and routine checks—kept together for every animal.", `<button class="button button-primary" data-action="add-health"><span class="button-icon">＋</span> Add health record</button>`)}
    <section class="stats-grid">${statCard("Health records", data.health.length, "Documented for your herd", "＋")}${statCard("Follow-ups in 30 days", due, "Keep planned care on your radar", "◷", "amber")}${statCard("Animals tracked", new Set(data.health.map((r) => r.animalId)).size, "With at least one health entry", "♧", "blue")}${statCard("Latest entry", records[0] ? fmtDate(records[0].date) : "—", records[0] ? animalById(records[0].animalId)?.name || "" : "No records yet", "▤", "lilac")}</section>
    <div class="two-column">${tablePanel("Health history", "Recorded care and next follow-up dates", ["ANIMAL", "RECORD", "DATE", "RECORDED BY", "NEXT FOLLOW-UP"], rows, "No health records yet.")}<aside class="info-card caution"><p class="eyebrow">CARE REMINDER</p><h3>Records support care, not diagnosis.</h3><p>Use this log to keep notes and appointments together. For vaccination timing, illness, pregnancy concerns or treatment, contact a qualified local veterinary professional.</p><button class="text-button" data-action="add-health">Record a visit →</button></aside></div>`;
}

function renderBreeding() {
  const active = data.animals.filter((animal) => animal.status === "Pregnant");
  const rows = sortedByDate(data.breeding).map((record) => `<tr><td>${animalCell(animalById(record.animalId))}</td><td>${escapeHTML(record.event)}</td><td>${escapeHTML(record.partner || "—")}</td><td>${fmtDate(record.date)}</td><td><span class="tag ${record.outcome === "Expected" ? "amber" : "gray"}">${escapeHTML(record.outcome || "Recorded")}</span></td></tr>`);
  const dueAnimals = active.map((animal) => `<div class="alert-item"><span class="alert-marker green">⌁</span><div class="alert-copy"><strong>${escapeHTML(animal.name)}</strong><p>${escapeHTML(animal.species)} · ${animal.dueDate ? `Expected ${fmtDate(animal.dueDate)}` : "Expected date not set"}</p></div></div>`).join("");
  pageContent.innerHTML = `${pageHeading("RESPONSIBLE BREEDING", "Breeding & reproduction", "Record breeding events, pregnancy checks and outcomes over time.", `<button class="button button-primary" data-action="add-breeding"><span class="button-icon">＋</span> Add breeding record</button>`)}
    <section class="stats-grid">${statCard("Breeding records", data.breeding.length, "Events and outcomes logged", "⌁")}${statCard("Pregnant animals", active.length, "Based on your recorded status", "♡", "lilac")}${statCard("Males on farm", data.animals.filter((animal) => animal.sex === "Male").length, "Pedigree & performance records matter", "♧", "blue")}${statCard("Birth outcomes", data.breeding.filter((r) => ["Born", "Live birth", "Stillbirth"].includes(r.outcome)).length, "Recorded in breeding log", "▤", "amber")}</section>
    <div class="two-column">${tablePanel("Breeding history", "Mating, pregnancy and birth events", ["FEMALE", "EVENT", "BREEDING PARTNER", "DATE", "OUTCOME"], rows, "No breeding records yet.")}<aside><section class="panel"><div class="panel-head"><div><h2 class="panel-title">Pregnancy watch</h2><p class="panel-description">Based on saved farm records</p></div></div><div class="alert-list">${dueAnimals || `<div class="empty-state">No pregnancies recorded.</div>`}</div></section><div class="info-card caution" style="margin-top:13px"><h3>Pregnancy &amp; breeding care</h3><p>Feed, handling and health needs vary by species and stage. Plan checks and care with a qualified veterinary or livestock professional; this prototype does not provide medical advice.</p></div></aside></div>`;
}

function renderProduction() {
  const records = sortedByDate(data.production);
  const metrics = ["Weight", "Milk", "Wool", "Mohair", "Body condition"];
  const rows = records.map((record) => `<tr><td>${animalCell(animalById(record.animalId))}</td><td><span class="tag">${escapeHTML(record.metric)}</span></td><td><strong>${escapeHTML(record.value)} ${escapeHTML(record.unit)}</strong></td><td>${fmtDate(record.date)}</td><td>${escapeHTML(record.notes || "—")}</td></tr>`);
  const summary = metrics.map((metric) => `<span class="summary-chip">${metric}: <strong>${records.filter((record) => record.metric === metric).length} entries</strong></span>`).join("");
  pageContent.innerHTML = `${pageHeading("HERD PERFORMANCE", "Production records", "Track growth and product yields to understand each animal’s history.", `<button class="button button-primary" data-action="add-production"><span class="button-icon">＋</span> Add production record</button>`)}
    <section class="panel" style="margin-bottom:15px"><div class="panel-head"><div><h2 class="panel-title">Records by measure</h2><p class="panel-description">A count of the information recorded so far</p></div></div><div class="summary-strip">${summary}</div></section>
    ${tablePanel("Production history", "Use consistent measures to compare records over time", ["ANIMAL", "MEASURE", "VALUE", "DATE", "NOTES"], rows, "No production records yet.")}
    <div class="info-card caution" style="margin-top:14px"><h3>Recorded measures are not a grade or certification.</h3><p>Production entries help keep farm history. Meat, milk, wool and mohair grading or certification must be assessed by the relevant authorised professionals.</p></div>`;
}

function renderFeeding() {
  const rows = sortedByDate(data.feeding).map((record) => `<tr><td>${animalCell(animalById(record.animalId))}</td><td><strong>${escapeHTML(record.feed)}</strong></td><td>${escapeHTML(record.amount || "—")}</td><td>${fmtDate(record.date)}</td><td>${escapeHTML(record.notes || "—")}</td></tr>`);
  pageContent.innerHTML = `${pageHeading("DAILY HUSBANDRY", "Feeding plan", "Keep a simple history of feed, access to water and husbandry notes.", `<button class="button button-primary" data-action="add-feeding"><span class="button-icon">＋</span> Log feeding</button>`)}
    <div class="two-column">${tablePanel("Feeding history", "What was offered and when", ["ANIMAL", "FEED / PASTURE", "AMOUNT", "DATE", "NOTES"], rows, "No feeding records yet.")}<aside class="info-card"><p class="eyebrow">PRACTICAL CHECKLIST</p><h3>Daily care essentials</h3><p>Use these prompts as a reminder—not as a tailored ration or veterinary recommendation.</p><ul><li>Provide reliable access to clean water.</li><li>Check feed and grazing areas for changes.</li><li>Observe appetite, movement and body condition.</li><li>Ask a local advisor about stage-specific nutrition.</li><li>Record a change when you make it.</li></ul></aside></div>
    <div class="info-card caution" style="margin-top:14px"><h3>Nutrition is specific to your animals.</h3><p>Needs vary by species, age, pregnancy, production stage, pasture and season. Seek locally appropriate advice from a qualified agricultural or veterinary professional before changing a ration.</p></div>`;
}

function renderBooklet() {
  const countHealth = (id) => data.health.filter((record) => record.animalId === id).length;
  const countProd = (id) => data.production.filter((record) => record.animalId === id).length;
  const checklist = data.animals.map((animal) => {
    const ready = Boolean(animal.officialId) && countHealth(animal.id) > 0;
    return `<div class="booklet-animal"><span class="mini-animal ${escapeHTML((animal.species || "").toLowerCase())}" aria-label="${escapeHTML(animal.species || "Livestock")}">${speciesCode[animal.species] || "LS"}</span><div class="booklet-animal-copy"><strong>${escapeHTML(animal.name)} · ${escapeHTML(animal.id)}</strong><small>${escapeHTML(animal.species)} · ${escapeHTML(animal.breed)} · ${escapeHTML(animal.officialId || "Official ID not entered")}</small></div><span class="tag ${ready ? "" : "amber"}">${ready ? "Record started" : "Needs details"}</span></div>`;
  }).join("");
  const latest = sortedByDate(data.health)[0];
  pageContent.innerHTML = `${pageHeading("AUCTION PREPARATION", "Auction booklet", "Prepare a printable summary of your farm records for review.", `<button class="button button-secondary" data-action="add-animal"><span class="button-icon">＋</span> Add animal</button>`)}
    <section class="booklet-hero"><div><p class="eyebrow" style="color:#c4d4b8">MMT AGRIFEST · FARM RECORDS</p><h2>Farm livestock record summary</h2><p>This printable summary gathers the records you have entered. Check details with your auction team and bring any required official documents.</p></div><button class="button" data-action="print-booklet">⇩&nbsp; Print / Save as PDF</button></section>
    <div class="stats-grid">${statCard("Animals listed", data.animals.length, "Across cattle, sheep & goats", "♧")}${statCard("Health records", data.health.length, "Vaccination & care history", "＋", "amber")}${statCard("Production entries", data.production.length, "Measures recorded", "⌂", "blue")}${statCard("Latest health entry", latest ? fmtDate(latest.date) : "—", latest ? animalById(latest.animalId)?.name || "" : "No health records", "▤", "lilac")}</div>
    <section class="panel"><div class="panel-head"><div><h2 class="panel-title">Animals included</h2><p class="panel-description">Check identification and records before printing</p></div><span class="tag">${data.animals.length} total</span></div><div class="booklet-list">${checklist || `<div class="empty-state">Add animals to build your booklet.</div>`}</div></section>
    <div class="info-card caution" style="margin-top:14px"><h3>Prototype notice</h3><p>This is a farm record summary, not an official government livestock register, movement permit, health certificate, auction approval or product-grade certificate. Confirm current auction requirements with MMT AgriFest and relevant authorities.</p></div>`;
}

function renderPage() {
  document.querySelectorAll(".nav-item").forEach((button) => {
    const selected = button.dataset.page === activePage;
    button.classList.toggle("active", selected);
    if (selected) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  document.querySelector("#breadcrumb-current").textContent = pageNames[activePage];
  document.querySelector("#animal-nav-count").textContent = String(data.animals.length).padStart(2, "0");
  const renderers = { overview: renderOverview, animals: renderAnimals, health: renderHealth, breeding: renderBreeding, production: renderProduction, feeding: renderFeeding, booklet: renderBooklet };
  renderers[activePage]();
}

function selectField(name, label, options, required = true, full = false, hint = "") {
  return `<div class="form-field ${full ? "full" : ""}"><label for="${name}">${label}${required ? " *" : ""}</label><select class="form-control" id="${name}" name="${name}" ${required ? "required" : ""}>${options.map((option, index) => `<option value="${escapeHTML(option.value)}" ${index === 0 ? "selected" : ""} ${option.disabled ? "disabled" : ""}>${escapeHTML(option.label)}</option>`).join("")}</select>${hint ? `<small class="form-hint">${hint}</small>` : ""}</div>`;
}
function inputField(name, label, type = "text", required = false, full = false, hint = "", value = "") {
  const maxDate = type === "date" && ["date", "dob"].includes(name) ? `max="${daysFromToday(0)}"` : "";
  return `<div class="form-field ${full ? "full" : ""}"><label for="${name}">${label}${required ? " *" : ""}</label><input class="form-control" id="${name}" name="${name}" type="${type}" ${required ? "required" : ""} ${maxDate} value="${escapeHTML(value)}">${hint ? `<small class="form-hint">${hint}</small>` : ""}</div>`;
}
function textareaField(name, label, full = true) {
  return `<div class="form-field ${full ? "full" : ""}"><label for="${name}">${label}</label><textarea class="form-control" id="${name}" name="${name}" rows="3" maxlength="500" placeholder="Add helpful details…"></textarea></div>`;
}
function animalOptions(preselected = "") {
  return [{ value: "", label: "Choose an animal", disabled: true }, ...data.animals.map((animal) => ({ value: animal.id, label: `${animal.name} · ${animal.id}` }))].map((option, index) => `<option value="${escapeHTML(option.value)}" ${preselected === option.value || (!preselected && index === 0) ? "selected" : ""} ${option.disabled ? "disabled" : ""}>${escapeHTML(option.label)}</option>`).join("");
}
function openModal(title, eyebrow, fields, submitLabel = "Save record") {
  document.querySelector("#modal-title").textContent = title;
  document.querySelector("#modal-eyebrow").textContent = eyebrow;
  recordForm.innerHTML = `<div class="form-grid">${fields}</div><div class="form-actions"><button class="button button-secondary" type="button" data-close-modal>Cancel</button><button class="button button-primary" type="submit">${submitLabel}</button></div>`;
  modalBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
  recordForm.querySelector("input, select, textarea")?.focus();
}
function closeModal() {
  modalBackdrop.hidden = true;
  document.body.style.overflow = "";
}
function modalFooterAction(action, label) {
  return `<div class="form-actions"><button class="button button-secondary" type="button" data-close-modal>Close</button><button class="button button-primary" type="button" data-action="${action}">${label}</button></div>`;
}

function openAnimalForm() {
  openModal("Add an animal", "HERD MANAGEMENT", `${inputField("name", "Animal name", "text", true)}${selectField("species", "Species", ["Cattle", "Sheep", "Goat"].map((value) => ({ value, label: value })))}${inputField("breed", "Breed", "text", true)}${selectField("sex", "Sex", ["Female", "Male"].map((value) => ({ value, label: value })))}${inputField("dob", "Date of birth", "date", true)}${inputField("officialId", "Existing official ID / tag", "text", false, true, "Enter the identifier already used for this animal. Do not replace official identification.")}${selectField("status", "Current status", ["Healthy", "Pregnant", "Review due", "Young stock"].map((value) => ({ value, label: value })))}${textareaField("notes", "Notes")}`, "Save animal");
}
function openRecordForm(kind) {
  if (data.animals.length === 0) {
    showToast("Add an animal before recording farm activity.", true);
    return;
  }
  const date = inputField("date", "Date", "date", true, false, "", isoDate(today));
  const animal = `<div class="form-field full"><label for="animalId">Animal *</label><select class="form-control" id="animalId" name="animalId" required>${animalOptions()}</select></div>`;
  const notes = textareaField("notes", "Notes");
  const options = (values) => values.map((value) => ({ value, label: value }));
  const forms = {
    health: { title: "Add health record", eyebrow: "ANIMAL WELLBEING", fields: `${animal}${selectField("type", "Record type", options(["Vaccination", "Treatment", "Health check", "Illness", "Injury"]))}${inputField("title", "Record / care provided", "text", true)}${date}${inputField("nextDate", "Next follow-up date", "date", false)}${inputField("provider", "Veterinary professional / provider", "text", false, true)}${notes}` },
    feeding: { title: "Log feeding", eyebrow: "DAILY HUSBANDRY", fields: `${animal}${inputField("feed", "Feed / pasture", "text", true)}${inputField("amount", "Amount / access", "text")}${date}${notes}` },
    breeding: { title: "Add breeding record", eyebrow: "RESPONSIBLE BREEDING", fields: `${animal}${selectField("event", "Event", options(["Mating recorded", "Pregnancy check", "Pregnancy confirmed", "Expected birth", "Birth recorded", "Other"]))}${inputField("partner", "Breeding partner / ID", "text")}${date}${selectField("outcome", "Outcome / status", options(["Recorded", "Check pending", "Expected", "Born", "Live birth", "Stillbirth", "Not pregnant"]))}${inputField("dueDate", "Expected birth date (if known)", "date")}${notes}` },
    production: { title: "Add production record", eyebrow: "HERD PERFORMANCE", fields: `${animal}${selectField("metric", "Measure", options(["Weight", "Body condition", "Milk", "Wool", "Mohair", "Meat / carcass note", "Other"]))}${inputField("value", "Value", "text", true)}${inputField("unit", "Unit (kg, L/day, /5…)", "text", true)}${date}${notes}` }
  };
  const form = forms[kind];
  openModal(form.title, form.eyebrow, form.fields);
  recordForm.dataset.recordKind = kind;
}

function recordAnimalDetails(animal) {
  const healthRecords = sortedByDate(data.health.filter((item) => item.animalId === animal.id));
  const productionRecords = sortedByDate(data.production.filter((item) => item.animalId === animal.id));
  const breedingRecords = sortedByDate(data.breeding.filter((item) => item.animalId === animal.id));
  const age = Math.max(0, Math.floor((today - new Date(`${animal.dob}T00:00:00`)) / 31557600000));
  const detailMarkup = `<div class="detail-header"><span class="detail-animal-art ${escapeHTML((animal.species || "").toLowerCase())}" aria-label="${escapeHTML(animal.species || "Livestock")}">${speciesCode[animal.species] || "LS"}</span><div><h3>${escapeHTML(animal.name)}</h3><p>${escapeHTML(animal.species)} · ${escapeHTML(animal.breed)} · ${escapeHTML(animal.id)}</p></div></div>
    <div class="detail-section"><h4>Animal profile</h4><div class="detail-facts"><div class="detail-fact"><span>Existing ID / tag</span><strong>${escapeHTML(animal.officialId || "Not entered")}</strong></div><div class="detail-fact"><span>Sex &amp; age</span><strong>${escapeHTML(animal.sex)} · ${age} yrs</strong></div><div class="detail-fact"><span>Status</span><strong>${escapeHTML(animal.status)}</strong></div>${animal.dueDate ? `<div class="detail-fact"><span>Expected birth</span><strong>${fmtDate(animal.dueDate)}</strong></div>` : ""}</div>${animal.notes ? `<p style="margin:11px 0 0;color:#77837a;font-size:9px;line-height:1.5">${escapeHTML(animal.notes)}</p>` : ""}</div>
    <div class="detail-section"><h4>Recent health records</h4>${healthRecords.slice(0, 3).map((item) => `<div class="detail-record"><span>${escapeHTML(item.title)} · ${escapeHTML(item.type)}</span><small>${fmtDate(item.date)}</small></div>`).join("") || `<div class="detail-record"><span>No health records yet</span></div>`}</div>
    <div class="detail-section"><h4>Recent production</h4>${productionRecords.slice(0, 3).map((item) => `<div class="detail-record"><span>${escapeHTML(item.metric)} · ${escapeHTML(item.value)} ${escapeHTML(item.unit)}</span><small>${fmtDate(item.date)}</small></div>`).join("") || `<div class="detail-record"><span>No production records yet</span></div>`}</div>
    <div class="detail-section"><h4>Breeding history</h4>${breedingRecords.slice(0, 2).map((item) => `<div class="detail-record"><span>${escapeHTML(item.event)} · ${escapeHTML(item.outcome || "Recorded")}</span><small>${fmtDate(item.date)}</small></div>`).join("") || `<div class="detail-record"><span>No breeding records yet</span></div>`}</div>`;
  document.querySelector("#modal-title").textContent = "Animal record";
  document.querySelector("#modal-eyebrow").textContent = "LIFETIME HISTORY";
  recordForm.innerHTML = `${detailMarkup}${modalFooterAction("detail-health", "＋ Health record")}`;
  recordForm.dataset.detailAnimalId = animal.id;
  modalBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
}

function createAnimal(formData) {
  const id = `AN-${String(Math.max(0, ...data.animals.map((animal) => Number(animal.id.replace(/\D/g, "")) || 0)) + 1).padStart(3, "0")}`;
  const animal = {
    id,
    name: formData.get("name").trim(),
    species: formData.get("species"),
    breed: formData.get("breed").trim(),
    sex: formData.get("sex"),
    dob: formData.get("dob"),
    officialId: formData.get("officialId").trim(),
    status: formData.get("status"),
    notes: formData.get("notes").trim()
  };
  data.animals.unshift(animal);
  saveData(`${animal.name} added to your herd.`);
}

function createRecord(formData, kind) {
  const record = Object.fromEntries(formData.entries());
  record.id = `${kind.slice(0, 1).toUpperCase()}-${Date.now()}`;
  record.date = formData.get("date");
  if (kind === "health") {
    if (record.nextDate && record.nextDate < record.date) {
      showToast("The follow-up date must be on or after the health record date.", true);
      return;
    }
    data.health.unshift(record);
    if (record.type === "Health check" && record.title.toLowerCase().includes("pregnan")) {
      const animal = animalById(record.animalId);
      if (animal) animal.status = "Pregnant";
    }
  } else if (kind === "feeding") data.feeding.unshift(record);
  else if (kind === "breeding") {
    data.breeding.unshift(record);
    const animal = animalById(record.animalId);
    if (animal && ["Pregnancy confirmed", "Expected birth"].includes(record.event)) {
      animal.status = "Pregnant";
      if (record.dueDate) animal.dueDate = record.dueDate;
    }
    if (animal && ["Live birth", "Born"].includes(record.outcome)) {
      animal.status = "Healthy";
      delete animal.dueDate;
    }
  } else if (kind === "production") data.production.unshift(record);
  saveData(`${pageNames[kind]} record saved.`);
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("button, [data-animal-detail], .brand");
  if (!target) return;
  if (target.dataset.page) {
    activePage = target.dataset.page;
    document.querySelector("#sidebar").classList.remove("open");
    renderPage();
    return;
  }
  if (target.dataset.animalDetail) {
    recordAnimalDetails(animalById(target.dataset.animalDetail));
    return;
  }
  if (target.dataset.closeModal !== undefined || target.classList.contains("modal-close")) {
    closeModal();
    return;
  }
  const action = target.dataset.action;
  if (action === "add-animal") openAnimalForm();
  else if (action === "add-health") openRecordForm("health");
  else if (action === "add-feeding") openRecordForm("feeding");
  else if (action === "add-breeding") openRecordForm("breeding");
  else if (action === "add-production") openRecordForm("production");
  else if (action === "booklet") { activePage = "booklet"; renderPage(); }
  else if (action === "print-booklet") window.print();
  else if (action === "detail-health") {
    const animalId = recordForm.dataset.detailAnimalId;
    closeModal();
    openRecordForm("health");
    const animalSelect = recordForm.querySelector("#animalId");
    if (animalSelect) animalSelect.value = animalId;
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modalBackdrop.hidden) closeModal();
  if ((event.key === "Enter" || event.key === " ") && event.target.matches("[data-animal-detail]")) {
    event.preventDefault();
    recordAnimalDetails(animalById(event.target.dataset.animalDetail));
  }
});

document.querySelector("#mobile-menu").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.toggle("open");
});
document.querySelector(".modal-close").addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (event) => {
  if (event.target === modalBackdrop) closeModal();
});
pageContent.addEventListener("input", (event) => {
  if (event.target.id === "animal-search") {
    const position = event.target.selectionStart;
    animalSearch = event.target.value;
    renderAnimals();
    const next = document.querySelector("#animal-search");
    next.focus();
    next.setSelectionRange(position, position);
  }
});
pageContent.addEventListener("change", (event) => {
  if (event.target.id === "species-filter") {
    animalSpecies = event.target.value;
    renderAnimals();
  }
});
recordForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!recordForm.reportValidity()) return;
  const formData = new FormData(recordForm);
  if (formData.has("name")) createAnimal(formData);
  else createRecord(formData, recordForm.dataset.recordKind);
  closeModal();
});

renderPage();
