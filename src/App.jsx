import { useState, useEffect } from "react";
import "./App.css";

const STORAGE_KEY = "nookery_shelves_v1";
const THEME_STORAGE_KEY = "nookery_theme_v1";

const THEMES = [
  { id: "oak", label: "Oak" },
  { id: "academia", label: "Dark Academia" },
  { id: "matcha", label: "Matcha" },
];

const STATUS_OPTIONS = [
  { id: "tbr", label: "TBR" },
  { id: "reading", label: "Reading" },
  { id: "read", label: "Read" },
];

const SPINE_COLORS = [
  "#C87D55", "#4A6B5D", "#5C6F8C", "#8C4A52",
  "#B88A44", "#6E7F91", "#7D5A50", "#556B4F",
  "#8A6B8C", "#A45D5D", "#4F6D7A", "#9C7A54",
];

const DECOR_CATALOG = [
  { emoji: "🪴", label: "Potted Monstera" },
  { emoji: "🕯️", label: "Vanilla Candle" },
  { emoji: "☕", label: "Warm Mug" },
  { emoji: "🐈", label: "Sleeping Cat" },
  { emoji: "💐", label: "Dried Flowers" },
  { emoji: "🕰️", label: "Vintage Clock" },
  { emoji: "📻", label: "Retro Radio" },
  { emoji: "🧸", label: "Cozy Bear" },
  { emoji: "🔮", label: "Crystal Ball" },
  { emoji: "🫖", label: "Ceramic Teapot" },
];

const INITIAL_SHELVES = [
  {
    id: "shelf-1",
    items: [
      { id: "b1", type: "book", title: "Dune", author: "Frank Herbert", pages: 412, color: "#C87D55", height: 182, status: "read", rating: 5, notes: "" },
      { id: "b2", type: "book", title: "The Hobbit", author: "J.R.R. Tolkien", pages: 310, color: "#4A6B5D", height: 165, status: "reading", rating: 0, notes: "" },
      { id: "d1", type: "decor", emoji: "🪴", label: "Potted Monstera" },
    ],
  },
  {
    id: "shelf-2",
    items: [
      { id: "d2", type: "decor", emoji: "🕯️", label: "Vanilla Candle" },
      { id: "b5", type: "book", title: "Circe", author: "Madeline Miller", pages: 393, color: "#B88A44", height: 176, status: "tbr", rating: 0, notes: "" },
    ],
  },
  { id: "shelf-3", items: [] },
];

function getSpineWidth(pages) {
  return Math.min(Math.max(Math.round((pages || 280) / 9), 30), 62);
}

function pickRandomColor() {
  return SPINE_COLORS[Math.floor(Math.random() * SPINE_COLORS.length)];
}

function pickRandomHeight() {
  return Math.floor(Math.random() * (190 - 152 + 1)) + 152;
}

export default function App() {
  const [shelves, setShelves] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : INITIAL_SHELVES;
  });

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem(THEME_STORAGE_KEY) || "oak";
  });

  const [selectedItem, setSelectedItem] = useState(null);
  const [activeModal, setActiveModal] = useState(null); // "book" | "decor" | null
  const [targetShelfId, setTargetShelfId] = useState("shelf-1");

  // Book search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Drag-and-drop state
  const [draggedItem, setDraggedItem] = useState(null);
  const [dragOverTarget, setDragOverTarget] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shelves));
  }, [shelves]);

  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const handleSearchBooks = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(
        searchQuery
      )}&limit=6&fields=key,title,author_name,number_of_pages_median,cover_i`;
      const res = await fetch(url);
      const data = await res.json();
      setSearchResults(data.docs || []);
    } catch (err) {
      console.error("Open Library search failed:", err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddBook = (doc) => {
    const newBook = {
      id: `book-${Date.now()}`,
      type: "book",
      title: doc.title,
      author: doc.author_name?.[0] || "Unknown Author",
      pages: doc.number_of_pages_median || 280,
      color: pickRandomColor(),
      height: pickRandomHeight(),
      status: "tbr",
      rating: 0,
      notes: "",
      coverUrl: doc.cover_i
        ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
        : null,
    };

    setShelves((prev) =>
      prev.map((shelf) =>
        shelf.id === targetShelfId
          ? { ...shelf, items: [...shelf.items, newBook] }
          : shelf
      )
    );
    setActiveModal(null);
    setSearchQuery("");
    setSearchResults([]);
  };

  const handleAddDecor = (decor) => {
    const newDecor = {
      id: `decor-${Date.now()}`,
      type: "decor",
      emoji: decor.emoji,
      label: decor.label,
    };

    setShelves((prev) =>
      prev.map((shelf) =>
        shelf.id === targetShelfId
          ? { ...shelf, items: [...shelf.items, newDecor] }
          : shelf
      )
    );
    setActiveModal(null);
  };

  const handleUpdateBook = (shelfId, itemId, updates) => {
    setShelves((prev) =>
      prev.map((shelf) =>
        shelf.id === shelfId
          ? {
              ...shelf,
              items: shelf.items.map((item) =>
                item.id === itemId ? { ...item, ...updates } : item
              ),
            }
          : shelf
      )
    );
    setSelectedItem((prev) => (prev ? { ...prev, ...updates } : null));
  };

  const handleRemoveItem = (shelfId, itemId) => {
    setShelves((prev) =>
      prev.map((shelf) =>
        shelf.id === shelfId
          ? { ...shelf, items: shelf.items.filter((item) => item.id !== itemId) }
          : shelf
      )
    );
    setSelectedItem(null);
  };

  // --- Drag-and-Drop Handlers ---
  const handleDragStart = (e, shelfId, itemId) => {
    setDraggedItem({ shelfId, itemId });
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", itemId);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    setDragOverTarget(null);
  };

  const handleDragOverItem = (e, shelfId, itemId) => {
    e.preventDefault();
    e.stopPropagation();
    if (
      dragOverTarget?.shelfId !== shelfId ||
      dragOverTarget?.itemId !== itemId
    ) {
      setDragOverTarget({ shelfId, itemId });
    }
  };

  const handleDragOverShelf = (e, shelfId) => {
    e.preventDefault();
    if (
      dragOverTarget?.shelfId !== shelfId ||
      dragOverTarget?.itemId !== null
    ) {
      setDragOverTarget({ shelfId, itemId: null });
    }
  };

  const handleDropOnItem = (e, destShelfId, destItemId) => {
    e.preventDefault();
    e.stopPropagation();
    if (
      !draggedItem ||
      (draggedItem.shelfId === destShelfId && draggedItem.itemId === destItemId)
    ) {
      handleDragEnd();
      return;
    }

    setShelves((prev) => {
      const sourceShelf = prev.find((s) => s.id === draggedItem.shelfId);
      const movedItem = sourceShelf?.items.find((i) => i.id === draggedItem.itemId);
      if (!movedItem) return prev;

      return prev.map((shelf) => {
        if (shelf.id === draggedItem.shelfId && shelf.id === destShelfId) {
          const newItems = [...shelf.items];
          const fromIndex = newItems.findIndex((i) => i.id === draggedItem.itemId);
          const toIndex = newItems.findIndex((i) => i.id === destItemId);
          const [removed] = newItems.splice(fromIndex, 1);
          newItems.splice(toIndex, 0, removed);
          return { ...shelf, items: newItems };
        }
        if (shelf.id === draggedItem.shelfId) {
          return {
            ...shelf,
            items: shelf.items.filter((i) => i.id !== draggedItem.itemId),
          };
        }
        if (shelf.id === destShelfId) {
          const newItems = [...shelf.items];
          const toIndex = newItems.findIndex((i) => i.id === destItemId);
          newItems.splice(toIndex, 0, movedItem);
          return { ...shelf, items: newItems };
        }
        return shelf;
      });
    });

    handleDragEnd();
  };

  const handleDropOnShelf = (e, destShelfId) => {
    e.preventDefault();
    if (!draggedItem) return;

    setShelves((prev) => {
      const sourceShelf = prev.find((s) => s.id === draggedItem.shelfId);
      const movedItem = sourceShelf?.items.find((i) => i.id === draggedItem.itemId);
      if (!movedItem) return prev;

      return prev.map((shelf) => {
        if (shelf.id === draggedItem.shelfId && shelf.id === destShelfId) {
          const remaining = shelf.items.filter((i) => i.id !== draggedItem.itemId);
          return { ...shelf, items: [...remaining, movedItem] };
        }
        if (shelf.id === draggedItem.shelfId) {
          return {
            ...shelf,
            items: shelf.items.filter((i) => i.id !== draggedItem.itemId),
          };
        }
        if (shelf.id === destShelfId) {
          return { ...shelf, items: [...shelf.items, movedItem] };
        }
        return shelf;
      });
    });

    handleDragEnd();
  };

  return (
    <div className="nook-page" data-theme={theme}>
      <header className="nook-header">
        <h1>Nookery</h1>
        <p>Drag books and decor to rearrange. Click any book to log status & notes.</p>

        <div className="toolbar">
          <button className="btn-primary" onClick={() => setActiveModal("book")}>
            + Add Book
          </button>
          <button className="btn-secondary" onClick={() => setActiveModal("decor")}>
            + Add Decor
          </button>
          <div className="theme-switcher">
            {THEMES.map((t) => (
              <button
                key={t.id}
                className={`theme-pill ${theme === t.id ? "active" : ""}`}
                onClick={() => setTheme(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="bookcase">
        {shelves.map((shelf) => {
          const isShelfDropTarget =
            dragOverTarget?.shelfId === shelf.id && dragOverTarget?.itemId === null;

          return (
            <div
              key={shelf.id}
              className={`shelf-row ${isShelfDropTarget ? "shelf-drag-over" : ""}`}
              onDragOver={(e) => handleDragOverShelf(e, shelf.id)}
              onDrop={(e) => handleDropOnShelf(e, shelf.id)}
            >
              <div className="shelf-items">
                {shelf.items.map((item) => {
                  const isDragging = draggedItem?.itemId === item.id;
                  const isDragOver =
                    dragOverTarget?.itemId === item.id && !isDragging;
                  const isReading = item.type === "book" && item.status === "reading";

                  return item.type === "book" ? (
                    <button
                      key={item.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, shelf.id, item.id)}
                      onDragEnd={handleDragEnd}
                      onDragOver={(e) => handleDragOverItem(e, shelf.id, item.id)}
                      onDrop={(e) => handleDropOnItem(e, shelf.id, item.id)}
                      className={`book-spine ${isReading ? "is-reading" : ""} ${
                        isDragging ? "is-dragging" : ""
                      } ${isDragOver ? "is-drag-over" : ""}`}
                      style={{
                        backgroundColor: item.color,
                        width: `${getSpineWidth(item.pages)}px`,
                        height: `${item.height}px`,
                      }}
                      onClick={() => setSelectedItem({ ...item, shelfId: shelf.id })}
                      title={`${item.title} by ${item.author}${
                        isReading ? " (Currently Reading)" : ""
                      }`}
                    >
                      {isReading && <span className="reading-ribbon" />}
                      <span className="spine-title">{item.title}</span>
                    </button>
                  ) : (
                    <button
                      key={item.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, shelf.id, item.id)}
                      onDragEnd={handleDragEnd}
                      onDragOver={(e) => handleDragOverItem(e, shelf.id, item.id)}
                      onDrop={(e) => handleDropOnItem(e, shelf.id, item.id)}
                      className={`decor-item ${isDragging ? "is-dragging" : ""} ${
                        isDragOver ? "is-drag-over" : ""
                      }`}
                      onClick={() => setSelectedItem({ ...item, shelfId: shelf.id })}
                      title={item.label}
                    >
                      {item.emoji}
                    </button>
                  );
                })}
              </div>
              <div className="shelf-plank" />
            </div>
          );
        })}
      </main>

      {/* Add Book Modal */}
      {activeModal === "book" && (
        <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="book-modal modal-wide" onClick={(e) => e.stopPropagation()}>
            <h2>Add a Book</h2>

            <div className="shelf-picker">
              <label htmlFor="book-shelf-select">Place on:</label>
              <select
                id="book-shelf-select"
                value={targetShelfId}
                onChange={(e) => setTargetShelfId(e.target.value)}
              >
                <option value="shelf-1">Top Shelf</option>
                <option value="shelf-2">Middle Shelf</option>
                <option value="shelf-3">Bottom Shelf</option>
              </select>
            </div>

            <form className="search-form" onSubmit={handleSearchBooks}>
              <input
                type="text"
                placeholder="Search title or author (e.g. Pride and Prejudice)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <button type="submit" className="btn-primary" disabled={isSearching}>
                {isSearching ? "..." : "Search"}
              </button>
            </form>

            <div className="search-results">
              {searchResults.map((doc) => (
                <div key={doc.key} className="result-row">
                  {doc.cover_i ? (
                    <img
                      src={`https://covers.openlibrary.org/b/id/${doc.cover_i}-S.jpg`}
                      alt={doc.title}
                      className="result-cover"
                    />
                  ) : (
                    <div className="result-cover placeholder">📖</div>
                  )}
                  <div className="result-info">
                    <strong>{doc.title}</strong>
                    <span>{doc.author_name?.[0] || "Unknown Author"}</span>
                  </div>
                  <button className="btn-add-small" onClick={() => handleAddBook(doc)}>
                    Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Decor Modal */}
      {activeModal === "decor" && (
        <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="book-modal modal-wide" onClick={(e) => e.stopPropagation()}>
            <h2>Add Shelf Decor</h2>

            <div className="shelf-picker">
              <label htmlFor="decor-shelf-select">Place on:</label>
              <select
                id="decor-shelf-select"
                value={targetShelfId}
                onChange={(e) => setTargetShelfId(e.target.value)}
              >
                <option value="shelf-1">Top Shelf</option>
                <option value="shelf-2">Middle Shelf</option>
                <option value="shelf-3">Bottom Shelf</option>
              </select>
            </div>

            <div className="decor-grid">
              {DECOR_CATALOG.map((decor) => (
                <button
                  key={decor.label}
                  className="decor-card"
                  onClick={() => handleAddDecor(decor)}
                >
                  <span className="decor-card-emoji">{decor.emoji}</span>
                  <span className="decor-card-label">{decor.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Inspect / Edit / Remove Item Modal */}
      {selectedItem && (
        <div className="modal-backdrop" onClick={() => setSelectedItem(null)}>
          <div className="book-modal" onClick={(e) => e.stopPropagation()}>
            {selectedItem.type === "book" ? (
              <>
                <div
                  className="modal-accent"
                  style={{ backgroundColor: selectedItem.color }}
                />
                {selectedItem.coverUrl && (
                  <img
                    src={selectedItem.coverUrl}
                    alt={selectedItem.title}
                    className="modal-cover"
                  />
                )}
                <h2>{selectedItem.title}</h2>
                <p className="modal-author">by {selectedItem.author}</p>
                <p className="modal-meta">{selectedItem.pages} pages</p>

                {/* Reading Status */}
                <div className="modal-section">
                  <span className="modal-label">Status</span>
                  <div className="status-pills">
                    {STATUS_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        className={`status-pill ${
                          (selectedItem.status || "read") === opt.id ? "active" : ""
                        }`}
                        onClick={() =>
                          handleUpdateBook(selectedItem.shelfId, selectedItem.id, {
                            status: opt.id,
                          })
                        }
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Star Rating */}
                <div className="modal-section">
                  <span className="modal-label">Rating</span>
                  <div className="star-rating">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        className={`star-btn ${
                          (selectedItem.rating || 0) >= star ? "filled" : ""
                        }`}
                        onClick={() =>
                          handleUpdateBook(selectedItem.shelfId, selectedItem.id, {
                            rating: selectedItem.rating === star ? 0 : star,
                          })
                        }
                        aria-label={`Rate ${star} stars`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                {/* Personal Notes */}
                <div className="modal-section">
                  <label className="modal-label" htmlFor="book-notes">
                    Notes & Quotes
                  </label>
                  <textarea
                    id="book-notes"
                    className="notes-input"
                    rows={3}
                    placeholder="Jot down thoughts or a favorite quote..."
                    value={selectedItem.notes || ""}
                    onChange={(e) =>
                      handleUpdateBook(selectedItem.shelfId, selectedItem.id, {
                        notes: e.target.value,
                      })
                    }
                  />
                </div>
              </>
            ) : (
              <>
                <div className="modal-decor-preview">{selectedItem.emoji}</div>
                <h2>{selectedItem.label}</h2>
                <p className="modal-meta">Shelf decoration</p>
              </>
            )}

            <div className="modal-actions">
              <button
                className="btn-remove"
                onClick={() => handleRemoveItem(selectedItem.shelfId, selectedItem.id)}
              >
                Remove
              </button>
              <button className="btn-close" onClick={() => setSelectedItem(null)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}