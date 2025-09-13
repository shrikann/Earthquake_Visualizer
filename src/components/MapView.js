import React, { useEffect, useState, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Tooltip,
  ZoomControl,
  useMapEvents,
} from "react-leaflet";
import NavBar from "./NavBar";
import "leaflet/dist/leaflet.css";

const Legend = () => (
  <div
    style={{
      backgroundColor: "white",
      padding: "10px 15px",
      borderRadius: 5,
      boxShadow: "0 0 15px rgba(0,0,0,0.2)",
      fontSize: 14,
      color: "#333",
      lineHeight: "20px",
      textAlign: "left",
      width: 180,
      marginTop: 8,
      position: "fixed",
      bottom: 20,
      left: 20,
      userSelect: "none",
      zIndex: 1000,
    }}
  >
    <strong>Magnitude Legend</strong>
    <div style={{ display: "flex", alignItems: "center", marginTop: 6 }}>
      <div style={{ width: 50, display: "flex", justifyContent: "center" }}>
        <svg width="25" height="15">
          <circle cx="7" cy="7" r="4" fill="#1a9850" fillOpacity="0.6" />
        </svg>
      </div>
      <div style={{ flex: 1, paddingLeft: 10 }}>Magnitude &lt; 2</div>
    </div>
    <div style={{ display: "flex", alignItems: "center", marginTop: 6 }}>
      <div style={{ width: 50, display: "flex", justifyContent: "center" }}>
        <svg width="35" height="20">
          <circle cx="10" cy="10" r="8" fill="#91cf60" fillOpacity="0.6" />
        </svg>
      </div>
      <div style={{ flex: 1, paddingLeft: 10 }}>Magnitude 2–3</div>
    </div>
    <div style={{ display: "flex", alignItems: "center", marginTop: 6 }}>
      <div style={{ width: 50, display: "flex", justifyContent: "center" }}>
        <svg width="50" height="30">
          <circle cx="15" cy="15" r="12" fill="#d9ef8b" fillOpacity="0.6" />
        </svg>
      </div>
      <div style={{ flex: 1, paddingLeft: 10 }}>Magnitude 3–4</div>
    </div>
    <div style={{ display: "flex", alignItems: "center", marginTop: 6 }}>
      <div style={{ width: 50, display: "flex", justifyContent: "center" }}>
        <svg width="50" height="30">
          <circle cx="15" cy="15" r="12" fill="#fee08b" fillOpacity="0.6" />
        </svg>
      </div>
      <div style={{ flex: 1, paddingLeft: 10 }}>Magnitude 4–5</div>
    </div>
    <div style={{ display: "flex", alignItems: "center", marginTop: 6 }}>
      <div style={{ width: 50, display: "flex", justifyContent: "center" }}>
        <svg width="50" height="30">
          <circle cx="15" cy="15" r="12" fill="#fc8d59" fillOpacity="0.6" />
        </svg>
      </div>
      <div style={{ flex: 1, paddingLeft: 10 }}>Magnitude 5–6</div>
    </div>
    <div style={{ display: "flex", alignItems: "center", marginTop: 6 }}>
      <div style={{ width: 50, display: "flex", justifyContent: "center" }}>
        <svg width="50" height="30">
          <circle cx="15" cy="15" r="12" fill="#d73027" fillOpacity="0.6" />
        </svg>
      </div>
      <div style={{ flex: 1, paddingLeft: 10 }}>Magnitude ≥ 6</div>
    </div>
  </div>
);

const getColorByMagnitude = (magnitude) => {
  if (magnitude >= 6) return "#d73027";
  if (magnitude >= 5) return "#fc8d59";
  if (magnitude >= 4) return "#fee08b";
  if (magnitude >= 3) return "#d9ef8b";
  if (magnitude >= 2) return "#91cf60";
  return "#1a9850";
};

const MapView = () => {
  const [earthquakes, setEarthquakes] = useState([]);
  const [titleVisible, setTitleVisible] = useState(true);
  const [minMagnitude, setMinMagnitude] = useState(1);
  const [timeFilter, setTimeFilter] = useState("day");
  const [animationEnabled, setAnimationEnabled] = useState(false);
  const [animationPlaying, setAnimationPlaying] = useState(false);
  const [animationSpeed, setAnimationSpeed] = useState(1000);
  const [animationTime, setAnimationTime] = useState(null);
  const [mapStyle, setMapStyle] = useState("light");
  const [legendVisible, setLegendVisible] = useState(true);
  const [dataSource, setDataSource] = useState("usgs");
  const [searchValue, setSearchValue] = useState("");
  const [userLocation, setUserLocation] = useState(null);
  const [showUpdates, setShowUpdates] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [mapFullscreen, setMapFullscreen] = useState(false);

  const hideTimeout = useRef(null);
  const animationTimer = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768 && mapFullscreen) {
        setMapFullscreen(false); // exit fullscreen if resizing to desktop
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [mapFullscreen]);

  const toggleNavOpen = () => setNavOpen((open) => !open);
  const handleShowUpdates = () => setShowUpdates(true);
  const toggleFullscreen = () => setMapFullscreen((fs) => !fs);

  const locateUser = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) =>
          setUserLocation([position.coords.latitude, position.coords.longitude]),
        (error) => {
          console.error("Geolocation error:", error);
          alert("Could not retrieve your location.");
        },
        { enableHighAccuracy: true }
      );
    } else {
      alert("Geolocation not supported.");
    }
  };

  const handleSelectPlace = (place) => {
    if (place && place.lat && place.lon) {
      setSearchValue(place.display_name);
      setNavOpen(false);
    }
  };

  useEffect(() => {
    let url = "";
    const now = new Date();
    let start;
    switch (timeFilter) {
      case "hour":
        start = new Date(now.getTime() - 3600000);
        break;
      case "day":
        start = new Date(now.getTime() - 86400000);
        break;
      case "week":
        start = new Date(now.getTime() - 7 * 86400000);
        break;
      case "month":
        start = new Date(now.getTime() - 30 * 86400000);
        break;
      default:
        start = new Date(now.getTime() - 86400000);
    }
    const starttime = start.toISOString().split("T")[0];
    const endtime = now.toISOString().split("T")[0];

    if (dataSource === "usgs") {
      if (timeFilter === "hour")
        url = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson";
      else if (timeFilter === "day")
        url = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson";
      else if (timeFilter === "week")
        url = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson";
      else if (timeFilter === "month")
        url = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_month.geojson";
      else url = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson";
    } else if (dataSource === "emsc") {
      url = `https://www.seismicportal.eu/fdsnws/event/1/query?format=geojson&starttime=${starttime}&endtime=${endtime}`;
    } else {
      url = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson";
    }

    setLoading(true);
    setError(null);

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Network response was not ok (${res.status})`);
        return res.json();
      })
      .then((data) => {
        const features = (data.features || []).sort((a, b) => a.properties.time - b.properties.time);
        setEarthquakes(features);
        setAnimationTime(features.length > 0 ? features[0].properties.time : null);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch earthquake data:", err);
        setEarthquakes([]);
        setAnimationTime(null);
        setError("Failed to fetch earthquake data.");
        setLoading(false);
      });
  }, [dataSource, timeFilter]);

  useEffect(() => {
    if (!animationEnabled || !animationPlaying || earthquakes.length === 0) {
      clearInterval(animationTimer.current);
      return;
    }
    const sortedTimes = earthquakes.map((eq) => eq.properties.time);
    let idx = sortedTimes.findIndex((t) => t >= animationTime);
    if (idx === -1) idx = 0;
    animationTimer.current = setInterval(() => {
      idx++;
      if (idx >= sortedTimes.length) {
        idx = 0;
        setAnimationPlaying(false);
        clearInterval(animationTimer.current);
      } else {
        setAnimationTime(sortedTimes[idx]);
      }
    }, animationSpeed);
    return () => clearInterval(animationTimer.current);
  }, [animationEnabled, animationPlaying, animationTime, animationSpeed, earthquakes]);

  const MAP_STYLE_URLS = {
    light: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    dark: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    satellite: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
  };

  const MapInteractions = () => {
    useMapEvents({
      zoomstart: () => {
        setTitleVisible(false);
        if (hideTimeout.current) clearTimeout(hideTimeout.current);
      },
      movestart: () => {
        setTitleVisible(false);
        if (hideTimeout.current) clearTimeout(hideTimeout.current);
      },
      moveend: () => {
        hideTimeout.current = setTimeout(() => setTitleVisible(true), 2000);
      },
    });
    return null;
  };

  const isNearby = (quakeLat, quakeLng, userLat, userLng, radiusKm = 100) => {
    const toRad = (x) => (x * Math.PI) / 180;
    const dLat = toRad(userLat - quakeLat);
    const dLng = toRad(userLng - quakeLng);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(quakeLat)) *
        Math.cos(toRad(userLat)) *
        Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return 6371 * c <= radiusKm;
  };

  const filteredEarthquakes = earthquakes.filter((q) => {
    if (typeof q.properties.mag !== "number" || q.properties.mag < minMagnitude) return false;
    if (searchValue.trim() !== "")
      if (!(q.properties.place || "").toLowerCase().includes(searchValue.toLowerCase()))
        return false;
    if (animationEnabled && animationTime !== null) return q.properties.time <= animationTime;
    return true;
  });

  const mapContainerStyle = {
    height: mapFullscreen
      ? "100vh"
      : isMobile
      ? "calc(100vh - 56px)"
      : "calc(100vh - 56px)",
    width: "100%",
    paddingTop: 56,
    transition: "height 0.3s ease",
  };

  const fullscreenButtonStyle = {
    position: "fixed",
    bottom: 80,
    right: 15,
    zIndex: 3000,
    backgroundColor: "#0077cc",
    color: "white",
    border: "none",
    borderRadius: 6,
    padding: "8px 14px",
    fontSize: 14,
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
    userSelect: "none",
  };

  return (
    <>
      {isMobile && (
        <button
          onClick={toggleFullscreen}
          style={fullscreenButtonStyle}
          aria-label="Toggle map fullscreen"
        >
          {mapFullscreen ? "Exit Fullscreen" : "Fullscreen Map"}
        </button>
      )}

      {showUpdates && (
        <div
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%,-50%)",
            minWidth: 320,
            maxWidth: 350,
            width: "90vw",
            padding: "30px 28px 24px 28px",
            background: "rgba(135, 208, 252, 0.35)",
            borderRadius: 20,
            boxShadow: "0 8px 32px 0 rgba(40, 115, 189, 0.27)",
            border: "1.2px solid rgba(135,208,252,0.2)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            color: "#005b85",
            zIndex: 3000,
            textAlign: "left",
          }}
        >
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 1,
              marginBottom: 12,
              color: "#0077c2",
              textShadow: "0 1px 6px rgba(250,250,255,0.07)",
            }}
          >
            Future Updates
          </div>
          <ul style={{ fontSize: 16, lineHeight: "29px", marginLeft: -4 }}>
            <li>Webapp Tools Tourguide</li>
            <li>Side Panel with Earthquake List</li>
            <li>Customizable Map Controls</li>
            <li>More Responsive and Accessible UI</li>
            <li>Map Snapshot and Sharing</li>
            <li>Enhanced Animation Controls</li>
            <li>User Location and Nearby Earthquakes</li>
            <li>Information and Help Section</li>
            <li>Keyboard Navigation Support</li>
            <li>Alert Notification</li>
            <li>Heatmap and Clustering</li>
          </ul>
          <button
            onClick={() => setShowUpdates(false)}
            style={{
              marginTop: 22,
              padding: "6px 18px",
              background: "rgba(140,200,245,0.40)",
              color: "#0077c2",
              fontWeight: "bold",
              fontSize: 15,
              border: "none",
              borderRadius: 8,
              boxShadow: "0 2px 6px rgba(80,120,200,0.13)",
              cursor: "pointer",
              float: "right",
            }}
          >
            Close
          </button>
        </div>
      )}

      <NavBar
        isMobile={isMobile}
        isOpen={navOpen}
        toggleOpen={toggleNavOpen}
        searchValue={searchValue}
        onSearchChange={(e) => setSearchValue(e.target.value)}
        onTimeFilterChange={setTimeFilter}
        onAnimationToggle={() => {
          if (animationEnabled && animationPlaying) setAnimationPlaying(false);
          else {
            setAnimationEnabled(true);
            setAnimationPlaying(true);
            setAnimationTime(earthquakes.length > 0 ? earthquakes[0].properties.time : null);
          }
        }}
        animationEnabled={animationEnabled && animationPlaying}
        onMapStyleChange={setMapStyle}
        onLegendToggle={() => setLegendVisible(!legendVisible)}
        onDataSourceChange={setDataSource}
        onLocateMe={locateUser}
        onShowUpdates={handleShowUpdates}
        onSelectPlace={handleSelectPlace}
      />

      {!isMobile && (
        <input
          type="search"
          placeholder="Search location..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          style={{
            position: "fixed",
            top: 60,
            left: "50%",
            transform: "translateX(-50%)",
            padding: "6px 12px",
            fontSize: 16,
            borderRadius: 6,
            border: "1px solid #ccc",
            zIndex: 1050,
            width: 300,
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
          }}
          aria-label="Search location"
        />
      )}

      {loading && (
        <p
          style={{
            position: "fixed",
            top: 100,
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "#f0f8ff",
            padding: 10,
            borderRadius: 6,
            boxShadow: "0 0 10px rgba(0,0,0,0.1)",
            zIndex: 2000,
            color: "#0077c2",
          }}
        >
          Loading earthquake data...
        </p>
      )}

      {error && (
        <p
          style={{
            position: "fixed",
            top: 100,
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "#ffe6e6",
            padding: 10,
            borderRadius: 6,
            boxShadow: "0 0 10px rgba(0,0,0,0.1)",
            zIndex: 2000,
            color: "#cc0000",
          }}
        >
          {error}
        </p>
      )}

      <MapContainer
        center={[20, 0]}
        zoom={2}
        style={mapContainerStyle}
        zoomControl={false}
        scrollWheelZoom={true}
        touchZoom={true}
        dragging={true}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors &copy; CARTO"
          url={MAP_STYLE_URLS[mapStyle] || MAP_STYLE_URLS.light}
          noWrap={true}
        />
        <ZoomControl position="topleft" />
        <MapInteractions />

        {userLocation && (
          <CircleMarker
            center={userLocation}
            radius={10}
            pathOptions={{ color: "#3399ff", fillColor: "#3399ff", fillOpacity: 0.7 }}
          >
            <Tooltip direction="right" offset={[10, 0]} opacity={1} permanent={false}>
              <div>Your Location</div>
            </Tooltip>
          </CircleMarker>
        )}

        {filteredEarthquakes.map((quake) => {
          const { coordinates } = quake.geometry;
          const [lng, lat] = coordinates;
          const magnitude = quake.properties.mag || 0;
          const place = quake.properties.place;
          const time = new Date(quake.properties.time);
          const radius = Math.max(magnitude * 4, 4);
          const color = getColorByMagnitude(magnitude);
          const isRecent = Date.now() - time.getTime() < 3600000 || magnitude >= 6;
          const nearby =
            userLocation && isNearby(lat, lng, userLocation[0], userLocation[1], 100);
          const fillColor = nearby ? "#1E90FF" : color;
          return (
            <CircleMarker
              key={quake.id}
              center={[lat, lng]}
              radius={radius}
              pathOptions={{ color: fillColor, fillColor: fillColor, fillOpacity: 0.8 }}
              className={isRecent ? "pulsing" : ""}
            >
              <Tooltip direction="right" offset={[10, 0]} opacity={1} permanent={false}>
                <div>
                  <strong>{place}</strong>
                  <br />
                  Magnitude: {magnitude}
                  <br />
                  Time: {time.toLocaleString()}
                  {nearby && <div><em>Nearby</em></div>}
                </div>
              </Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {legendVisible && (
        <div
          style={{
            position: "fixed",
            bottom: 20,
            left: 20,
            zIndex: 1000,
            userSelect: "none",
          }}
        >
          <Legend />
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(255,69,0,0.7); }
          70% { box-shadow: 0 0 0 10px rgba(255,69,0,0); }
          100% { box-shadow: 0 0 0 0 rgba(255,69,0,0); }
        }
        .pulsing {
          animation: pulse 2s infinite;
        }
        .leaflet-control-zoom {
          top: 56px !important;
        }
      `}</style>
    </>
  );
};

export default MapView;
