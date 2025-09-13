import React, { useState, useEffect, useRef } from "react";

const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org/search?format=json&q=";

const NavBar = ({
  isOpen,
  toggleOpen,
  isMobile,
  searchValue,
  onSearchChange,
  onTimeFilterChange,
  onAnimationToggle,
  animationEnabled,
  onMapStyleChange,
  onLegendToggle,
  onDataSourceChange,
  onLocateMe,
  onShowUpdates,
  onSelectPlace,
}) => {
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsVisible, setSuggestionsVisible] = useState(false);
  const debounceTimeout = useRef(null);
  const inputRef = useRef(null);

  const handleKeyPress = (e, action) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      action();
    }
  };

  useEffect(() => {
    if (searchValue.trim().length < 3) {
      setSuggestions([]);
      setSuggestionsVisible(false);
      return;
    }
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    debounceTimeout.current = setTimeout(() => {
      fetch(NOMINATIM_BASE_URL + encodeURIComponent(searchValue))
        .then((res) => res.json())
        .then((data) => {
          setSuggestions(data);
          setSuggestionsVisible(true);
        })
        .catch(() => {
          setSuggestions([]);
          setSuggestionsVisible(false);
        });
    }, 300);
    return () => clearTimeout(debounceTimeout.current);
  }, [searchValue]);

  const handleSuggestionClick = (place) => {
    onSearchChange({ target: { value: place.display_name } });
    if (onSelectPlace) onSelectPlace(place);
    setSuggestionsVisible(false);
    if (isMobile) toggleOpen(); // close menu on mobile after selection
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (inputRef.current && !inputRef.current.contains(event.target)) {
        setSuggestionsVisible(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <style>{`
        nav button:focus, nav select:focus, nav input:focus {
          outline: 3px solid #99ccff;
          outline-offset: 2px;
        }
        .hamburger-button {
          position: fixed;
          top: 8px;
          left: 16px;
          background: none;
          border: none;
          color: white;
          font-size: 28px;
          cursor: pointer;
          z-index: 1300;
          user-select: none;
        }
        .mobile-menu {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: #004080;
          z-index: 1200;
          display: flex;
          flex-direction: column;
          padding: 16px;
          transform: translateY(-100%);
          transition: transform 0.3s ease;
          overflow-y: auto;
        }
        .mobile-menu.open {
          transform: translateY(0);
        }
        .search-container {
          position: sticky;
          top: 0;
          background: #004080;
          z-index: 1250;
          padding-bottom: 8px;
          border-bottom: 1px solid #ccc;
        }
        .search-input {
          width: 100%;
          height: 40px;
          padding: 8px 12px;
          font-size: 16px;
          border-radius: 6px;
          border: none;
          outline: none;
        }
        .suggestions-list {
          max-height: 180px;
          overflow-y: auto;
          background: white;
          color: black;
          border: 1px solid #ccc;
          border-radius: 4px;
          margin-top: 4px;
          font-size: 14px;
          position: relative;
          z-index: 1300;
        }
        .suggestion-item {
          padding: 6px 10px;
          cursor: pointer;
        }
        .suggestion-item:hover {
          background-color: #f0f0f0;
        }
        .mobile-menu-content {
          margin-top: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          color: white;
        }
        .mobile-menu button,
        .mobile-menu select {
          font-size: 16px;
          border-radius: 6px;
          padding: 10px;
          border: none;
          cursor: pointer;
        }
        .mobile-menu button:focus,
        .mobile-menu select:focus {
          outline: 3px solid #99ccff;
          outline-offset: 2px;
        }
        .mobile-menu button {
          background-color: #0077cc;
          color: white;
        }
        .mobile-menu select {
          background-color: #005a9e;
          color: white;
        }
      `}</style>

      {/* Hamburger toggle button always shown on mobile */}
      {isMobile && (
        <button
          onClick={toggleOpen}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          className="hamburger-button"
        >
          {isOpen ? "✕" : "☰"}
        </button>
      )}

      {/* Desktop NavBar */}
      {!isMobile && (
        <nav
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            height: 56,
            backgroundColor: "#004080",
            color: "white",
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            zIndex: 1100,
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            userSelect: "none",
          }}
        >
          <div
            tabIndex={0}
            aria-label="Application title"
            style={{ fontWeight: "bold", fontSize: 20, flexShrink: 0 }}
          >
            Earthquake Visualizer
          </div>

          {/* Desktop controls container */}
          <div
            style={{
              flexGrow: 1,
              marginLeft: 24,
              gap: 12,
              alignItems: "center",
              flexWrap: "wrap",
              display: "flex",
            }}
          >
            {/* Time range filter */}
            <select
              onChange={(e) => onTimeFilterChange(e.target.value)}
              defaultValue="day"
              aria-label="Time range filter"
              style={{ padding: "6px 8px", borderRadius: 4, border: "none", fontSize: 14 }}
            >
              <option value="hour">Past Hour</option>
              <option value="day">Past Day</option>
              <option value="week">Past Week</option>
              <option value="month">Past Month</option>
            </select>

            {/* Animation toggle */}
            <button
              onClick={onAnimationToggle}
              aria-pressed={animationEnabled}
              aria-label={`Animation ${animationEnabled ? "enabled" : "disabled"}`}
              style={{
                padding: "6px 12px",
                borderRadius: 4,
                border: "none",
                backgroundColor: animationEnabled ? "#008000" : "#0066cc",
                color: "white",
                cursor: "pointer",
                fontSize: 14,
              }}
            >
              Animation: {animationEnabled ? "ON" : "OFF"}
            </button>

            {/* Locate me button */}
            <button
              onClick={onLocateMe}
              aria-label="Locate me"
              style={{
                padding: "6px 12px",
                borderRadius: 4,
                border: "none",
                backgroundColor: "#0066cc",
                color: "white",
                cursor: "pointer",
                fontSize: 14,
              }}
            >
              Locate Me
            </button>

            {/* Updates button */}
            <button
              onClick={onShowUpdates}
              aria-label="Show updates"
              style={{
                padding: "6px 12px",
                borderRadius: 4,
                border: "none",
                backgroundColor: "#0077cc",
                color: "white",
                cursor: "pointer",
                fontSize: 14,
              }}
            >
              Updates
            </button>

            {/* Legend toggle */}
            <button
              onClick={onLegendToggle}
              aria-pressed="true"
              aria-label="Toggle legend visibility"
              style={{
                padding: "6px 12px",
                borderRadius: 4,
                border: "none",
                backgroundColor: "#0066cc",
                color: "white",
                cursor: "pointer",
                fontSize: 14,
              }}
            >
              Legend
            </button>

            {/* Map style selector */}
            <select
              onChange={(e) => onMapStyleChange(e.target.value)}
              defaultValue="light"
              aria-label="Map style selector"
              style={{ padding: "6px 8px", borderRadius: 4, border: "none", fontSize: 14 }}
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="satellite">Satellite</option>
            </select>

            {/* Data source */}
            <select
              onChange={(e) => onDataSourceChange(e.target.value)}
              defaultValue="usgs"
              aria-label="Data source selector"
              style={{ padding: "6px 8px", borderRadius: 4, border: "none", fontSize: 14 }}
            >
              <option value="usgs">USGS</option>
            </select>
          </div>
        </nav>
      )}

      {/* Mobile menu */}
      {isMobile && (
        <div className={`mobile-menu ${isOpen ? "open" : ""}`} aria-hidden={!isOpen}>
          {/* Fixed size search container at top */}
          <div className="search-container">
            <input
              type="search"
              className="search-input"
              placeholder="Search location"
              aria-label="Search location"
              value={searchValue}
              onChange={onSearchChange}
              onFocus={() => {
                if (suggestions.length > 0) setSuggestionsVisible(true);
              }}
              ref={inputRef}
              autoComplete="off"
            />
            {suggestionsVisible && suggestions.length > 0 && (
              <div className="suggestions-list" role="listbox">
                {suggestions.map((place) => (
                  <div
                    key={place.place_id}
                    className="suggestion-item"
                    role="option"
                    tabIndex={0}
                    onClick={() => handleSuggestionClick(place)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSuggestionClick(place);
                    }}
                  >
                    {place.display_name}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mobile-menu-content">
            <select onChange={(e) => onTimeFilterChange(e.target.value)} defaultValue="day" aria-label="Time range filter">
              <option value="hour">Past Hour</option>
              <option value="day">Past Day</option>
              <option value="week">Past Week</option>
              <option value="month">Past Month</option>
            </select>

            <button onClick={onAnimationToggle} aria-pressed={animationEnabled} aria-label={`Animation ${animationEnabled ? "enabled" : "disabled"}`}>
              Animation: {animationEnabled ? "ON" : "OFF"}
            </button>

            <button onClick={onLocateMe} aria-label="Locate me">Locate Me</button>
            <button onClick={onShowUpdates} aria-label="Show updates">Updates</button>
            <button onClick={onLegendToggle} aria-pressed="true" aria-label="Toggle legend visibility">Legend</button>

            <select onChange={(e) => onMapStyleChange(e.target.value)} defaultValue="light" aria-label="Map style selector">
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="satellite">Satellite</option>
            </select>

            <select onChange={(e) => onDataSourceChange(e.target.value)} defaultValue="usgs" aria-label="Data source selector">
              <option value="usgs">USGS</option>
            </select>
          </div>
        </div>
      )}
    </>
  );
};

export default NavBar;

