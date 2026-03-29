import React from "react";

/**
 * MarqueeBanner
 *
 * A horizontal scrolling banner designed to mimic "breaking news" tickers.
 * Accepts an array of strings (`messages`) or a single `text` prop. If both are
 * provided, `messages` takes precedence. The animation loops indefinitely and
 * is styled to grab attention with a site‑coordinated indigo/purple gradient
 * background. Text sizes adjust for small screens and each message is
 * rendered with utility classes ensuring readability on all viewports.
 *
 * Usage:
 *   <MarqueeBanner messages={["Spot one", "Spot two"]} />
 *   <MarqueeBanner text="Only one message" />
 */

const MarqueeBanner = ({
  messages = [],
  text = "Breaking news! Stay tuned...",
}) => {
  // if messages array provided, join them with a spacer so the marquee has
  // distinct entries (the CSS applies gap between spans anyway).
  const items = messages.length > 0 ? messages : [text];

  return (
    <section className="px-4 py-2">
      <div className="marquee-container">
        <div className="marquee-track">
          {items.map((msg, idx) => (
            <span key={idx} className="text-white text-sm md:text-base">
              {msg}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MarqueeBanner;
