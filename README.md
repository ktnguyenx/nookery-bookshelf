# Nookery

**Live Demo:** [nookery-bookshelf.vercel.app](https://your-url.vercel.app)

A cozy, interactive digital bookshelf built with React and Vite. Instead of tracking your reading in a spreadsheet, **Nookery** lets you place real books on wooden shelves, style the space with trinkets, and rearrange everything with drag-and-drop.

## Features

- **Live Book Search:** Powered by the [Open Library API](https://openlibrary.org/developers/api) to pull book titles, authors, page counts, and cover art.
- **Dynamic Book Spines:** Spine width automatically scales based on page count so thick novels look chunkier than short novellas.
- **Decoratable Shelves:** Add cozy shelf trinkets (plants, candles, mugs, a sleeping cat, vintage clocks, and more) right alongside your books.
- **Drag-and-Drop Rearranging:** Reorder books and decor within a shelf or move them across shelves with live drop-target highlights.
- **Automatic Persistence:** Your custom shelf layout automatically saves to `localStorage` so nothing disappears on refresh.

## Tech Stack

- **Frontend:** React, Vite, CSS3
- **API:** Open Library Search & Covers API
- **State & Storage:** React Hooks + Browser `localStorage`
- **Interactions:** Native HTML5 Drag and Drop API

## Getting Started

```bash
git clone [https://github.com/ktnguyenx/nookery-bookshelf.git](https://github.com/YOUR-USERNAME/nookery-bookshelf.git)
cd nookery-bookshelf
npm install
npm run dev
```

Open http://localhost:5173 in your browser to start curating your shelf.

## Roadmap

- [x] v0.1: Visual wooden bookcase, dynamic spines, and book detail modal

- [x] v0.2: Open Library book search, decor catalog, and localStorage auto-save

- [x] v0.3: Drag-and-drop rearranging across shelves

- [ ] v0.4: Reading status tags (Currently Reading, Read, TBR), personal notes, and custom wood/room themes

- [ ] v0.5: Custom illustrated SVG decor & spine color customization
