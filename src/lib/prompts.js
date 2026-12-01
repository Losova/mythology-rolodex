export const PROMPT_MODES = [
  { id: "omen", label: "Omen" },
  { id: "story", label: "Story Hook" },
  { id: "visual", label: "Visual Brief" },
];

export function getPromptSegments(cards, modeId = "omen") {
  const pantheon = cards.pantheon.name;
  const figure = cards.figure.name;
  const origin = cards.figure.trueOrigin;
  const role = cards.figure.role;
  const period = cards.period.name;
  const style = cards.style.name;

  if (modeId === "story") {
    const figureLead = role ? `${figure} (${role.toLowerCase()})` : figure;
    return [
      { text: "Write a scene where " },
      { text: figureLead, strong: true },
      { text: ", rooted in " },
      { text: origin, strong: true },
      { text: ", steps into the " },
      { text: pantheon, strong: true },
      { text: " cosmos during " },
      { text: period, strong: true },
      { text: " — framed with the mood of " },
      { text: style, strong: true },
      { text: "." },
    ];
  }

  if (modeId === "visual") {
    return [
      { text: "Illustrate " },
      { text: figure, strong: true },
      { text: " (origin: " },
      { text: origin, strong: true },
      { text: ") crossing the " },
      { text: pantheon, strong: true },
      { text: " tradition in " },
      { text: period, strong: true },
      { text: ", composed in " },
      { text: style, strong: true },
      { text: "." },
    ];
  }

  return [
    { text: "An omen opens in the " },
    { text: pantheon, strong: true },
    { text: " current. " },
    { text: figure, strong: true },
    { text: ", born of " },
    { text: origin, strong: true },
    { text: ", walks through " },
    { text: period, strong: true },
    { text: ". Tell what follows in " },
    { text: style, strong: true },
    { text: "." },
  ];
}

export function formatPromptText(cards, modeId = "omen") {
  return getPromptSegments(cards, modeId)
    .map((segment) => segment.text)
    .join("");
}
