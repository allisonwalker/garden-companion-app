import { cn } from "@/lib/utils";

interface BotanicalProps {
  className?: string;
  opacity?: number;
}

// Full vine with tomato cluster — dashboard hero, large empty states
export function TomatoVine({ className, opacity = 1 }: BotanicalProps) {
  return (
    <svg
      viewBox="0 0 220 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ opacity }}
      aria-hidden="true"
    >
      {/* Main stem */}
      <path
        d="M20 150 C30 120 40 100 55 80 C65 65 75 55 90 45 C105 35 120 30 140 28 C158 26 175 30 195 38"
        stroke="oklch(0.52 0.12 148)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Branch left */}
      <path
        d="M55 80 C45 68 38 58 35 44"
        stroke="oklch(0.52 0.12 148)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Branch right */}
      <path
        d="M90 45 C100 35 108 25 115 14"
        stroke="oklch(0.52 0.12 148)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Tendril 1 */}
      <path
        d="M72 62 C78 55 82 48 78 42 C74 36 68 38 70 44"
        stroke="oklch(0.52 0.12 148)"
        strokeWidth="0.9"
        strokeLinecap="round"
        fill="none"
      />
      {/* Tendril 2 */}
      <path
        d="M140 28 C148 20 152 12 148 6 C144 0 138 2 140 8"
        stroke="oklch(0.52 0.12 148)"
        strokeWidth="0.9"
        strokeLinecap="round"
        fill="none"
      />

      {/* Leaf 1 — large */}
      <path
        d="M85 50 C80 42 72 38 68 32 C74 30 82 32 88 38 C90 34 90 28 92 24 C96 30 96 38 92 44 C96 42 102 40 106 42 C102 48 94 50 88 48 Z"
        fill="oklch(0.93 0.05 148)"
        stroke="oklch(0.52 0.12 148)"
        strokeWidth="0.8"
      />
      {/* Leaf 2 */}
      <path
        d="M130 34 C126 28 120 24 118 18 C122 16 128 18 132 24 C133 20 134 14 136 12 C138 18 138 26 134 30 C138 28 142 28 144 30 C140 36 134 36 130 34 Z"
        fill="oklch(0.93 0.05 148)"
        stroke="oklch(0.52 0.12 148)"
        strokeWidth="0.8"
      />
      {/* Leaf 3 — small */}
      <path
        d="M38 50 C36 44 30 40 28 36 C32 34 36 36 38 42 C40 38 40 32 42 30 C44 36 44 42 40 46 C42 44 46 44 48 46 C44 50 40 50 38 50 Z"
        fill="oklch(0.93 0.05 148)"
        stroke="oklch(0.52 0.12 148)"
        strokeWidth="0.8"
      />

      {/* Tomato 1 — large, main */}
      <circle cx="110" cy="72" r="14" fill="oklch(0.93 0.05 68)" stroke="oklch(0.60 0.13 68)" strokeWidth="1.2" />
      <path d="M104 58 C107 54 110 52 113 54 C110 54 107 55 104 58Z" fill="oklch(0.52 0.12 148)" stroke="oklch(0.52 0.12 148)" strokeWidth="0.5" />
      <path d="M108 56 L108 60" stroke="oklch(0.52 0.12 148)" strokeWidth="0.8" strokeLinecap="round" />
      {/* Tomato 1 highlight */}
      <ellipse cx="105" cy="66" rx="3" ry="2" fill="oklch(1 0 0 / 0.35)" />
      {/* Tomato 1 rib lines */}
      <path d="M110 58 C112 62 112 68 110 74" stroke="oklch(0.60 0.13 68)" strokeWidth="0.6" strokeLinecap="round" />
      <path d="M106 59 C104 63 104 69 106 74" stroke="oklch(0.60 0.13 68)" strokeWidth="0.6" strokeLinecap="round" />

      {/* Tomato 2 — medium */}
      <circle cx="162" cy="55" r="11" fill="oklch(0.93 0.05 68)" stroke="oklch(0.60 0.13 68)" strokeWidth="1.2" />
      <path d="M157 44 C160 40 163 39 166 41 C163 41 160 42 157 44Z" fill="oklch(0.52 0.12 148)" stroke="oklch(0.52 0.12 148)" strokeWidth="0.5" />
      <path d="M161 43 L161 46" stroke="oklch(0.52 0.12 148)" strokeWidth="0.8" strokeLinecap="round" />
      <ellipse cx="157" cy="50" rx="2.5" ry="1.5" fill="oklch(1 0 0 / 0.35)" />
      <path d="M162 44 C164 48 164 53 162 60" stroke="oklch(0.60 0.13 68)" strokeWidth="0.6" strokeLinecap="round" />

      {/* Tomato 3 — small, green (unripe) */}
      <circle cx="48" cy="78" r="8" fill="oklch(0.93 0.05 148)" stroke="oklch(0.52 0.12 148)" strokeWidth="1.1" />
      <path d="M44 70 C46 67 49 66 51 68 C49 68 46 69 44 70Z" fill="oklch(0.52 0.12 148)" stroke="oklch(0.52 0.12 148)" strokeWidth="0.5" />
      <path d="M47 69 L47 72" stroke="oklch(0.52 0.12 148)" strokeWidth="0.7" strokeLinecap="round" />
      <ellipse cx="45" cy="74" rx="1.8" ry="1.2" fill="oklch(1 0 0 / 0.2)" />

      {/* Flower buds */}
      <circle cx="185" cy="42" r="3" fill="oklch(0.97 0.02 80)" stroke="oklch(0.60 0.13 68)" strokeWidth="0.8" />
      <path d="M183 39 L185 37 L187 39" stroke="oklch(0.52 0.12 148)" strokeWidth="0.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Single tomato with leaves — compact empty states
export function TomatoSprig({ className, opacity = 1 }: BotanicalProps) {
  return (
    <svg
      viewBox="0 0 80 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ opacity }}
      aria-hidden="true"
    >
      {/* Stem */}
      <path
        d="M40 90 C40 75 38 60 36 48"
        stroke="oklch(0.52 0.12 148)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Branch left */}
      <path d="M38 60 C30 52 24 44 22 34" stroke="oklch(0.52 0.12 148)" strokeWidth="1.1" strokeLinecap="round" />
      {/* Branch right */}
      <path d="M37 52 C46 44 52 36 54 26" stroke="oklch(0.52 0.12 148)" strokeWidth="1.1" strokeLinecap="round" />

      {/* Tendril */}
      <path d="M36 48 C32 40 34 32 30 28 C26 24 22 26 24 30" stroke="oklch(0.52 0.12 148)" strokeWidth="0.8" strokeLinecap="round" />

      {/* Leaf left */}
      <path
        d="M28 48 C22 42 16 38 14 32 C20 30 26 32 30 40 C30 36 30 28 32 24 C36 30 36 40 32 46 C36 44 40 44 42 46 C38 52 30 52 28 48 Z"
        fill="oklch(0.93 0.05 148)"
        stroke="oklch(0.52 0.12 148)"
        strokeWidth="0.8"
      />
      {/* Leaf right */}
      <path
        d="M50 38 C48 30 42 26 42 18 C46 18 50 22 52 28 C54 24 56 16 60 14 C60 22 58 30 54 36 C58 34 62 36 62 38 C58 44 52 44 50 38 Z"
        fill="oklch(0.93 0.05 148)"
        stroke="oklch(0.52 0.12 148)"
        strokeWidth="0.8"
      />

      {/* Main tomato */}
      <circle cx="40" cy="22" r="16" fill="oklch(0.93 0.05 68)" stroke="oklch(0.60 0.13 68)" strokeWidth="1.3" />
      {/* Calyx */}
      <path d="M33 6 C36 2 40 0 44 2 C40 2 36 3 33 6Z" fill="oklch(0.52 0.12 148)" stroke="oklch(0.52 0.12 148)" strokeWidth="0.5" />
      <path d="M38 5 L38 8" stroke="oklch(0.52 0.12 148)" strokeWidth="1" strokeLinecap="round" />
      {/* Highlight */}
      <ellipse cx="34" cy="16" rx="4" ry="2.5" fill="oklch(1 0 0 / 0.4)" />
      {/* Rib lines */}
      <path d="M40 6 C43 10 43 18 40 28" stroke="oklch(0.60 0.13 68)" strokeWidth="0.7" strokeLinecap="round" />
      <path d="M35 7 C32 11 32 19 35 28" stroke="oklch(0.60 0.13 68)" strokeWidth="0.7" strokeLinecap="round" />

      {/* Small tomato on branch */}
      <circle cx="22" cy="32" r="7" fill="oklch(0.93 0.05 68)" stroke="oklch(0.60 0.13 68)" strokeWidth="1" />
      <path d="M19 25 C21 22 24 21 26 23 C24 23 21 24 19 25Z" fill="oklch(0.52 0.12 148)" stroke="oklch(0.52 0.12 148)" strokeWidth="0.4" />
      <ellipse cx="19" cy="29" rx="2" ry="1.2" fill="oklch(1 0 0 / 0.35)" />
    </svg>
  );
}

// Just the fruit — tiny accent mark inline
export function TomatoMark({ className, opacity = 1 }: BotanicalProps) {
  return (
    <svg
      viewBox="0 0 32 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("inline-block", className)}
      style={{ opacity }}
      aria-hidden="true"
    >
      <path d="M10 2 C13 -1 19 -1 22 2 C19 2 13 2 10 2Z" fill="oklch(0.52 0.12 148)" />
      <path d="M16 1 L16 5" stroke="oklch(0.52 0.12 148)" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="16" cy="20" r="14" fill="oklch(0.93 0.05 68)" stroke="oklch(0.60 0.13 68)" strokeWidth="1.2" />
      <ellipse cx="11" cy="14" rx="3.5" ry="2" fill="oklch(1 0 0 / 0.4)" />
      <path d="M16 6 C19 10 19 18 16 28" stroke="oklch(0.60 0.13 68)" strokeWidth="0.8" strokeLinecap="round" />
      <path d="M11 7 C8 11 8 19 11 28" stroke="oklch(0.60 0.13 68)" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}
