import { useState } from "react";
import { ArrowLeft, Download, Plus } from "lucide-react";
import {
  adminDeckFields,
  createBlankEntry,
  deckLabels,
  exportCustomDecks,
  prepareEntry,
  slugify,
} from "../lib/decks";

export default function AdminView({
  customDecks,
  combinedDecks,
  onAddEntry,
  onDeleteEntry,
  navigate,
}) {
  const [selectedDeck, setSelectedDeck] = useState("pantheon");
  const [formValues, setFormValues] = useState(() => createBlankEntry("pantheon"));
  const [idTouched, setIdTouched] = useState(false);
  const [message, setMessage] = useState("");
  const [exportText, setExportText] = useState("");
  const fields = adminDeckFields[selectedDeck];
  const totalAddedCount = Object.values(customDecks).reduce(
    (total, entries) => total + entries.length,
    0,
  );

  function handleDeckChange(event) {
    const nextDeck = event.target.value;
    setSelectedDeck(nextDeck);
    setFormValues(createBlankEntry(nextDeck));
    setIdTouched(false);
    setMessage("");
  }

  function handleFieldChange(fieldName, value) {
    setFormValues((current) => {
      const next = { ...current, [fieldName]: value };
      if (fieldName === "name" && !idTouched) {
        next.id = slugify(value);
      }
      return next;
    });

    if (fieldName === "id") {
      setIdTouched(true);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const entry = prepareEntry(selectedDeck, formValues);
    const missingField = fields.find(
      (field) => field.required && !entry[field.name],
    );

    if (missingField) {
      setMessage(`${missingField.label} is required.`);
      return;
    }

    if (!entry.id) {
      entry.id = slugify(entry.name);
    }

    const idExists = combinedDecks[selectedDeck].some((item) => item.id === entry.id);
    if (idExists) {
      setMessage(`The id "${entry.id}" already exists in ${deckLabels[selectedDeck]}.`);
      return;
    }

    onAddEntry(selectedDeck, entry);
    setFormValues(createBlankEntry(selectedDeck));
    setIdTouched(false);
    setMessage(`Added ${entry.name} to ${deckLabels[selectedDeck]}.`);
  }

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div>
          <p>Backstage Tool</p>
          <h1>Mythology Rolodex Admin</h1>
        </div>
        <button className="admin-secondary" type="button" onClick={() => navigate("/")}>
          <ArrowLeft size={18} aria-hidden="true" />
          Back to Deck
        </button>
      </header>

      <section className="admin-grid">
        <form className="admin-panel admin-form" onSubmit={handleSubmit}>
          <div className="admin-panel-heading">
            <h2>Add Entry</h2>
            <label>
              Deck
              <select value={selectedDeck} onChange={handleDeckChange}>
                {Object.entries(deckLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="admin-fields">
            {fields.map((field) => (
              <label key={field.name}>
                <span>
                  {field.label}
                  {field.required ? " *" : ""}
                </span>
                {field.type === "textarea" ? (
                  <textarea
                    value={formValues[field.name] || ""}
                    onChange={(event) => handleFieldChange(field.name, event.target.value)}
                    rows={4}
                  />
                ) : (
                  <input
                    value={formValues[field.name] || ""}
                    onChange={(event) => handleFieldChange(field.name, event.target.value)}
                  />
                )}
                {field.hint ? <small>{field.hint}</small> : null}
              </label>
            ))}
          </div>

          {message ? <p className="admin-message">{message}</p> : null}

          <button className="admin-primary" type="submit">
            <Plus size={18} aria-hidden="true" />
            Add to {deckLabels[selectedDeck]}
          </button>
        </form>

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Added Entries</h2>
              <p>{totalAddedCount} browser-stored entries</p>
            </div>
            <button
              className="admin-secondary"
              type="button"
              onClick={() => setExportText(exportCustomDecks(customDecks))}
            >
              <Download size={18} aria-hidden="true" />
              Export JSON
            </button>
          </div>

          <div className="admin-added-groups">
            {Object.entries(deckLabels).map(([deckKey, label]) => (
              <section className="admin-added-group" key={deckKey}>
                <h3>
                  {label}
                  <span>{customDecks[deckKey].length}</span>
                </h3>
                {customDecks[deckKey].length === 0 ? (
                  <p className="admin-empty">No added entries.</p>
                ) : (
                  <ul>
                    {customDecks[deckKey].map((entry) => (
                      <li key={entry.id}>
                        <div>
                          <strong>{entry.name}</strong>
                          <code>{entry.id}</code>
                        </div>
                        <button
                          className="admin-danger"
                          type="button"
                          onClick={() => onDeleteEntry(deckKey, entry.id)}
                        >
                          Delete
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {exportText ? (
            <label className="admin-export">
              Exported additions
              <textarea readOnly value={exportText} rows={14} />
            </label>
          ) : null}
        </section>
      </section>
    </main>
  );
}
