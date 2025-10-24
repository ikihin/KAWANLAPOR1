import React from 'react';

export default function Background() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-b from-[#0b1020] to-[#0e1630]">
      <div className="absolute inset-0 opacity-30" style={{
        backgroundImage: 'radial-gradient(ellipse at top, rgba(34,211,238,0.2), transparent 60%)',
      }} />
    </div>
  );
}
