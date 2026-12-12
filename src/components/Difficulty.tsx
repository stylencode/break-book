/** Figma names difficulty in words: 1–2 Beginner, 3 Intermediate, 4–5 Advanced. */
export const levelName = (level: number) => (level <= 2 ? "Beginner" : level === 3 ? "Intermediate" : "Advanced");
export const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;

export function Difficulty({ level }: { level: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`Difficulty ${level} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`h-1.5 w-3 rounded-full ${i <= level ? "bg-accent" : "bg-line"}`} />
      ))}
    </span>
  );
}
