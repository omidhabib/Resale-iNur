const localBaseUrl = "assets/books/farsi";

const books = [
  { id: "sozler", faTitle: "گفتارها", group: "major", photoFile: "frs_sozler.svg", totalSections: 33, sectionOffset: 1 },
  { id: "asamusa", faTitle: "عصای موسی", group: "major", photoId: "frs_asamusa_new_k", totalSections: 66, sectionOffset: 5 },
  { id: "lemalar", faTitle: "لمعات", group: "major", photoId: "frs_lemalar_new_k", totalSections: 98, sectionOffset: 5 },
  { id: "mektubat", faTitle: "مکتوبات", group: "major", photoId: "frs_mektubat_new_k", totalSections: 125, sectionOffset: 5 },
  { id: "sualar", faTitle: "شعاع‌ها", group: "major", photoId: "frs_sualar_k", totalSections: 182, sectionOffset: 5 },
  { id: "tarihce", faTitle: "زندگی‌نامه", group: "major", photoId: "frs_tarihce_k", totalSections: 174, sectionOffset: 5 },
  { id: "emirdag", faTitle: "نامه‌های امیر داغ", group: "major", photoId: "frs_emirdag_new_k", totalSections: 140, sectionOffset: 5 },
  { id: "barla", faTitle: "نامه‌های بارلا", group: "major", photoId: "frs_barla_new_k", totalSections: 98, sectionOffset: 5 },
  { id: "kastamonu", faTitle: "نامه‌های کاستامونو", group: "major", photoId: "frs_kastamonu_new_k", totalSections: 69, sectionOffset: 5 },
  { id: "genclik", faTitle: "راهنمای جوانان", group: "small", photoId: "frs_genclik_k", totalSections: 64, sectionOffset: 5 },
  { id: "ramazan", faTitle: "رساله رمضان", group: "small", photoId: "frs_ramazan_k", totalSections: 12, sectionOffset: 5 },
  { id: "mukayese", faTitle: "مقایسه قرآن و فلسفه", group: "small", photoId: "frs_mukayese_k", totalSections: 28, sectionOffset: 5 },
  { id: "meyve", faTitle: "رساله میوه", group: "small", photoId: "frs_meyve_k", totalSections: 42, sectionOffset: 5 },
  { id: "ksozler", faTitle: "کلمات کوچک", group: "small", photoId: "frs_ksozler_k", totalSections: 20, sectionOffset: 5 },
  { id: "vesvese", faTitle: "رساله وسوسه", group: "small", photoId: "frs_vesvese_k", totalSections: 15, sectionOffset: 5 },
  { id: "tabiat", faTitle: "رساله طبیعت", group: "small", photoId: "frs_tabiat_k", totalSections: 13, sectionOffset: 5 },
  { id: "ismazam", faTitle: "رساله اسم اعظم", group: "small", photoId: "frs_ism_azam_k", totalSections: 47, sectionOffset: 5 },
  { id: "iman", faTitle: "رساله ایمان", group: "small", photoId: "frs_iman_k", totalSections: 22, sectionOffset: 5 },
  { id: "ihlas", faTitle: "رساله اخلاص", group: "small", photoId: "frs_ihlas_k", totalSections: 24, sectionOffset: 5 },
  { id: "hutbe", faTitle: "خطبه شامیه", group: "small", photoId: "frs_hutbe_k", totalSections: 37, sectionOffset: 5 },
  { id: "hastalar", faTitle: "رساله بیماران", group: "small", photoId: "frs_hastalar_k", totalSections: 37, sectionOffset: 5 },
  { id: "hasir", faTitle: "رساله حشر", group: "small", photoId: "frs_hasir_k", totalSections: 34, sectionOffset: 5 },
  { id: "hanimlar", faTitle: "رساله حجاب", group: "small", photoId: "frs_hanimlar_k", totalSections: 39, sectionOffset: 5 },
  { id: "ayetkubra", faTitle: "آیت الکبری", group: "small", photoId: "frs_ayetkubra_k", totalSections: 48, sectionOffset: 5 },
  { id: "22soz", faTitle: "گفتار بیست و دوم", group: "small", photoId: "frs_22soz_k", totalSections: 18, sectionOffset: 5 }
];

const grid = document.querySelector("#bookGrid");
const searchInput = document.querySelector("#searchInput");
const categorySelect = document.querySelector("#categorySelect");
const emptyState = document.querySelector("#emptyState");
const shelfView = document.querySelector("#shelfView");
const readerView = document.querySelector("#readerView");
const bookFrame = document.querySelector("#bookFrame");
const backLink = document.querySelector("#backLink");
const nextSection = document.querySelector("#nextSection");
const prevSection = document.querySelector("#prevSection");
const topNext = document.querySelector("#topNext");
const topPrev = document.querySelector("#topPrev");
const pageInput = document.querySelector("#pageInput");
const goPage = document.querySelector("#goPage");
const tocTree = document.querySelector("#tocTree");
const toggleToc = document.querySelector("#toggleToc");
const tocRail = document.querySelector("#tocRail");
const fullscreenButton = document.querySelector("#fullscreenButton");
const nightToggle = document.querySelector("#nightToggle");
const fontIncrease = document.querySelector("#fontIncrease");
const fontDecrease = document.querySelector("#fontDecrease");
const shareButton = document.querySelector("#shareButton");
const readerProgress = document.querySelector("#readerProgress");
const bookCount = document.querySelector("#bookCount");
const title = document.querySelector(".title-wrap h1");

let currentBook = null;
let currentSection = 0;
let pendingAnchor = null;
let tocItems = [];
let zoom = 130;
let nightBeforeFullscreen = false;

const persianNumber = new Intl.NumberFormat("fa-IR");

function coverUrl(book) {
  return `${localBaseUrl}/bookPhotos/${book.photoFile || `${book.photoId}.png`}`;
}

function sectionUrl(book, section) {
  return `${localBaseUrl}/books/${book.id}/${book.id}-section-${section}.html`;
}

function tocUrl(book) {
  return `${localBaseUrl}/books/${book.id}/fihrist.txt`;
}

function bookUrl(book, section = 0) {
  return `?lang=fa&book=${encodeURIComponent(book.id)}&sec=${section}`;
}

function sectionFromPage(book, page) {
  const section = Math.floor(Math.max(1, Number(page) || 1) - 1) / book.sectionOffset;
  return Math.max(0, Math.min(Math.floor(section), book.totalSections - 1));
}

function renderBooks() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedGroup = categorySelect.value;
  const visible = books.filter((book) => {
    const matchesSelect = selectedGroup === "all" || book.group === selectedGroup;
    const matchesQuery = `${book.faTitle} ${book.id}`.toLowerCase().includes(query);
    return matchesSelect && matchesQuery;
  });

  grid.innerHTML = visible.map((book) => `
    <a class="book-card" href="${bookUrl(book, 0)}" data-book="${book.id}" aria-label="${book.faTitle}">
      <span class="cover-slot">
        <img src="${coverUrl(book)}" alt="${book.faTitle}" loading="lazy">
      </span>
      <span class="book-title">${book.faTitle}</span>
    </a>
  `).join("");

  emptyState.hidden = visible.length > 0;
  bookCount.textContent = `${persianNumber.format(visible.length)} کتاب`;
}

function cleanTocLabel(value) {
  return value.replace(/^_+/, "").replace(/_/g, " ").trim();
}

function parseToc(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const parts = line.split("::");
      const page = Number((parts[0] || "").replace("#", "")) || index + 1;
      const anchor = parts[1] || `fihrist-${index}`;
      const raw = parts.slice(2).join("::") || `بخش ${index + 1}`;
      const level = Math.min((raw.match(/^_+/)?.[0].length || 0), 5);
      return {
        page,
        anchor,
        label: cleanTocLabel(raw),
        level
      };
    });
}

function renderToc() {
  if (!tocItems.length) {
    tocTree.innerHTML = `<p class="empty-state">فهرست این کتاب آماده نیست.</p>`;
    return;
  }

  tocTree.innerHTML = tocItems.map((item) => `
    <button class="toc-item ${currentBook && sectionFromPage(currentBook, item.page) === currentSection ? "active" : ""}" type="button" data-page="${item.page}" data-anchor="${item.anchor}" style="padding-right: ${8 + item.level * 14}px">
      <span class="toc-icon">${item.level ? "▫" : "▾"}</span>
      <span>${item.label}</span>
    </button>
  `).join("");
}

async function loadToc(book) {
  tocTree.innerHTML = `<p class="empty-state">در حال بارگذاری فهرست...</p>`;
  try {
    const response = await fetch(tocUrl(book));
    if (!response.ok) throw new Error("toc not found");
    tocItems = parseToc(await response.text());
  } catch {
    tocItems = [];
  }
  renderToc();
}

function updateReaderControls() {
  const progress = `${persianNumber.format(currentSection + 1)} / ${persianNumber.format(currentBook.totalSections)}`;
  readerProgress.textContent = progress;
  prevSection.disabled = currentSection === 0;
  nextSection.disabled = currentSection >= currentBook.totalSections - 1;
  topPrev.disabled = prevSection.disabled;
  topNext.disabled = nextSection.disabled;
}

function applyReaderPreferences() {
  try {
    const doc = bookFrame.contentDocument;
    if (!doc) return;
    doc.body.style.fontSize = `${zoom}%`;
    doc.body.classList.toggle("gece", nightToggle.checked);
    doc.body.classList.toggle("gunduz", !nightToggle.checked);
    doc.documentElement.style.colorScheme = nightToggle.checked ? "dark" : "light";
    if (nightToggle.checked) {
      doc.body.style.background = "#111820";
      doc.body.style.color = "#e8edf2";
    } else {
      doc.body.style.background = "";
      doc.body.style.color = "";
    }
  } catch {
    // Reader files are local; this guard keeps controls harmless if an iframe is not ready.
  }
}

function toggleTocPanel() {
  readerView.classList.toggle("toc-collapsed");
}

async function toggleFullscreen() {
  const entering = !document.body.classList.contains("reader-fullscreen");
  if (entering) {
    document.body.classList.add("reader-fullscreen");
    if (readerView.requestFullscreen && !document.fullscreenElement) {
      await readerView.requestFullscreen().catch(() => {});
    }
  } else {
    document.body.classList.remove("reader-fullscreen");
    if (document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen().catch(() => {});
    }
  }
  applyReaderPreferences();
}

async function shareCurrentBook() {
  const url = location.href;
  const text = currentBook ? `${currentBook.faTitle} - رسائل النور فارسی` : "رسائل النور فارسی";
  if (navigator.share) {
    await navigator.share({ title: text, text, url }).catch(() => {});
  } else {
    await navigator.clipboard?.writeText(url);
  }
}

function showShelf(push = false) {
  currentBook = null;
  currentSection = 0;
  tocItems = [];
  shelfView.hidden = false;
  readerView.hidden = true;
  document.body.classList.remove("reader-open", "reader-fullscreen", "reader-night");
  bookFrame.removeAttribute("src");
  title.textContent = "رسائل النور فارسی";
  document.title = "رسائل النور فارسی";
  topPrev.disabled = true;
  topNext.disabled = true;
  backLink.style.display = "none";
  if (push) history.pushState({ view: "shelf" }, "", location.pathname);
}

async function showBook(bookId, section = 0, push = false, anchor = null) {
  const book = books.find((item) => item.id === bookId);
  if (!book) {
    showShelf(push);
    return;
  }

  currentBook = book;
  currentSection = Math.max(0, Math.min(Number(section) || 0, book.totalSections - 1));
  pendingAnchor = anchor;
  document.body.classList.add("reader-open");
  shelfView.hidden = true;
  readerView.hidden = false;
  title.textContent = book.faTitle;
  document.title = `${book.faTitle} | رسائل النور فارسی`;
  bookFrame.src = sectionUrl(book, currentSection);
  backLink.style.display = "inline-flex";
  updateReaderControls();

  if (push) {
    history.pushState({ view: "book", book: book.id, section: currentSection }, "", bookUrl(book, currentSection));
  } else {
    history.replaceState({ view: "book", book: book.id, section: currentSection }, "", bookUrl(book, currentSection));
  }

  await loadToc(book);
}

function changeSection(step) {
  if (!currentBook) return;
  showBook(currentBook.id, currentSection + step, true);
}

function goToPage() {
  if (!currentBook) return;
  const page = Number(pageInput.value);
  if (!page) return;
  showBook(currentBook.id, sectionFromPage(currentBook, page), true, `page-${page}`);
}

function bootFromUrl() {
  const params = new URLSearchParams(location.search);
  const book = params.get("book");
  const section = params.get("sec") || 0;
  if (book) showBook(book, section, false);
  else showShelf(false);
}

grid.addEventListener("click", (event) => {
  const card = event.target.closest(".book-card");
  if (!card) return;
  event.preventDefault();
  showBook(card.dataset.book, 0, true);
});

tocTree.addEventListener("click", (event) => {
  const item = event.target.closest(".toc-item");
  if (!item || !currentBook) return;
  const page = Number(item.dataset.page);
  pageInput.value = page;
  showBook(currentBook.id, sectionFromPage(currentBook, page), true, item.dataset.anchor);
  
  // Auto-close TOC on mobile after selecting a chapter
  if (window.innerWidth <= 768) {
    readerView.classList.add("toc-collapsed");
  }
});

bookFrame.addEventListener("load", () => {
  applyReaderPreferences();
  if (!pendingAnchor) return;
  try {
    const doc = bookFrame.contentDocument;
    const target = doc.querySelector(`[name="${CSS.escape(pendingAnchor)}"], #${CSS.escape(pendingAnchor)}`);
    target?.scrollIntoView({ block: "start" });
  } catch {
    // Local reader files should be accessible; this only guards older browser behavior.
  } finally {
    pendingAnchor = null;
  }
});

searchInput.addEventListener("input", renderBooks);
categorySelect.addEventListener("change", renderBooks);
backLink.addEventListener("click", (event) => {
  event.preventDefault();
  if (currentBook) showShelf(true);
  else history.back();
});
nextSection.addEventListener("click", () => changeSection(1));
prevSection.addEventListener("click", () => changeSection(-1));
topNext.addEventListener("click", () => changeSection(1));
topPrev.addEventListener("click", () => changeSection(-1));
toggleToc.addEventListener("click", toggleTocPanel);
tocRail.addEventListener("click", toggleTocPanel);
fullscreenButton.addEventListener("click", toggleFullscreen);
nightToggle.addEventListener("change", () => {
  document.body.classList.toggle("reader-night", nightToggle.checked);
  applyReaderPreferences();
});
fontIncrease.addEventListener("click", () => {
  zoom = Math.min(190, zoom + 10);
  applyReaderPreferences();
});
fontDecrease.addEventListener("click", () => {
  zoom = Math.max(80, zoom - 10);
  applyReaderPreferences();
});
shareButton.addEventListener("click", shareCurrentBook);
goPage.addEventListener("click", goToPage);
pageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") goToPage();
});
window.addEventListener("popstate", bootFromUrl);
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && document.body.classList.contains("reader-fullscreen")) {
    document.body.classList.remove("reader-fullscreen");
    applyReaderPreferences();
  }
});

const closeTocBtn = document.querySelector("#closeTocBtn");
if (closeTocBtn) {
  closeTocBtn.addEventListener("click", () => {
    readerView.classList.add("toc-collapsed");
  });
}

renderBooks();
bootFromUrl();

// About Us (درباره ما) Modal Event Listeners
const aboutModal = document.querySelector("#aboutModal");
const aboutNavLink = document.querySelector("#aboutNavLink");
const closeAboutBtn = document.querySelector("#closeAboutBtn");

if (aboutNavLink && aboutModal) {
  aboutNavLink.addEventListener("click", (event) => {
    event.preventDefault();
    aboutModal.hidden = false;
  });
}

if (closeAboutBtn && aboutModal) {
  closeAboutBtn.addEventListener("click", () => {
    aboutModal.hidden = true;
  });
  
  // Close modal when clicking on the dark overlay background
  const overlay = aboutModal.querySelector(".modal-overlay");
  if (overlay) {
    overlay.addEventListener("click", () => {
      aboutModal.hidden = true;
    });
  }
}
