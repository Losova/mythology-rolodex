import pantheons from "./pantheons.json";
import figures from "./figures.json";
import periods from "./periods.json";
import styles from "./styles.json";

export const BASE_DECKS = {
  pantheon: pantheons,
  figure: figures,
  period: periods,
  style: styles,
};

export const DECK_KEYS = ["pantheon", "figure", "period", "style"];

export const DECK_LABELS = {
  pantheon: "Pantheons",
  figure: "Figures",
  period: "Periods",
  style: "Styles",
};

export const EXPORT_DECK_KEYS = {
  pantheon: "pantheons",
  figure: "figures",
  period: "periods",
  style: "styles",
};

export const DECK_META = [
  {
    key: "pantheon",
    label: "Pantheon",
    getTitle: (card) => card.name,
    getSubtitle: (card) => card.region,
    getBody: (card) => card.shortNote,
  },
  {
    key: "figure",
    label: "Figure",
    getTitle: (card) => card.name,
    getSubtitle: (card) => card.trueOrigin,
    getRole: (card) => card.role,
    getBody: (card) => card.blurb,
  },
  {
    key: "period",
    label: "Period",
    getTitle: (card) => card.name,
    getSubtitle: (card) => card.era,
    getBody: (card) => card.blurb,
  },
  {
    key: "style",
    label: "Style",
    getTitle: (card) => card.name,
    getSubtitle: () => "Visual language",
    getBody: (card) => card.blurb,
  },
];

export const ADMIN_DECK_FIELDS = {
  pantheon: [
    { name: "id", label: "ID", required: true },
    { name: "name", label: "Name", required: true },
    { name: "region", label: "Region", required: true },
    { name: "shortNote", label: "Short Note", type: "textarea", required: true },
  ],
  figure: [
    { name: "id", label: "ID", required: true },
    { name: "name", label: "Name", required: true },
    { name: "trueOrigin", label: "True Origin", required: true },
    { name: "role", label: "Role", required: true },
    { name: "blurb", label: "Blurb", type: "textarea", required: true },
    { name: "tags", label: "Tags", hint: "Comma separated" },
  ],
  period: [
    { name: "id", label: "ID", required: true },
    { name: "name", label: "Name", required: true },
    { name: "era", label: "Era", required: true },
    { name: "blurb", label: "Blurb", type: "textarea", required: true },
  ],
  style: [
    { name: "id", label: "ID", required: true },
    { name: "name", label: "Name", required: true },
    { name: "blurb", label: "Blurb", type: "textarea", required: true },
  ],
};
