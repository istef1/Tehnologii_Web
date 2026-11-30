// API Card
// API Name:       Open Library
// Base URL:       https://openlibrary.org
// Endpoint used:  /search.json?q=<query>
// HTTP method:    GET
// Status code:    200
// Fields used:    title, author_name, first_publish_year, cover_i

interface Book {
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
}

interface BookResponse {
  docs: Book[];
}

const statusEl = document.getElementById("status") as HTMLParagraphElement;
const resultsEl = document.getElementById("results") as HTMLDivElement;
const searchForm = document.getElementById("searchForm") as HTMLFormElement;
const queryInput = document.getElementById("queryInput") as HTMLInputElement;
const searchBtn = document.getElementById("searchBtn") as HTMLButtonElement;
const exportBtn = document.getElementById("exportBtn") as HTMLButtonElement;

let currentBooks: Book[] = [];

async function getJSON<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json() as T;
  } finally {
    clearTimeout(timer);
  }
}

function createBookCard(book: Book): HTMLElement {
  const card = document.createElement("article");
  card.className = "book-card";

  const cover = document.createElement("img");
  cover.alt = `Coperta cărții ${book.title}`;
  if (book.cover_i) {
    cover.src = `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`;
  } else {
    cover.alt = `Coperta cărții ${book.title} indisponibilă`;
  }

  const title = document.createElement("h3");
  title.textContent = book.title;

  const author = document.createElement("p");
  author.textContent = `Autor: ${book.author_name?.join(", ") || "Necunoscut"}`;

  const year = document.createElement("p");
  year.textContent = `An: ${book.first_publish_year ?? "Necunoscut"}`;

  card.appendChild(cover);
  card.appendChild(title);
  card.appendChild(author);
  card.appendChild(year);
  return card;
}

function renderBooks(books: Book[]): void {
  resultsEl.textContent = "";
  currentBooks = books;
  exportBtn.disabled = books.length === 0;

  if (books.length === 0) {
    statusEl.textContent = "Nu s-au găsit rezultate.";
    return;
  }

  books.forEach((book) => resultsEl.appendChild(createBookCard(book)));
  statusEl.textContent = `Încărcat (${books.length} rezultate).`;
}

function buildURL(query: string): string {
  return `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}`;
}

async function searchBooks(): Promise<void> {
  const query = queryInput.value.trim();
  if (!query) {
    statusEl.textContent = "Introdu un termen de căutare.";
    return;
  }

  searchBtn.disabled = true;
  exportBtn.disabled = true;
  statusEl.textContent = "Se încarcă…";
  resultsEl.textContent = "";

  try {
    const data = await getJSON<BookResponse>(buildURL(query));
    renderBooks(data.docs ?? []);
    localStorage.setItem("lastBookQuery", query);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Eroare necunoscută";
    currentBooks = [];
    statusEl.textContent = `Încărcare eșuată: ${message}`;
  } finally {
    searchBtn.disabled = false;
  }
}

function exportCSV(): void {
  const escapeCSV = (value: string | number): string =>
    `"${String(value).replace(/"/g, '""')}"`;
  const rows = [
    ["Titlu", "Autor", "An"],
    ...currentBooks.map((book) => [
      book.title,
      book.author_name?.join(", ") || "Necunoscut",
      book.first_publish_year ?? "Necunoscut",
    ]),
  ];
  const csv = rows.map((row) => row.map(escapeCSV).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "carti.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

searchForm.addEventListener("submit", (event: SubmitEvent) => {
  event.preventDefault();
  void searchBooks();
});

exportBtn.addEventListener("click", exportCSV);

window.addEventListener("DOMContentLoaded", () => {
  const lastQuery = localStorage.getItem("lastBookQuery");
  if (lastQuery) {
    queryInput.value = lastQuery;
  }
});
