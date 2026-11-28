// Lazy JSON loader. Paths are resolved relative to this module, so the app works
// under any base path (sub-folder hosting, PWA, Tauri, Capacitor).

const DATA_BASE = new URL("../../public/data/", import.meta.url);
export const MEDIA_BASE = new URL("../../public/media/", import.meta.url);
export const LABS_BASE = new URL("../../public/labs/", import.meta.url);
export const MODULES_BASE = new URL("../../public/modules/", import.meta.url);

const cache = new Map();

export function getJSON(rel) {
  if (!cache.has(rel)) {
    cache.set(
      rel,
      fetch(new URL(rel, DATA_BASE)).then((r) => {
        if (!r.ok) throw new Error(`تعذّر تحميل البيانات: ${rel} (${r.status})`);
        return r.json();
      })
    );
    cache.get(rel).catch(() => cache.delete(rel));
  }
  return cache.get(rel);
}

export const mediaUrl = (rel) => new URL(rel, MEDIA_BASE).href;
export const labUrl = (rel) => new URL(rel, LABS_BASE).href;
export const moduleUrl = (rel) => new URL(rel, MODULES_BASE).href;

/** Book registry: every reader/library book in one place. */
export const BOOKS = {
  lubab: {
    id: "lubab",
    title: "اللباب في شرح الكتاب",
    sub: "عبد الغني الغنيمي الميداني — الفقه الحنفي",
    file: "books/lubab_pages.json",
    shamela: "https://shamela.ws/book/21496",
  },
  hidayah: {
    id: "hidayah",
    title: "الهداية شرح بداية المبتدي",
    sub: "برهان الدين المرغيناني — الفقه الحنفي",
    file: "books/hidayah_pages.json",
  },
  mantiq: {
    id: "mantiq",
    title: "شرح التهذيب (اليزدي) مع حاشية فرح التقريب",
    sub: "المنطق — الشاملة 38553",
    file: "books/mantiq_pages.json",
    shamela: "https://shamela.ws/book/38553",
  },
  munazara: {
    id: "munazara",
    title: "آداب البحث والمناظرة",
    sub: "محيي الدين عبد الحميد",
    file: "books/munazara_pages.json",
  },
};

/** Alfiyyah has its own richer corpus (pages + verses + lessons). */
export async function bookPages(bookId) {
  if (bookId === "alfiyyah") {
    const c = await getJSON("books/alfiyyah_corpus.json");
    const pages = {};
    for (const p of c.pages) {
      pages[p.pdf_page] = [p.header, p.body || p.full_text, p.footnotes ? "— — —\n" + p.footnotes : ""]
        .filter(Boolean)
        .join("\n");
    }
    return pages;
  }
  return getJSON(BOOKS[bookId].file);
}
