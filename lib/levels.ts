export const LEVELS = [
  { name: "Beginner", min: 0, next: 80 },
  { name: "Explorer", min: 80, next: 180 },
  { name: "Fear Breaker", min: 180, next: 300 },
  { name: "Main Character", min: 300, next: 500 },
  { name: "Legend", min: 500, next: null }
];

export function getLevel(points: number) {
  return [...LEVELS].reverse().find((level) => points >= level.min) ?? LEVELS[0];
}

export function getLevelProgress(points: number) {
  const level = getLevel(points);

  if (!level.next) {
    return { label: `${points} pts`, percent: 100 };
  }

  const total = level.next - level.min;
  const current = points - level.min;

  return {
    label: `${points} / ${level.next} pts to next level`,
    percent: Math.max(0, Math.min(100, Math.round((current / total) * 100)))
  };
}
