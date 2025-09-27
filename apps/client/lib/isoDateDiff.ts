export function isoDateDiff(from: string, to: string) {
  return new Date(to).getTime() - new Date(from).getTime();
}
