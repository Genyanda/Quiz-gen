import { FloatingEmoji } from '../types/quiz';

interface EmojiStageProps {
  items: FloatingEmoji[];
}

export function EmojiStage({ items }: EmojiStageProps) {
  if (items.length === 0) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-[90]"
      aria-hidden="true"
    >
      {items.map((item) => (
        <span
          key={item.id}
          className="floating-emoji"
          style={
            {
              left: `${item.leftPercent}%`,
              '--drift-x': `${item.driftX}px`,
              '--drift-end': `${item.driftEnd}px`,
              '--rot': `${item.rot}deg`,
            } as React.CSSProperties
          }
        >
          {item.emoji}
        </span>
      ))}
    </div>
  );
}
