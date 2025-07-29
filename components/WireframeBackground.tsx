import React from 'react';

const WireframeBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <svg className="absolute left-0 top-0 h-full w-full stroke-gray-200/80 [mask-image:radial-gradient(100%_100%_at_top_right,white,transparent)]">
        <defs>
          <pattern
            id="wireframe"
            width="100"
            height="100"
            x="50%"
            y="-1"
            patternUnits="userSpaceOnUse"
          >
            <path d="M.5 200V.5H200" fill="none" />
          </pattern>
        </defs>
        {/* Main grid */}
        <rect width="100%" height="100%" strokeWidth="0" fill="url(#wireframe)" />
        
        {/* Animated shapes */}
        <g className="animate-float-1">
          <rect width="80" height="50" x="10%" y="15%" rx="8" strokeWidth="1" fill="white" />
          <line x1="11%" y1="20%" x2="18%" y2="20%" strokeWidth="1" />
          <circle cx="12%" cy="17.5%" r="3" strokeWidth="1" fill="none" />
        </g>
        <g className="animate-float-2">
          <rect width="120" height="70" x="70%" y="60%" rx="8" strokeWidth="1" fill="white" />
          <line x1="71%" y1="64%" x2="80%" y2="64%" strokeWidth="1" />
          <rect width="100" height="8" x="72%" y="68%" rx="2" strokeWidth="0.5" fill="currentColor" />
           <rect width="80" height="8" x="72%" y="72%" rx="2" strokeWidth="0.5" fill="currentColor" />
        </g>
         <g className="animate-float-3">
            <circle cx="85%" cy="10%" r="40" strokeWidth="1" fill="none" />
            <circle cx="86%" cy="11%" r="30" strokeWidth="0.5" fill="none" />
        </g>
        <g className="animate-float-4">
             <rect width="150" height="90" x="30%" y="40%" rx="12" strokeWidth="1" fill="white" />
             <rect width="30" height="30" x="32%" y="43%" rx="4" strokeWidth="0.5" fill="currentColor" />
             <line x1="38%" y1="45%" x2="48%" y2="45%" strokeWidth="1" />
             <line x1="38%" y1="48%" x2="45%" y2="48%" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
};

export default WireframeBackground;
