import React from 'react';

export const MedalIcon: React.FC<{ tier: 'none' | 'bronze' | 'silver' | 'gold'; size?: number }> = ({ tier, size = 96 }) => {
  const metal =
    tier === 'gold'
      ? ['#fff1b0', '#e2b43c', '#8a6114']
      : tier === 'silver'
        ? ['#ffffff', '#c6ccd2', '#6b737a']
        : tier === 'bronze'
          ? ['#ffd2a0', '#c27a3a', '#6b3a14']
          : ['#9a9a9a', '#6a6a6a', '#3a3a3a'];
  const id = `medal-${tier}`;
  return (
    <svg width={size} height={size * 1.45} viewBox="0 0 100 145">
      <defs>
        <radialGradient id={id} cx="38%" cy="35%" r="70%">
          <stop offset="0%" stopColor={metal[0]} />
          <stop offset="55%" stopColor={metal[1]} />
          <stop offset="100%" stopColor={metal[2]} />
        </radialGradient>
      </defs>
      <path d="M30 0h40l-6 52H36z" fill="#2a3a6a" />
      <path d="M40 0h6l-2 52h-5zM54 0h6l-3 52h-5z" fill="#a8261c" />
      <path d="M36 50h28v10H36z" fill={metal[2]} />
      <circle cx="50" cy="98" r="40" fill={`url(#${id})`} stroke={metal[2]} strokeWidth="3" />
      <circle cx="50" cy="98" r="31" fill="none" stroke={metal[2]} strokeWidth="1.5" strokeDasharray="3 3" />
      <path
        d="M50 74l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z"
        fill={metal[1]}
        stroke={metal[2]}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
};
