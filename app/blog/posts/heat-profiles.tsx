"use client";

import { useState } from "react";
import { FigureFrame } from "./scientific-figure";
import styles from "./studio-figures.module.css";

// The two illustrative curves in the article are mirror images around 40 °C.
// Each later profile has 35% of its original amplitude about the same mean.
const profiles = [
  { title: "A · Centre warms", color: "#b5481e", meanY: 54, amplitude: -32 },
  { title: "B · Centre cools", color: "#2366a0", meanY: 118, amplitude: 32 },
].map(({ title, color, meanY, amplitude }) => ({
  title, color, meanY,
  points: Array.from({ length: 121 }, (_, i) => {
    const x = 40 + 2 * i;
    const y = meanY + amplitude * Math.cos(Math.PI * i / 60);
    return `${x},${y.toFixed(2)}`;
  }).join(" "),
}));

export default function HeatProfiles() {
  const [later, setLater] = useState(true);
  return (
    <FigureFrame
      title="Two possible futures for the same reading"
      subtitle="The dashed lines show the five starting temperatures along each bar. Switch views to follow the solid lines."
      caption="Illustrative heat flow along two insulated bars. As heat spreads, the centre of bar A warms and the centre of bar B cools."
    >
      <div className={styles.profiles}>
        {profiles.map(({ title, color, meanY, points }) => (
          <div key={title}>
            <strong style={{ color }}>{title}</strong>
            <svg viewBox="0 0 310 183" role="img" aria-label={later ? title : "The centre starts at 40 °C"}>
              {[60, 40, 20].map((temperature) => {
                const y = 86 + (40 - temperature) * 3.2;
                return (
                  <g key={temperature}>
                    <text x="32" y={y + 4} textAnchor="end">{temperature}°</text>
                    <path d={`M40 ${y} H280`} stroke="#c3d3e2" />
                  </g>
                );
              })}
              <path d="M160 16V156" stroke="#92a8bf" strokeDasharray="3 3" />
              <polyline points={points} fill="none" stroke={color} strokeDasharray="4 4" strokeWidth="1.75" />
              <polyline
                className={styles.profile} points={points} fill="none" stroke={color} strokeWidth="2.5"
                vectorEffect="non-scaling-stroke"
                style={{ transformOrigin: `160px ${meanY}px`, transform: `scaleY(${later ? 0.35 : 1})` }}
              />
              <circle cx="160" cy="86" r="3.5" fill="white" stroke={color} strokeWidth="1.6" />
              <g textAnchor="middle">
                <text x="40" y="175">End</text>
                <text x="160" y="175">Centre</text>
                <text x="280" y="175">End</text>
              </g>
            </svg>
          </div>
        ))}
      </div>
      <div className={styles.controls} role="group" aria-label="Time shown by the solid lines">
        <button type="button" aria-pressed={!later} onClick={() => setLater(false)}>At first</button>
        <button type="button" aria-pressed={later} onClick={() => setLater(true)}>Later</button>
      </div>
    </FigureFrame>
  );
}
