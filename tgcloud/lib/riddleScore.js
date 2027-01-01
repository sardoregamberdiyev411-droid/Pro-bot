export function shouldAwardRiddlePoint(previousScore, day) {
  return !previousScore || previousScore.lastSolvedDay !== day;
}
