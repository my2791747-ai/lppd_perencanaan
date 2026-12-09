export function SerangCrestSvg({ className = 'w-16 h-20' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Lambang Pemerintah Daerah"
    >
      {/* Shield outline */}
      <path
        d="M12 16 H88 V62 C88 86 68 103 50 112 C32 103 12 86 12 62 V16 Z"
        fill="#FFFFFF"
        stroke="#000000"
        strokeWidth="3.2"
      />
      <path
        d="M17 21 H83 V61 C83 82 65 97 50 105 C35 97 17 82 17 61 V21 Z"
        fill="none"
        stroke="#000000"
        strokeWidth="1.2"
      />
      {/* Top 5-point star */}
      <polygon
        points="50,24 53,32 61,32 54.5,37 57,45 50,40 43,45 45.5,37 39,32 47,32"
        fill="#000000"
      />
      {/* Stylized fort/gate & dome */}
      <path d="M35 66 V51 H65 V66" stroke="#000000" strokeWidth="2.2" fill="none" />
      <path d="M32 51 L50 43 L68 51" stroke="#000000" strokeWidth="2" fill="none" />
      <rect x="44" y="54" width="12" height="12" stroke="#000000" strokeWidth="1.8" fill="none" />
      {/* Rice & cotton wreaths */}
      <path d="M23 40 C21 56 26 76 42 90" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 2" />
      <path d="M77 40 C79 56 74 76 58 90" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 2" />
      {/* Coastal wave lines */}
      <path d="M26 74 Q38 69 50 74 T74 74" stroke="#000000" strokeWidth="1.6" fill="none" />
      <path d="M30 81 Q40 76 50 81 T70 81" stroke="#000000" strokeWidth="1.6" fill="none" />
      {/* Banner scroll */}
      <path d="M24 94 H76 L72 101 H28 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="1.6" />
      <text
        x="50"
        y="99.5"
        textAnchor="middle"
        fontSize="5.2"
        fontWeight="700"
        fill="#000000"
        fontFamily="serif"
      >
        SERANG
      </text>
    </svg>
  );
}
