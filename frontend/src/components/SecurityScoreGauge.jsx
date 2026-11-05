import React from 'react';

export default function SecurityScoreGauge({ score = 100, grade = 'A+', size = 160 }) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getColor = (s) => {
    if (s >= 85) return '#00f0ff'; // Cyan
    if (s >= 70) return '#00e5b3'; // Teal / Green
    if (s >= 50) return '#ffb300'; // Amber
    return '#ff3366'; // Danger Red
  };

  const ringColor = getColor(score);

  return (
    <div className="flex flex-col items-center justify-center relative select-none">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#1e293b"
          strokeWidth="12"
          fill="transparent"
        />
        {/* Colored progress bar */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth="12"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-1000 ease-out"
          style={{ filter: `drop-shadow(0 0 8px ${ringColor}66)` }}
        />
      </svg>
      {/* Inner centered metrics */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-extrabold text-white tracking-tight">
          {score}
          <span className="text-xs text-slate-400 font-normal">%</span>
        </span>
        <span 
          className="text-xs font-bold px-2 py-0.5 rounded-full mt-1 border"
          style={{ color: ringColor, borderColor: `${ringColor}44`, backgroundColor: `${ringColor}15` }}
        >
          Grade {grade}
        </span>
      </div>
    </div>
  );
}

