import { useState } from "react";
import "./App.css";

const INITIAL_SHELVES = [
  {
    id: "shelf-1",
    items: [
      { id: "b1", type: "book", title: "Dune", author: "Frank Herbert", pages: 412, color: "#C87D55", height: 182 },
      { id: "b2", type: "book", title: "The Hobbit", author: "J.R.R. Tolkien", pages: 310, color: "#4A6B5D", height: 165 },
      { id: "b3", type: "book", title: "Piranesi", author: "Susanna Clarke", pages: 245, color: "#5C6F8C", height: 160 },
      { id: "d1", type: "decor", emoji: "🪴", label: "Potted Monstera" },
      { id: "b4", type: "book", title: "Pachinko", author: "Min Jin Lee", pages: 490, color: "#8C4A52", height: 188 },
    ],
  },
  {
    id: "shelf-2",
    items: [
      { id: "d2", type: "decor", emoji: "🕯️", label: "Vanilla Candle" },
      { id: "b5", type: "book", title: "Circe", author: "Madeline Miller", pages: 393, color: "#B88A44", height: 176 },
      { id: "b6", type: "book", title: "Normal People", author: "Sally Rooney", pages: 266, color: "#6E7F91", height: 158 },
      { id: "d3", type: "decor", emoji: "☕", label: "Warm Mug" },
    ],
  },
  {
    id: "shelf-3",
    items: [],
  },
];

function getSpineWidth(pages) {
  return Math.min(Math.max(Math.round(pages / 9), 30), 62);
}

export default function App() {
  const [shelves, setShelves] = useState(INITIAL_SHELVES);
  const [selectedBook, setSelectedBook] = useState(null);

  const handleRemoveItem = (shelfId, itemId) => {
    setShelves((prev) =>
      prev.map((shelf) =>
        shelf.id === shelfId
          ? { ...shelf, items: shelf.items.filter((item) => item.id !== itemId) }
          : shelf
      )
    );
    setSelectedBook(null);
  };

  return (
    <div className="nook-page">
      <header className="nook-header">
        <h1>Nookery</h1>
        <p>Click any book to inspect or remove it.</p>
      </header>

      <main className="bookcase">
        {shelves.map((shelf) => (
          <div key={shelf.id} className="shelf-row">
            <div className="shelf-items">
              {shelf.items.map((item) =>
                item.type === "book" ? (
                  <button
                    key={item.id}
                    className="book-spine"
                    style={{
                      backgroundColor: item.color,
                      width: `${getSpineWidth(item.pages)}px`,
                      height: `${item.height}px`,
                    }}
                    onClick={() => setSelectedBook({ ...item, shelfId: shelf.id })}
                    title={`${item.title} by ${item.author}`}
                  >
                    <span className="spine-title">{item.title}</span>
                  </button>
                ) : (
                  <div key={item.id} className="decor-item" title={item.label}>
                    {item.emoji}
                  </div>
                )
              )}
            </div>
            <div className="shelf-plank" />
          </div>
        ))}
      </main>

      {selectedBook && (
        <div className="modal-backdrop" onClick={() => setSelectedBook(null)}>
          <div className="book-modal" onClick={(e) => e.stopPropagation()}>
            <div
              className="modal-accent"
              style={{ backgroundColor: selectedBook.color }}
            />
            <h2>{selectedBook.title}</h2>
            <p className="modal-author">by {selectedBook.author}</p>
            <p className="modal-meta">{selectedBook.pages} pages</p>
            <div className="modal-actions">
              <button
                className="btn-remove"
                onClick={() => handleRemoveItem(selectedBook.shelfId, selectedBook.id)}
              >
                Remove from Shelf
              </button>
              <button className="btn-close" onClick={() => setSelectedBook(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}