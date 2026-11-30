"use strict";
// API Card
// API Name:       Open Library
// Base URL:       https://openlibrary.org
// Endpoint used:  /search.json?q=<query>
// HTTP method:    GET
// Status code:    200
// Fields used:    title, author_name, first_publish_year, cover_i
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
const searchForm = document.getElementById("searchForm");
const queryInput = document.getElementById("queryInput");
const searchBtn = document.getElementById("searchBtn");
const exportBtn = document.getElementById("exportBtn");
let currentBooks = [];
async function getJSON(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        return await response.json();
    }
    finally {
        clearTimeout(timer);
    }
}
function createBookCard(book) {
    var _a;
    var _b;
    const card = document.createElement("article");
    card.className = "book-card";
    const cover = document.createElement("img");
    cover.alt = `Coperta cărții ${book.title}`;
    if (book.cover_i) {
        cover.src = `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`;
    }
    else {
        cover.alt = `Coperta cărții ${book.title} indisponibilă`;
    }
    const title = document.createElement("h3");
    title.textContent = book.title;
    const author = document.createElement("p");
    author.textContent = `Autor: ${((_a = book.author_name) === null || _a === void 0 ? void 0 : _a.join(", ")) || "Necunoscut"}`;
    const year = document.createElement("p");
    year.textContent = `An: ${(_b = book.first_publish_year) !== null && _b !== void 0 ? _b : "Necunoscut"}`;
    card.appendChild(cover);
    card.appendChild(title);
    card.appendChild(author);
    card.appendChild(year);
    return card;
}
function renderBooks(books) {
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
function buildURL(query) {
    return `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}`;
}
async function searchBooks() {
    var _a;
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
        const data = await getJSON(buildURL(query));
        renderBooks((_a = data.docs) !== null && _a !== void 0 ? _a : []);
        localStorage.setItem("lastBookQuery", query);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Eroare necunoscută";
        currentBooks = [];
        statusEl.textContent = `Încărcare eșuată: ${message}`;
    }
    finally {
        searchBtn.disabled = false;
    }
}
function exportCSV() {
    const escapeCSV = (value) => `"${String(value).replace(/"/g, '""')}"`;
    const rows = [
        ["Titlu", "Autor", "An"],
        ...currentBooks.map((book) => { var _a; var _b; return [
            book.title,
            ((_a = book.author_name) === null || _a === void 0 ? void 0 : _a.join(", ")) || "Necunoscut",
            (_b = book.first_publish_year) !== null && _b !== void 0 ? _b : "Necunoscut",
        ]; }),
    ];
    const csv = rows.map((row) => row.map(escapeCSV).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "carti.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
searchForm.addEventListener("submit", (event) => {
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
