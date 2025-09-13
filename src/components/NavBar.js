// import React from "react";

// const NavBar = ({
//   isOpen,
//   toggleOpen,
//   isMobile,
//   searchValue,
//   onSearchChange,
//   onTimeFilterChange,
//   onAnimationToggle,
//   animationEnabled,
//   onMapStyleChange,
//   onAccessibilityToggle,
//   onLegendToggle,
//   onDataSourceChange,
// }) => {
//   // Keyboard handler for button activation on Enter or Space
//   const handleKeyPress = (e, action) => {
//     if (e.key === "Enter" || e.key === " ") {
//       e.preventDefault();
//       action();
//     }
//   };

//   return (
//     <>
//       <style>
//         {`
//         nav button:focus, nav select:focus, nav input:focus {
//           outline: 3px solid #99ccff;
//           outline-offset: 2px;
//         }
//         `}
//       </style>
//       <nav
//         style={{
//           position: "fixed",
//           top: 0,
//           left: 0,
//           right: 0,
//           height: 56,
//           backgroundColor: "#004080",
//           color: "white",
//           display: "flex",
//           alignItems: "center",
//           padding: "0 16px",
//           zIndex: 1100,
//           boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
//           userSelect: "none",
//         }}
//       >
//         {/* Hamburger for mobile */}
//         {isMobile && (
//           <button
//             onClick={toggleOpen}
//             aria-label={isOpen ? "Close menu" : "Open menu"}
//             onKeyDown={(e) => handleKeyPress(e, toggleOpen)}
//             style={{
//               background: "none",
//               border: "none",
//               color: "white",
//               fontSize: 28,
//               cursor: "pointer",
//               marginRight: 10,
//             }}
//           >
//             {isOpen ? "✕" : "☰"}
//           </button>
//         )}

//         {/* Brand or Title */}
//         <div
//           tabIndex={0}
//           aria-label="Application title"
//           style={{
//             fontWeight: "bold",
//             fontSize: 20,
//             flexShrink: 0,
//             outlineOffset: 2,
//             outline: "none",
//           }}
//         >
//           Earthquake Visualizer
//         </div>

//         {/* Search bar inside NavBar on mobile */}
//         {isMobile && (
//           <input
//             type="search"
//             placeholder="Search location"
//             aria-label="Search location"
//             value={searchValue}
//             onChange={onSearchChange}
//             style={{
//               marginLeft: 16,
//               padding: "6px 10px",
//               borderRadius: 4,
//               border: "none",
//               flexGrow: 1,
//               fontSize: 16,
//             }}
//           />
//         )}

//         {/* Controls container (show/hide on mobile) */}
//         <div
//           style={{
//             display: isMobile ? (isOpen ? "flex" : "none") : "flex",
//             flexGrow: 1,
//             marginLeft: isMobile ? 0 : 24,
//             gap: 12,
//             alignItems: "center",
//             flexWrap: "wrap",
//           }}
//         >
//           {/* Time filter */}
//           <label htmlFor="time-filter-select" style={{ display: "none" }}>
//             Select time filter
//           </label>
//           <select
//             id="time-filter-select"
//             onChange={(e) => onTimeFilterChange(e.target.value)}
//             defaultValue="day"
//             aria-label="Time range filter"
//             style={{
//               padding: "6px 8px",
//               borderRadius: 4,
//               border: "none",
//               fontSize: 14,
//             }}
//           >
//             <option value="hour">Past Hour</option>
//             <option value="day">Past Day</option>
//             <option value="week">Past Week</option>
//             <option value="month">Past Month</option>
//           </select>

//           {/* Animation toggle button */}
//           <button
//             onClick={onAnimationToggle}
//             onKeyDown={(e) => handleKeyPress(e, onAnimationToggle)}
//             aria-pressed={animationEnabled}
//             aria-label={`Animation ${animationEnabled ? "enabled" : "disabled"}`}
//             style={{
//               padding: "6px 12px",
//               borderRadius: 4,
//               border: "none",
//               backgroundColor: animationEnabled ? "#008000" : "#0066cc",
//               color: "white",
//               cursor: "pointer",
//               fontSize: 14,
//             }}
//           >
//             Animation: {animationEnabled ? "ON" : "OFF"}
//           </button>

//           {/* Accessibility toggle */}
//           <button
//             onClick={onAccessibilityToggle}
//             onKeyDown={(e) => handleKeyPress(e, onAccessibilityToggle)}
//             aria-pressed="false"
//             aria-label="Toggle accessibility mode"
//             style={{
//               padding: "6px 12px",
//               borderRadius: 4,
//               border: "none",
//               backgroundColor: "#0066cc",
//               color: "white",
//               cursor: "pointer",
//               fontSize: 14,
//             }}
//           >
//             Accessibility
//           </button>

//           {/* Legend toggle */}
//           <button
//             onClick={onLegendToggle}
//             onKeyDown={(e) => handleKeyPress(e, onLegendToggle)}
//             aria-pressed="true"
//             aria-label="Toggle legend visibility"
//             style={{
//               padding: "6px 12px",
//               borderRadius: 4,
//               border: "none",
//               backgroundColor: "#0066cc",
//               color: "white",
//               cursor: "pointer",
//               fontSize: 14,
//             }}
//           >
//             Legend
//           </button>

//           {/* Map style selector */}
//           <label htmlFor="map-style-select" style={{ display: "none" }}>
//             Map style selector
//           </label>
//           <select
//             id="map-style-select"
//             onChange={(e) => onMapStyleChange(e.target.value)}
//             defaultValue="light"
//             aria-label="Map style selector"
//             style={{
//               padding: "6px 8px",
//               borderRadius: 4,
//               border: "none",
//               fontSize: 14,
//             }}
//           >
//             <option value="light">Light</option>
//             <option value="dark">Dark</option>
//             <option value="satellite">Satellite</option>
//           </select>

//           {/* Data source selector */}
//           <label htmlFor="data-source-select" style={{ display: "none" }}>
//             Data source selector
//           </label>
//           <select
//             id="data-source-select"
//             onChange={(e) => onDataSourceChange(e.target.value)}
//             defaultValue="usgs"
//             aria-label="Data source selector"
//             style={{
//               padding: "6px 8px",
//               borderRadius: 4,
//               border: "none",
//               fontSize: 14,
//             }}
//           >
//             <option value="usgs">USGS</option>
//             <option value="emsc">EMSC</option>
//             <option value="other">Other</option>
//           </select>
//         </div>
//       </nav>
//     </>
//   );
// };

// export default NavBar;
















import React from "react";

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
  onLocateMe, // <-- New prop for Locate Me
}) => {
  const handleKeyPress = (e, action) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      action();
    }
  };

  return (
    <>
      <style>
        {`
        nav button:focus, nav select:focus, nav input:focus {
          outline: 3px solid #99ccff;
          outline-offset: 2px;
        }
        `}
      </style>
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
        {isMobile && (
          <button
            onClick={toggleOpen}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            onKeyDown={(e) => handleKeyPress(e, toggleOpen)}
            style={{
              background: "none",
              border: "none",
              color: "white",
              fontSize: 28,
              cursor: "pointer",
              marginRight: 10,
            }}
          >
            {isOpen ? "✕" : "☰"}
          </button>
        )}

        <div
          tabIndex={0}
          aria-label="Application title"
          style={{ fontWeight: "bold", fontSize: 20, flexShrink: 0 }}
        >
          Earthquake Visualizer
        </div>

        {isMobile && (
          <input
            type="search"
            placeholder="Search location"
            aria-label="Search location"
            value={searchValue}
            onChange={onSearchChange}
            style={{
              marginLeft: 16,
              padding: "6px 10px",
              borderRadius: 4,
              border: "none",
              flexGrow: 1,
              fontSize: 16,
            }}
          />
        )}

        <div
          style={{
            display: isMobile ? (isOpen ? "flex" : "none") : "flex",
            flexGrow: 1,
            marginLeft: isMobile ? 0 : 24,
            gap: 12,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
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

          <button
            onClick={onAnimationToggle}
            onKeyDown={(e) => handleKeyPress(e, onAnimationToggle)}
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

          {/* Locate Me button */}
          <button
            onClick={onLocateMe}
            onKeyDown={(e) => handleKeyPress(e, onLocateMe)}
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

          <button
            onClick={onLegendToggle}
            onKeyDown={(e) => handleKeyPress(e, onLegendToggle)}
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

          <select
            onChange={(e) => onDataSourceChange(e.target.value)}
            defaultValue="usgs"
            aria-label="Data source selector"
            style={{ padding: "6px 8px", borderRadius: 4, border: "none", fontSize: 14 }}
          >
            <option value="usgs">USGS</option>
            {/* <option value="emsc">EMSC</option>
            <option value="other">Other</option> */}
          </select>
        </div>
      </nav>
    </>
  );
};

export default NavBar;
