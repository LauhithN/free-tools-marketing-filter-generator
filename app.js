const seedKeywords = [
  { keyword: "ai headshot generator", category: "Creator", volume: 12000, kd: 13, trend: 88, intent: "transactional", apiType: "Image", buildDifficulty: "medium" },
  { keyword: "ai resume generator", category: "Career", volume: 9900, kd: 16, trend: 84, intent: "transactional", apiType: "LLM", buildDifficulty: "easy" },
  { keyword: "ai cover letter generator", category: "Career", volume: 5400, kd: 12, trend: 79, intent: "transactional", apiType: "LLM", buildDifficulty: "easy" },
  { keyword: "ai presentation generator", category: "Productivity", volume: 8100, kd: 19, trend: 86, intent: "transactional", apiType: "LLM", buildDifficulty: "medium" },
  { keyword: "ai voice generator free", category: "Creator", volume: 6200, kd: 18, trend: 82, intent: "transactional", apiType: "Voice", buildDifficulty: "medium" },
  { keyword: "ai logo generator", category: "Business", volume: 15800, kd: 26, trend: 90, intent: "transactional", apiType: "Image", buildDifficulty: "medium" },
  { keyword: "ai slogan generator", category: "Business", volume: 3600, kd: 9, trend: 66, intent: "commercial", apiType: "LLM", buildDifficulty: "easy" },
  { keyword: "ai business name generator", category: "Business", volume: 4700, kd: 14, trend: 71, intent: "commercial", apiType: "LLM", buildDifficulty: "easy" },
  { keyword: "ai thumbnail generator", category: "Creator", volume: 4300, kd: 17, trend: 75, intent: "transactional", apiType: "Image", buildDifficulty: "medium" },
  { keyword: "ai script generator", category: "Creator", volume: 5200, kd: 11, trend: 77, intent: "commercial", apiType: "LLM", buildDifficulty: "easy" },
  { keyword: "ai meeting notes generator", category: "Productivity", volume: 2100, kd: 8, trend: 62, intent: "transactional", apiType: "LLM", buildDifficulty: "easy" },
  { keyword: "youtube title generator ai", category: "Creator", volume: 1800, kd: 7, trend: 59, intent: "transactional", apiType: "LLM", buildDifficulty: "easy" },
  { keyword: "ai instagram caption generator", category: "Creator", volume: 2800, kd: 10, trend: 64, intent: "transactional", apiType: "LLM", buildDifficulty: "easy" },
  { keyword: "ai cold email generator", category: "Sales", volume: 2400, kd: 12, trend: 67, intent: "transactional", apiType: "LLM", buildDifficulty: "easy" },
  { keyword: "ai invoice generator free", category: "Business", volume: 1600, kd: 6, trend: 58, intent: "transactional", apiType: "No API", buildDifficulty: "easy" }
];

const STORAGE_KEY = "free-tools-marketing-filter-generator.v2";
const ALL = "All";
const MULTI_ALL_VALUE = "__all__";
const EXPORT_COLUMNS = [
  "keyword",
  "category",
  "volume",
  "kd",
  "trend",
  "intent",
  "apiType",
  "buildDifficulty",
  "opportunityScore",
  "opportunityLabel",
  "source"
];

const DEFAULT_FILTERS = {
  query: "",
  queryMode: "contains",
  excludeKeywords: "",
  minWords: 1,
  maxWords: 30,
  minVolume: 500,
  maxKd: 20,
  minTrend: 50,
  minScore: 0,
  sources: [],
  categories: [],
  apiTypes: [],
  intents: [],
  buildDifficulties: [],
  opportunityLabel: ALL,
  highOnly: false,
  easyOnly: false,
  sortBy: "opportunityScore",
  sortDir: "desc",
  pageSize: 50
};

const els = {
  exportCsvBtn: document.querySelector("#exportCsvBtn"),
  exportJsonBtn: document.querySelector("#exportJsonBtn"),
  resetFiltersBtn: document.querySelector("#resetFiltersBtn"),
  importFileInput: document.querySelector("#importFileInput"),
  syntheticCountInput: document.querySelector("#syntheticCountInput"),
  generateSyntheticBtn: document.querySelector("#generateSyntheticBtn"),
  restoreSeedBtn: document.querySelector("#restoreSeedBtn"),
  downloadSeedBtn: document.querySelector("#downloadSeedBtn"),
  datasetMeta: document.querySelector("#datasetMeta"),
  queryInput: document.querySelector("#queryInput"),
  matchModeInput: document.querySelector("#matchModeInput"),
  excludeKeywordsInput: document.querySelector("#excludeKeywordsInput"),
  minWordsInput: document.querySelector("#minWordsInput"),
  maxWordsInput: document.querySelector("#maxWordsInput"),
  minVolumeInput: document.querySelector("#minVolumeInput"),
  maxKdInput: document.querySelector("#maxKdInput"),
  minTrendInput: document.querySelector("#minTrendInput"),
  minScoreInput: document.querySelector("#minScoreInput"),
  sortByInput: document.querySelector("#sortByInput"),
  sortDirInput: document.querySelector("#sortDirInput"),
  sourceInput: document.querySelector("#sourceInput"),
  categoryInput: document.querySelector("#categoryInput"),
  apiTypeInput: document.querySelector("#apiTypeInput"),
  intentInput: document.querySelector("#intentInput"),
  buildDifficultyInput: document.querySelector("#buildDifficultyInput"),
  opportunityLabelInput: document.querySelector("#opportunityLabelInput"),
  pageSizeInput: document.querySelector("#pageSizeInput"),
  highOnlyInput: document.querySelector("#highOnlyInput"),
  easyOnlyInput: document.querySelector("#easyOnlyInput"),
  statMatches: document.querySelector("#statMatches"),
  statAvgScore: document.querySelector("#statAvgScore"),
  statHighCount: document.querySelector("#statHighCount"),
  statAvgTrend: document.querySelector("#statAvgTrend"),
  resultsMeta: document.querySelector("#resultsMeta"),
  resultsBody: document.querySelector("#resultsBody"),
  prevPageBtn: document.querySelector("#prevPageBtn"),
  nextPageBtn: document.querySelector("#nextPageBtn"),
  pageIndicator: document.querySelector("#pageIndicator")
};

const state = {
  dataset: [],
  datasetName: "Seed dataset",
  datasetKind: "seed",
  filters: loadPreferences(),
  page: 1,
  filteredRows: [],
  facets: {
    sources: [],
    categories: [],
    apiTypes: [],
    intents: [],
    buildDifficulties: []
  }
};

let renderQueued = false;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function asString(value, fallback = "") {
  if (value == null) return fallback;
  return String(value).trim();
}

function asNumber(value, fallback = 0) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const cleaned = value.replace(/,/g, "").trim();
    if (cleaned === "") return fallback;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function titleCase(value) {
  const str = asString(value);
  if (!str) return "Unknown";
  return str
    .toLowerCase()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function normalizeApiType(value) {
  const raw = asString(value);
  if (!raw) return "No API";
  const lower = raw.toLowerCase();
  if (lower === "llm") return "LLM";
  if (lower === "image") return "Image";
  if (lower === "voice") return "Voice";
  if (lower === "no api" || lower === "none" || lower === "n/a" || lower === "na") return "No API";
  return titleCase(raw);
}

function computeOpportunityScore(row) {
  const base = (Math.log10(row.volume + 10) * 18) + (row.trend * 0.7) - (row.kd * 2.2);
  const intentBonus = row.intent.toLowerCase() === "transactional" ? 15 : 6;
  const buildBonus = row.buildDifficulty.toLowerCase() === "easy" ? 8 : 0;
  return Math.round(base + intentBonus + buildBonus);
}

function opportunityLabel(score) {
  if (score >= 95) return "High";
  if (score >= 75) return "Medium";
  return "Low";
}

function slugify(text) {
  return asString(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "row";
}

function normalizeRow(raw, index) {
  const keyword = asString(raw.keyword || raw.query || raw.term || raw.search_query);
  if (!keyword) return null;

  const category = titleCase(raw.category || raw.segment || raw.niche || "Uncategorized");
  const intent = titleCase(raw.intent || raw.search_intent || "Informational");
  const apiType = normalizeApiType(raw.apiType || raw.api_type || raw.api || raw.apiTypeFilter || "No API");
  const buildDifficulty = titleCase(raw.buildDifficulty || raw.build_difficulty || raw.difficulty || "Medium");

  const volume = clamp(Math.round(asNumber(raw.volume || raw.search_volume || raw.monthly_volume, 0)), 0, 100000000);
  const kd = clamp(Math.round(asNumber(raw.kd || raw.keyword_difficulty || raw.difficulty_score, 0)), 0, 100);
  const trend = clamp(Math.round(asNumber(raw.trend || raw.trend_score || raw.interest, 50)), 0, 100);

  const normalized = {
    id: `${slugify(keyword)}-${index}-${Math.abs(hashString(`${keyword}:${category}:${apiType}:${index}`))}`,
    keyword,
    category,
    volume,
    kd,
    trend,
    intent,
    apiType,
    buildDifficulty,
    source: asString(raw.source, "import") || "import"
  };

  normalized.opportunityScore = computeOpportunityScore(normalized);
  normalized.opportunityLabel = opportunityLabel(normalized.opportunityScore);
  return normalized;
}

function hashString(input) {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = ((hash << 5) - hash) + input.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

function dedupeRows(rows) {
  const seen = new Set();
  const out = [];
  for (const row of rows) {
    const key = `${row.keyword.toLowerCase()}|${row.category.toLowerCase()}|${row.apiType.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(row);
  }
  return out;
}

function seedRows() {
  return seedKeywords
    .map((row, index) => normalizeRow({ ...row, source: "seed" }, index))
    .filter(Boolean);
}

function setDataset(rows, meta) {
  const normalized = rows
    .map((row, index) => normalizeRow({ ...row, source: asString(row.source) || meta.kind }, index))
    .filter(Boolean);

  const deduped = dedupeRows(normalized);
  state.dataset = deduped;
  state.datasetName = meta.name;
  state.datasetKind = meta.kind;
  state.page = 1;
  deriveFacets();
  syncFacetControls();
  scheduleRender();
}

function deriveFacets() {
  const sources = new Set();
  const categories = new Set();
  const apiTypes = new Set();
  const intents = new Set();
  const buildDifficulties = new Set();

  for (const row of state.dataset) {
    sources.add(row.source);
    categories.add(row.category);
    apiTypes.add(row.apiType);
    intents.add(row.intent);
    buildDifficulties.add(row.buildDifficulty);
  }

  state.facets = {
    sources: Array.from(sources).sort(),
    categories: Array.from(categories).sort(),
    apiTypes: Array.from(apiTypes).sort(),
    intents: Array.from(intents).sort(),
    buildDifficulties: Array.from(buildDifficulties).sort()
  };
}

function fillSelect(selectEl, values, current) {
  const options = [ALL, ...values];
  selectEl.innerHTML = options
    .map((value) => `<option value="${escapeAttr(value)}">${escapeHtml(value)}</option>`)
    .join("");

  selectEl.value = options.includes(current) ? current : ALL;
}

function fillMultiSelect(selectEl, values, currentValues) {
  const selectedSet = new Set((currentValues || []).map((value) => value.toLowerCase()));
  selectEl.innerHTML = [ALL, ...values]
    .map((value) => {
      const optionValue = value === ALL ? MULTI_ALL_VALUE : value;
      return `<option value="${escapeAttr(optionValue)}">${escapeHtml(value)}</option>`;
    })
    .join("");

  let selectedCount = 0;
  for (const option of selectEl.options) {
    if (option.value === MULTI_ALL_VALUE) continue;
    option.selected = selectedSet.has(option.value.toLowerCase());
    if (option.selected) selectedCount += 1;
  }

  const allOption = Array.from(selectEl.options).find((option) => option.value === MULTI_ALL_VALUE);
  if (allOption) {
    allOption.selected = selectedCount === 0;
  }
}

function getSelectedValues(selectEl) {
  const selectedValues = Array.from(selectEl.selectedOptions).map((option) => option.value);
  if (selectedValues.length === 0 || selectedValues.includes(MULTI_ALL_VALUE)) return [];
  return selectedValues.filter((value) => value !== "" && value !== MULTI_ALL_VALUE);
}

function normalizeMultiSelect(selectEl) {
  const selectedValues = Array.from(selectEl.selectedOptions).map((option) => option.value);
  const allOption = Array.from(selectEl.options).find((option) => option.value === MULTI_ALL_VALUE);
  if (!allOption) return;

  if (selectedValues.length === 0) {
    allOption.selected = true;
    return;
  }

  if (selectedValues.includes(MULTI_ALL_VALUE)) {
    for (const option of selectEl.options) {
      option.selected = option.value === MULTI_ALL_VALUE;
    }
  }
}

function splitExcludedTerms(input) {
  return asString(input)
    .toLowerCase()
    .split(/[\n,]+/)
    .map((term) => term.trim())
    .filter(Boolean);
}

function splitQueryTerms(input) {
  return asString(input)
    .toLowerCase()
    .split(/[\n,]+/)
    .map((term) => term.trim())
    .filter(Boolean);
}

function countWords(keyword) {
  return keyword.trim().split(/\s+/).filter(Boolean).length;
}

function matchesQuery(text, queryTerms, mode) {
  if (!queryTerms.length) return true;

  return queryTerms.some((query) => {
    if (mode === "startsWith") return text.startsWith(query);
    if (mode === "endsWith") return text.endsWith(query);
    if (mode === "exact") return text === query;
    return text.includes(query);
  });
}

function syncFacetControls() {
  fillMultiSelect(els.sourceInput, state.facets.sources, state.filters.sources);
  fillMultiSelect(els.categoryInput, state.facets.categories, state.filters.categories);
  fillMultiSelect(els.apiTypeInput, state.facets.apiTypes, state.filters.apiTypes);
  fillMultiSelect(els.intentInput, state.facets.intents, state.filters.intents);
  fillMultiSelect(els.buildDifficultyInput, state.facets.buildDifficulties, state.filters.buildDifficulties);
  fillSelect(els.opportunityLabelInput, ["High", "Medium", "Low"], state.filters.opportunityLabel);
}

function filterRows() {
  const f = state.filters;
  const queryTerms = splitQueryTerms(f.query);
  const excludedTerms = splitExcludedTerms(f.excludeKeywords);
  const sourceSet = new Set(f.sources.map((value) => value.toLowerCase()));
  const categorySet = new Set(f.categories.map((value) => value.toLowerCase()));
  const apiTypeSet = new Set(f.apiTypes.map((value) => value.toLowerCase()));
  const intentSet = new Set(f.intents.map((value) => value.toLowerCase()));
  const buildDifficultySet = new Set(f.buildDifficulties.map((value) => value.toLowerCase()));

  const filtered = state.dataset.filter((row) => {
    const keywordLower = row.keyword.toLowerCase();
    const words = countWords(row.keyword);

    if (!matchesQuery(keywordLower, queryTerms, f.queryMode)) return false;
    if (excludedTerms.some((term) => keywordLower.includes(term))) return false;
    if (words < f.minWords || words > f.maxWords) return false;
    if (row.volume < f.minVolume) return false;
    if (row.kd > f.maxKd) return false;
    if (row.trend < f.minTrend) return false;
    if (row.opportunityScore < f.minScore) return false;
    if (sourceSet.size && !sourceSet.has(row.source.toLowerCase())) return false;
    if (categorySet.size && !categorySet.has(row.category.toLowerCase())) return false;
    if (apiTypeSet.size && !apiTypeSet.has(row.apiType.toLowerCase())) return false;
    if (intentSet.size && !intentSet.has(row.intent.toLowerCase())) return false;
    if (buildDifficultySet.size && !buildDifficultySet.has(row.buildDifficulty.toLowerCase())) return false;
    if (f.opportunityLabel !== ALL && row.opportunityLabel !== f.opportunityLabel) return false;
    if (f.highOnly && row.opportunityLabel !== "High") return false;
    if (f.easyOnly && row.buildDifficulty.toLowerCase() !== "easy") return false;
    return true;
  });

  filtered.sort((a, b) => compareRows(a, b, f.sortBy, f.sortDir));
  return filtered;
}

function compareRows(a, b, sortBy, sortDir) {
  const dir = sortDir === "asc" ? 1 : -1;
  const aVal = a[sortBy];
  const bVal = b[sortBy];

  let cmp = 0;
  if (typeof aVal === "number" && typeof bVal === "number") {
    cmp = aVal - bVal;
  } else {
    cmp = String(aVal).localeCompare(String(bVal), undefined, { sensitivity: "base" });
  }

  if (cmp === 0) {
    cmp = b.opportunityScore - a.opportunityScore;
    if (cmp === 0) cmp = a.keyword.localeCompare(b.keyword);
  }

  return cmp * dir;
}

function paginate(rows) {
  const pageSize = state.filters.pageSize;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  state.page = clamp(state.page, 1, totalPages);
  const start = (state.page - 1) * pageSize;
  return {
    totalPages,
    pageRows: rows.slice(start, start + pageSize)
  };
}

function render() {
  renderQueued = false;
  state.filteredRows = filterRows();

  const { totalPages, pageRows } = paginate(state.filteredRows);
  renderStats(state.filteredRows);
  renderDatasetMeta();
  renderResultsMeta(totalPages);
  renderTableRows(pageRows);

  els.pageIndicator.textContent = `Page ${state.page} / ${totalPages}`;
  els.prevPageBtn.disabled = state.page <= 1;
  els.nextPageBtn.disabled = state.page >= totalPages;
}

function renderStats(rows) {
  const count = rows.length;
  const avgScore = count ? (rows.reduce((sum, r) => sum + r.opportunityScore, 0) / count) : 0;
  const highCount = rows.filter((r) => r.opportunityLabel === "High").length;
  const avgTrend = count ? (rows.reduce((sum, r) => sum + r.trend, 0) / count) : 0;

  els.statMatches.textContent = formatInt(count);
  els.statAvgScore.textContent = avgScore.toFixed(1);
  els.statHighCount.textContent = formatInt(highCount);
  els.statAvgTrend.textContent = avgTrend.toFixed(1);
}

function renderDatasetMeta() {
  const categories = new Set(state.dataset.map((row) => row.category)).size;
  const text = `${state.datasetName} (${state.datasetKind}) • ${formatInt(state.dataset.length)} rows • ${formatInt(categories)} categories`;
  els.datasetMeta.textContent = text;
}

function renderResultsMeta(totalPages) {
  const start = state.filteredRows.length === 0 ? 0 : ((state.page - 1) * state.filters.pageSize) + 1;
  const end = Math.min(state.filteredRows.length, state.page * state.filters.pageSize);
  els.resultsMeta.textContent = `${formatInt(state.filteredRows.length)} matching rows • showing ${formatInt(start)}-${formatInt(end)} • sorted by ${state.filters.sortBy} (${state.filters.sortDir}) • ${formatInt(totalPages)} page(s)`;
}

function renderTableRows(rows) {
  if (!rows.length) {
    els.resultsBody.innerHTML = `
      <tr>
        <td colspan="10">
          <div class="empty-state">No rows match the current filters. Broaden thresholds or restore the seed dataset.</div>
        </td>
      </tr>`;
    return;
  }

  els.resultsBody.innerHTML = rows.map((row) => {
    const labelClass = row.opportunityLabel === "High"
      ? "label-high"
      : row.opportunityLabel === "Medium"
        ? "label-medium"
        : "label-low";

    return `
      <tr>
        <td>
          <div class="keyword-cell">
            <span class="keyword-title">${escapeHtml(row.keyword)}</span>
            <div class="badges">
              <span class="badge badge-blue">${escapeHtml(row.source)}</span>
              <span class="badge badge-orange">Vol ${formatInt(row.volume)}</span>
              <span class="badge badge-green">Trend ${formatInt(row.trend)}</span>
            </div>
          </div>
        </td>
        <td>${escapeHtml(row.category)}</td>
        <td>${escapeHtml(row.apiType)}</td>
        <td>${escapeHtml(row.intent)}</td>
        <td>${escapeHtml(row.buildDifficulty)}</td>
        <td class="num">${formatInt(row.volume)}</td>
        <td class="num">${formatInt(row.kd)}</td>
        <td class="num">${formatInt(row.trend)}</td>
        <td class="num">${formatInt(row.opportunityScore)}</td>
        <td><span class="label-pill ${labelClass}">${escapeHtml(row.opportunityLabel)}</span></td>
      </tr>`;
  }).join("");
}

function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(render);
}

function applyFiltersFromUI() {
  normalizeMultiSelect(els.sourceInput);
  normalizeMultiSelect(els.categoryInput);
  normalizeMultiSelect(els.apiTypeInput);
  normalizeMultiSelect(els.intentInput);
  normalizeMultiSelect(els.buildDifficultyInput);

  state.filters.query = els.queryInput.value.trim();
  state.filters.queryMode = els.matchModeInput.value || "contains";
  state.filters.excludeKeywords = els.excludeKeywordsInput.value;
  state.filters.minWords = clamp(Math.round(asNumber(els.minWordsInput.value, 1)), 1, 30);
  state.filters.maxWords = clamp(Math.round(asNumber(els.maxWordsInput.value, 30)), 1, 30);
  if (state.filters.maxWords < state.filters.minWords) {
    state.filters.maxWords = state.filters.minWords;
    els.maxWordsInput.value = String(state.filters.maxWords);
  }
  state.filters.minVolume = clamp(Math.round(asNumber(els.minVolumeInput.value, 0)), 0, 100000000);
  state.filters.maxKd = clamp(Math.round(asNumber(els.maxKdInput.value, 100)), 0, 100);
  state.filters.minTrend = clamp(Math.round(asNumber(els.minTrendInput.value, 0)), 0, 100);
  state.filters.minScore = clamp(Math.round(asNumber(els.minScoreInput.value, 0)), -1000, 10000);
  state.filters.sources = getSelectedValues(els.sourceInput);
  state.filters.categories = getSelectedValues(els.categoryInput);
  state.filters.apiTypes = getSelectedValues(els.apiTypeInput);
  state.filters.intents = getSelectedValues(els.intentInput);
  state.filters.buildDifficulties = getSelectedValues(els.buildDifficultyInput);
  state.filters.opportunityLabel = els.opportunityLabelInput.value || ALL;
  state.filters.sortBy = els.sortByInput.value || "opportunityScore";
  state.filters.sortDir = els.sortDirInput.value || "desc";
  state.filters.pageSize = clamp(Math.round(asNumber(els.pageSizeInput.value, 50)), 10, 1000);
  state.filters.highOnly = els.highOnlyInput.checked;
  state.filters.easyOnly = els.easyOnlyInput.checked;

  savePreferences();
  state.page = 1;
  scheduleRender();
}

function syncUIFromFilters() {
  if (state.filters.maxWords < state.filters.minWords) {
    state.filters.maxWords = state.filters.minWords;
  }
  els.queryInput.value = state.filters.query;
  els.matchModeInput.value = state.filters.queryMode;
  els.excludeKeywordsInput.value = state.filters.excludeKeywords;
  els.minWordsInput.value = String(state.filters.minWords);
  els.maxWordsInput.value = String(state.filters.maxWords);
  els.minVolumeInput.value = String(state.filters.minVolume);
  els.maxKdInput.value = String(state.filters.maxKd);
  els.minTrendInput.value = String(state.filters.minTrend);
  els.minScoreInput.value = String(state.filters.minScore);
  els.sortByInput.value = state.filters.sortBy;
  els.sortDirInput.value = state.filters.sortDir;
  els.pageSizeInput.value = String(state.filters.pageSize);
  els.highOnlyInput.checked = state.filters.highOnly;
  els.easyOnlyInput.checked = state.filters.easyOnly;
}

function resetFilters() {
  state.filters = { ...DEFAULT_FILTERS };
  state.page = 1;
  syncUIFromFilters();
  syncFacetControls();
  savePreferences();
  scheduleRender();
}

function savePreferences() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.filters));
  } catch {
    // Ignore localStorage errors.
  }
}

function loadPreferences() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_FILTERS };
    const parsed = JSON.parse(raw);
    const legacyToArray = (arrayValue, singleValue) => {
      if (Array.isArray(arrayValue)) {
        return arrayValue.map((value) => asString(value)).filter(Boolean);
      }
      if (singleValue && singleValue !== ALL) {
        return [asString(singleValue)];
      }
      return [];
    };

    return {
      ...DEFAULT_FILTERS,
      ...parsed,
      queryMode: ["contains", "startsWith", "endsWith", "exact"].includes(parsed.queryMode) ? parsed.queryMode : DEFAULT_FILTERS.queryMode,
      excludeKeywords: asString(parsed.excludeKeywords, DEFAULT_FILTERS.excludeKeywords),
      minWords: clamp(Math.round(asNumber(parsed.minWords, DEFAULT_FILTERS.minWords)), 1, 30),
      maxWords: clamp(Math.round(asNumber(parsed.maxWords, DEFAULT_FILTERS.maxWords)), 1, 30),
      minVolume: asNumber(parsed.minVolume, DEFAULT_FILTERS.minVolume),
      maxKd: asNumber(parsed.maxKd, DEFAULT_FILTERS.maxKd),
      minTrend: asNumber(parsed.minTrend, DEFAULT_FILTERS.minTrend),
      minScore: asNumber(parsed.minScore, DEFAULT_FILTERS.minScore),
      pageSize: asNumber(parsed.pageSize, DEFAULT_FILTERS.pageSize),
      sources: legacyToArray(parsed.sources, parsed.source),
      categories: legacyToArray(parsed.categories, parsed.category),
      apiTypes: legacyToArray(parsed.apiTypes, parsed.apiType),
      intents: legacyToArray(parsed.intents, parsed.intent),
      buildDifficulties: legacyToArray(parsed.buildDifficulties, parsed.buildDifficulty),
      highOnly: Boolean(parsed.highOnly),
      easyOnly: Boolean(parsed.easyOnly)
    };
  } catch {
    return { ...DEFAULT_FILTERS };
  }
}

function formatInt(value) {
  return new Intl.NumberFormat().format(Math.round(value));
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function csvEscape(value) {
  const str = value == null ? "" : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

function rowsToCsv(rows) {
  const lines = [EXPORT_COLUMNS.join(",")];
  for (const row of rows) {
    const values = EXPORT_COLUMNS.map((key) => csvEscape(row[key]));
    lines.push(values.join(","));
  }
  return lines.join("\n");
}

function downloadText(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function exportFilteredCsv() {
  const csv = rowsToCsv(state.filteredRows);
  downloadText(`filter-generator-${timestampSlug()}.csv`, csv, "text/csv;charset=utf-8");
}

function exportFilteredJson() {
  const payload = JSON.stringify(state.filteredRows, null, 2);
  downloadText(`filter-generator-${timestampSlug()}.json`, payload, "application/json;charset=utf-8");
}

function timestampSlug() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function parseCsv(text) {
  const rows = [];
  let current = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
      continue;
    }

    if (char === ',') {
      current.push(field);
      field = "";
      continue;
    }

    if (char === '\n') {
      current.push(field);
      rows.push(current);
      current = [];
      field = "";
      continue;
    }

    if (char === '\r') {
      continue;
    }

    field += char;
  }

  if (field.length > 0 || current.length > 0) {
    current.push(field);
    rows.push(current);
  }

  if (!rows.length) return [];

  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1)
    .filter((cols) => cols.some((c) => String(c).trim() !== ""))
    .map((cols) => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = cols[index] ?? "";
      });
      return obj;
    });
}

async function importFile(file) {
  const text = await file.text();
  const trimmed = text.trim();
  if (!trimmed) throw new Error("File is empty.");

  let rows;
  if (file.name.toLowerCase().endsWith(".json") || trimmed.startsWith("[") || trimmed.startsWith("{")) {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      rows = parsed;
    } else if (Array.isArray(parsed.rows)) {
      rows = parsed.rows;
    } else {
      throw new Error("JSON must be an array or an object with a rows array.");
    }
  } else {
    rows = parseCsv(text);
  }

  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("No rows found in the file.");
  }

  setDataset(rows, { name: file.name, kind: "import" });
}

function mulberry32(seed) {
  let t = seed >>> 0;
  return function rand() {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(array, rand) {
  return array[Math.floor(rand() * array.length)];
}

function generateSyntheticRows(count) {
  const baseRows = seedKeywords;
  const rand = mulberry32(Date.now());
  const prefixes = ["best", "free", "instant", "bulk", "simple", "smart", "fast", "online", "no-code", "starter"];
  const suffixes = ["tool", "builder", "template", "assistant", "optimizer", "checker", "planner", "generator"];
  const audiences = ["for startups", "for creators", "for agencies", "for ecommerce", "for students", "for freelancers", "for sales teams", "for SaaS"];
  const channels = ["seo", "youtube", "instagram", "tiktok", "email", "linkedin", "shopify", "notion"];
  const geos = ["us", "india", "uk", "canada", "australia", "europe"];
  const intents = ["transactional", "commercial", "informational"];
  const buildLevels = ["easy", "medium", "hard"];
  const apiTypes = ["LLM", "Image", "Voice", "No API"];

  const generated = [];

  for (let i = 0; i < count; i += 1) {
    const base = baseRows[i % baseRows.length];
    const mode = i % 5;
    let keyword;

    if (mode === 0) {
      keyword = `${pick(prefixes, rand)} ${base.keyword}`;
    } else if (mode === 1) {
      keyword = `${base.keyword} ${pick(suffixes, rand)}`;
    } else if (mode === 2) {
      keyword = `${base.keyword} ${pick(audiences, rand)}`;
    } else if (mode === 3) {
      keyword = `${pick(channels, rand)} ${base.keyword}`;
    } else {
      keyword = `${base.keyword} ${pick(geos, rand)}`;
    }

    const volume = clamp(Math.round(base.volume * (0.35 + rand() * 2.8) + (rand() * 700)), 20, 250000);
    const kd = clamp(Math.round(base.kd + ((rand() * 24) - 6)), 1, 85);
    const trend = clamp(Math.round(base.trend + ((rand() * 34) - 18)), 5, 100);
    const category = rand() < 0.88 ? base.category : pick(["Business", "Creator", "Sales", "Career", "Productivity", "Support", "Finance"], rand);
    const intent = rand() < 0.7 ? base.intent : pick(intents, rand);
    const apiType = rand() < 0.8 ? base.apiType : pick(apiTypes, rand);
    const buildDifficulty = rand() < 0.7 ? base.buildDifficulty : pick(buildLevels, rand);

    generated.push({
      keyword,
      category,
      volume,
      kd,
      trend,
      intent,
      apiType,
      buildDifficulty,
      source: "synthetic"
    });
  }

  return generated;
}

function bindEvents() {
  const rerenderOnInput = [
    [els.queryInput, "input"],
    [els.matchModeInput, "change"],
    [els.excludeKeywordsInput, "input"],
    [els.minWordsInput, "input"],
    [els.maxWordsInput, "input"],
    [els.minVolumeInput, "input"],
    [els.maxKdInput, "input"],
    [els.minTrendInput, "input"],
    [els.minScoreInput, "input"],
    [els.sortByInput, "change"],
    [els.sortDirInput, "change"],
    [els.sourceInput, "change"],
    [els.categoryInput, "change"],
    [els.apiTypeInput, "change"],
    [els.intentInput, "change"],
    [els.buildDifficultyInput, "change"],
    [els.opportunityLabelInput, "change"],
    [els.pageSizeInput, "change"],
    [els.highOnlyInput, "change"],
    [els.easyOnlyInput, "change"]
  ];

  for (const [el, eventName] of rerenderOnInput) {
    el.addEventListener(eventName, applyFiltersFromUI);
  }

  els.prevPageBtn.addEventListener("click", () => {
    state.page = Math.max(1, state.page - 1);
    scheduleRender();
  });

  els.nextPageBtn.addEventListener("click", () => {
    state.page += 1;
    scheduleRender();
  });

  els.resetFiltersBtn.addEventListener("click", resetFilters);
  els.exportCsvBtn.addEventListener("click", exportFilteredCsv);
  els.exportJsonBtn.addEventListener("click", exportFilteredJson);

  els.downloadSeedBtn.addEventListener("click", () => {
    const seed = seedRows();
    downloadText("seed-keywords.csv", rowsToCsv(seed), "text/csv;charset=utf-8");
  });

  els.restoreSeedBtn.addEventListener("click", () => {
    setDataset(seedKeywords.map((row) => ({ ...row, source: "seed" })), { name: "Seed dataset", kind: "seed" });
  });

  els.generateSyntheticBtn.addEventListener("click", () => {
    const requested = clamp(Math.round(asNumber(els.syntheticCountInput.value, 5000)), 50, 50000);
    els.syntheticCountInput.value = String(requested);
    const rows = generateSyntheticRows(requested);
    setDataset(rows, { name: `${formatInt(requested)} synthetic rows`, kind: "synthetic" });
  });

  els.importFileInput.addEventListener("change", async (event) => {
    const [file] = event.target.files || [];
    if (!file) return;
    try {
      await importFile(file);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      els.datasetMeta.textContent = `Import failed: ${message}`;
    } finally {
      els.importFileInput.value = "";
    }
  });
}

function init() {
  syncUIFromFilters();
  bindEvents();
  setDataset(seedKeywords.map((row) => ({ ...row, source: "seed" })), { name: "Seed dataset", kind: "seed" });
}

init();
