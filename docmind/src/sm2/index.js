export function sm2(ease, interval, reps, quality) {
  if (quality < 3) {
    return { ease, interval: 1, reps: 0 };
  }

  const newEase = Math.max(1.3, ease + 0.1 - (5 - quality) * 0.08);
  const newInterval =
    reps === 0 ? 1 :
    reps === 1 ? 6 :
    Math.round(interval * ease);

  return { ease: newEase, interval: newInterval, reps: reps + 1 };
}

export function nextDueAt(intervalDays) {
  const now = Math.floor(Date.now() / 1000);
  return now + intervalDays * 86400;
}
