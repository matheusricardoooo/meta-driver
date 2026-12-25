export function MetaDriverLogo({
  variant = 'dark',
  showWordmark = true,
  size = 'md',
  className = '',
}) {
  const sizes = {
    sm: { icon: 32, text: 'text-lg' },
    md: { icon: 40, text: 'text-xl' },
    lg: { icon: 52, text: 'text-3xl' },
  };

  const current = sizes[size] || sizes.md;
  const isOnDark = variant === 'dark';
  const carFill = isOnDark ? '#FFFFFF' : '#17191D';
  const windshieldFill = isOnDark ? '#17191D' : '#FFFFFF';
  const roadStroke = isOnDark ? '#FFFFFF' : '#17191D';
  const metaTextColor = isOnDark ? 'text-white' : 'text-graphite';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={current.icon}
        height={current.icon}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="64"
          height="64"
          rx="16"
          fill={isOnDark ? '#22252B' : '#F1F2F4'}
        />
        {/* Arco geométrico de movimento e trajetória ascendente */}
        <path
          d="M14 40C9 27 18 14 33 13C40 12.5 46 15 51 11.5"
          stroke="#F5B928"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M44 10.5L53 10.5L50.5 19"
          stroke="#F5B928"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Veículo geométrico minimalista visto de frente */}
        <path
          d="M21 31L24.5 24.5C25.4 23 27 22 28.8 22H35.2C37 22 38.6 23 39.5 24.5L43 31H44.5C46.4 31 48 32.6 48 34.5V41C48 42.1 47.1 43 46 43H43.5V40.5H20.5V43H18C16.9 43 16 42.1 16 41V34.5C16 32.6 17.6 31 19.5 31H21Z"
          fill={carFill}
        />
        <path d="M25.5 29.5L27.5 25.5H36.5L38.5 29.5H25.5Z" fill={windshieldFill} />
        <rect x="19" y="34" width="7" height="3" rx="1.5" fill="#F5B928" />
        <rect x="38" y="34" width="7" height="3" rx="1.5" fill="#F5B928" />
        {/* Estrada em perspectiva */}
        <path
          d="M12 52C20 46 44 46 52 52"
          stroke={roadStroke}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path d="M30.5 48.5H33.5L35 54H29L30.5 48.5Z" fill="#F5B928" />
      </svg>

      {showWordmark && (
        <span className={`font-extrabold tracking-tight leading-none ${current.text}`}>
          <span className={metaTextColor}>Meta</span>
          <span className="text-brand">Driver</span>
        </span>
      )}
    </div>
  );
}
