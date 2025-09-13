import React, { useEffect, useState, useRef } from "react";

const tourSteps = [
  {
    selector: '[aria-label="Application title"]',
    content: "Welcome to Earthquake Visualizer! This is the app title.",
  },
  {
    selector: 'input[aria-label="Search location"]',
    content: "Use this to search earthquakes by location.",
  },
  {
    selector: 'select[aria-label="Time range filter"]',
    content: "Filter earthquakes by time range.",
  },
  {
    selector: 'button[aria-label^="Animation"]',
    content: "Toggle the earthquake animation.",
  },
  {
    selector: 'button[aria-label="Locate me"]',
    content: "Click here to detect and highlight your current location.",
  },
  {
    selector: 'button[aria-label="Toggle legend visibility"]',
    content: "Toggle the earthquake magnitude legend visibility.",
  },
  {
    selector: ".leaflet-container",
    content: "This is the interactive map with earthquake locations.",
  },
];

const OnboardingTour = ({ onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [highlightRect, setHighlightRect] = useState(null);
  const tooltipRef = useRef(null);

  // Focus tooltip on step change for accessibility
  useEffect(() => {
    if (tooltipRef.current) tooltipRef.current.focus();
  }, [currentStep]);

  // Calculate the highlight rectangle for the current step element
  useEffect(() => {
    const step = tourSteps[currentStep];
    if (!step) return;

    const el = document.querySelector(step.selector);
    if (el) {
      const rect = el.getBoundingClientRect();
      setHighlightRect({
        top: rect.top - 6,
        left: rect.left - 6,
        width: rect.width + 12,
        height: rect.height + 12,
      });
    } else {
      setHighlightRect(null);
    }
  }, [currentStep]);

  const next = () => {
    if (currentStep + 1 < tourSteps.length) setCurrentStep(currentStep + 1);
    else onClose();
  };

  const back = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const skip = () => {
    onClose();
  };

  if (!tourSteps[currentStep]) return null;

  return (
    <>
      {/* Overlay */}
      <div
        style={{
          position: "fixed",
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: "rgba(0,0,0,0.6)",
          zIndex: 10000,
        }}
        onClick={skip}
        aria-hidden="true"
      />
      {/* Highlight */}
      {highlightRect && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            border: "3px solid #004080",
            borderRadius: 6,
            pointerEvents: "none",
            top: highlightRect.top,
            left: highlightRect.left,
            width: highlightRect.width,
            height: highlightRect.height,
            zIndex: 10001,
            transition: "top 0.3s ease, left 0.3s ease, width 0.3s ease, height 0.3s ease",
          }}
        />
      )}
      {/* Tooltip */}
      <div
        ref={tooltipRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        style={{
          position: "fixed",
          top: highlightRect ? (highlightRect.top + highlightRect.height + 10) : 100,
          left: highlightRect ? highlightRect.left : "50%",
          maxWidth: 350,
          backgroundColor: "white",
          color: "#004080",
          padding: 20,
          borderRadius: 8,
          boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          zIndex: 10002,
          transform: highlightRect ? "translateX(0)" : "translateX(-50%)",
          fontSize: 16,
          outline: "none",
          userSelect: "none",
        }}
      >
        <div>{tourSteps[currentStep].content}</div>
        <div
          style={{
            marginTop: 16,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <button onClick={back} disabled={currentStep === 0} aria-label="Previous step">
            Back
          </button>
          <button onClick={skip} aria-label="Skip tour">
            Skip
          </button>
          <button onClick={next} aria-label="Next step">
            {currentStep === tourSteps.length - 1 ? "Finish" : "Next"}
          </button>
        </div>
      </div>
    </>
  );
};

export default OnboardingTour;
