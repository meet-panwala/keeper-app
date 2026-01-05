import React, { useState } from "react";

function SearchArea({ onSearch }) {
  const [searchTerm, setSearchTerm] = useState("");

  function handleChange(event) {
    const value = event.target.value;
    setSearchTerm(value);
    onSearch(value);
  }

  function clearSearch() {
    setSearchTerm("");
    onSearch("");
  }

  return (
    <div className="search-area">
      <div className="search-container">
        <input
          type="text"
          placeholder="Search notes..."
          value={searchTerm}
          onChange={handleChange}
          className="search-input"
        />
        {searchTerm && (
          <button 
            onClick={clearSearch} 
            className="clear-search-btn"
            title="Clear search"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

export default SearchArea;
