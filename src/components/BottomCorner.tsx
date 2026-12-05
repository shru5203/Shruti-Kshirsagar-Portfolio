interface BottomCornerProps {
  isSoundOn: boolean;
  onToggleSound: () => void;
}

export function BottomCorner({
  isSoundOn,
  onToggleSound,
}: BottomCornerProps) {
  return (
    <div className="corner">
      <span>Scroll to wander</span>
      <i />
      <button
        type="button"
        className="sound"
        id="sound"
        aria-pressed={isSoundOn}
        aria-label="Ambient sound"
        onClick={onToggleSound}
      >
        <svg viewBox="0 0 24 24">
          <path d="M4 9.5v5h3.5L12 18V6L7.5 9.5Z" />
          <path
            className="w"
            d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"
          />
          <path className="x" d="m16 10 4 4m0-4-4 4" />
        </svg>
      </button>
    </div>
  );
}
