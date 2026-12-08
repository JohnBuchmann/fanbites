/**
 * Parses reward text into title and subtitle
 * Text in parentheses becomes the subtitle, other text becomes the title
 * @param reward - The reward text to parse
 * @returns An object with title and subtitle
 */
export function parseRewardText(reward: string = "") {
  const subtitle = [...reward.matchAll(/\(([^()]*)\)/g)]
    .map((match) => match[1].trim())
    .filter(Boolean)
    .join(" · ");
  const title = reward
    .replace(/\([^()]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return { title, subtitle };
}
