import { useState } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Pencil,
  Plus,
  Upload,
} from "lucide-react";
import { ADMIN_DECK_FIELDS, DECK_LABELS } from "../data/index.js";
import {
  createBlankEntry,
  exportCustomDecks,
  parseImportedDecks,
  prepareEntry,
  slugify,
} from "../lib/decks.js";

function toFormValues(deckKey, entry) {
  const fields = ADMIN_DECK_FIELDS[deckKey];
  return Object.fromEntries(
    fields.map((field) => {
      const value = entry[field.name];
      if (field.name === "tags" && Array.isArray(value)) {
        return ["tags", value.join(", ")];
      }
      return [field.name, value || ""];
    }),
  );
}

export function AdminView({
  customDecks,
  combinedDecks,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onImportEntries,
  navigate,
}) {
  const [selectedDeck, setSelectedDeck] = useState("pantheon");
  const [formValues, setFormValues] = useState(() =>
    createBlankEntry(ADMIN_DECK_FIELDS.pantheon),
  );
  const [editingId, setEditingId] = useState(null);
  const [idTouched, setIdTouched] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [exportText, setExportText] = useState("");
  const [copiedExport, setCopiedExport] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");

  const fields = ADMIN_DECK_FIELDS[selectedDeck];
  const totalAddedCount = Object.values(customDecks).reduce(
    (total, entries) => total + entries.length,
    0,
  );

  function resetForm(deckKey) {
    setFormValues(createBlankEntry(ADMIN_DECK_FIELDS[deckKey]));
    setEditingId(null);
    setIdTouched(false);
  }

  function handleDeckChange(event) {
    const nextDeck = event.target.value;
    setSelectedDeck(nextDeck);
    resetForm(nextDeck);
    setStatus({ type: "", text: "" });
  }

  function handleFieldChange(fieldName, value) {
    setFormValues((current) => {
      const next = { ...current, [fieldName]: value };
      if (fieldName === "name" && !idTouched && !editingId) {
        next.id = slugify(value);
      }
      return next;
    });

    if (fieldName === "id") {
      setIdTouched(true);
    }
  }

  function handleStartEdit(deckKey, entry) {
    setSelectedDeck(deckKey);
    setFormValues(toFormValues(deckKey, entry));
    setEditingId(entry.id);
    setIdTouched(true);
    setStatus({ type: "", text: "" });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const entry = prepareEntry(fields, formValues);
    const missingField = fields.find(
      (field) => field.required && !entry[field.name],
    );

    if (missingField) {
      setStatus({ type: "error", text: `${missingField.label} is required.` });
      return;
    }

    if (!entry.id) {
      entry.id = slugify(entry.name);
    }

    const idConflict = combinedDecks[selectedDeck].some(
      (item) => item.id === entry.id && item.id !== editingId,
    );
    if (idConflict) {
      setStatus({
        type: "error",
        text: `The ID "${entry.id}" already exists in ${DECK_LABELS[selectedDeck]}.`,
      });
      return;
    }

    if (editingId) {
      onUpdateEntry(selectedDeck, editingId, entry);
      resetForm(selectedDeck);
      setStatus({
        type: "success",
        text: `Updated "${entry.name}" in ${DECK_LABELS[selectedDeck]}.`,
      });
      return;
    }

    onAddEntry(selectedDeck, entry);
    resetForm(selectedDeck);
    setStatus({
      type: "success",
      text: `Added "${entry.name}" to ${DECK_LABELS[selectedDeck]}.`,
    });
  }

  function handleExport() {
    setExportText(exportCustomDecks(customDecks));
    setCopiedExport(false);
  }

  async function handleCopyExport() {
    if (!exportText) {
      return;
    }
    try {
      await navigator.clipboard.writeText(exportText);
      setCopiedExport(true);
      window.setTimeout(() => setCopiedExport(false), 1800);
    } catch {
      setCopiedExport(false);
    }
  }

  function handleDownloadExport() {
    const json = exportCustomDecks(customDecks);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mythology-rolodex-custom-decks.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleImport() {
    const result = parseImportedDecks(importText, combinedDecks);
    if (result.error) {
      setStatus({ type: "error", text: result.error });
      return;
    }

    if (result.addedCount === 0) {
      setStatus({
        type: "error",
        text: "No new entries found (entries may be missing names or already exist).",
      });
      return;
    }

    onImportEntries(result.additions);
    setImportText("");
    setImportOpen(false);
    const skippedNote =
      result.skippedCount > 0 ? ` (${result.skippedCount} skipped)` : "";
    setStatus({
      type: "success",
      text: `Imported ${result.addedCount} custom entries${skippedNote}.`,
    });
  }

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div>
          <p>Backstage Tool</p>
          <h1>Mythology Rolodex Admin</h1>
        </div>
        <button
          className="admin-secondary"
          type="button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} aria-hidden="true" />
          Back to Deck
        </button>
      </header>

      <section className="admin-grid">
        <form className="admin-panel admin-form" onSubmit={handleSubmit}>
          <div className="admin-panel-heading">
            <h2>{editingId ? "Edit Entry" : "Add Entry"}</h2>
            <label>
              Deck
              <select
                value={selectedDeck}
                onChange={handleDeckChange}
                disabled={Boolean(editingId)}
              >
                {Object.entries(DECK_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label} ({combinedDecks[key].length})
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
                    onChange={(event) =>
                      handleFieldChange(field.name, event.target.value)
                    }
                    rows={4}
                  />
                ) : (
                  <input
                    value={formValues[field.name] || ""}
                    onChange={(event) =>
                      handleFieldChange(field.name, event.target.value)
                    }
                  />
                )}
                {field.hint ? <small>{field.hint}</small> : null}
              </label>
            ))}
          </div>

          {status.text ? (
            <p className={`admin-message ${status.type === "error" ? "is-error" : ""}`}>
              {status.text}
            </p>
          ) : null}

          <div className="admin-form-actions">
            <button className="admin-primary" type="submit">
              <Plus size={18} aria-hidden="true" />
              {editingId
                ? `Save Changes`
                : `Add to ${DECK_LABELS[selectedDeck]}`}
            </button>
            {editingId ? (
              <button
                className="admin-secondary"
                type="button"
                onClick={() => resetForm(selectedDeck)}
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Custom Entries</h2>
              <p>{totalAddedCount} browser-stored entries</p>
            </div>
            <div className="admin-toolbar">
              <button
                className="admin-secondary"
                type="button"
                onClick={() => setImportOpen((open) => !open)}
              >
                <Upload size={16} aria-hidden="true" />
                Import
              </button>
              <button
                className="admin-secondary"
                type="button"
                onClick={handleExport}
              >
                <Download size={16} aria-hidden="true" />
                Export JSON
              </button>
            </div>
          </div>

          {importOpen ? (
            <div className="admin-import-box">
              <label>
                Paste exported deck JSON
                <textarea
                  value={importText}
                  onChange={(event) => setImportText(event.target.value)}
                  rows={6}
                  placeholder='{"pantheons": [...], "figures": [...]}'
                />
              </label>
              <div className="admin-import-actions">
                <button
                  className="admin-primary"
                  type="button"
                  onClick={handleImport}
                >
                  Import Entries
                </button>
                <button
                  className="admin-secondary"
                  type="button"
                  onClick={() => setImportOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : null}

          <div className="admin-added-groups">
            {Object.entries(DECK_LABELS).map(([deckKey, label]) => (
              <section className="admin-added-group" key={deckKey}>
                <h3>
                  {label}
                  <span>{customDecks[deckKey].length}</span>
                </h3>
                {customDecks[deckKey].length === 0 ? (
                  <p className="admin-empty">No custom entries yet.</p>
                ) : (
                  <ul>
                    {customDecks[deckKey].map((entry) => (
                      <li key={entry.id}>
                        <div>
                          <strong>{entry.name}</strong>
                          <code>{entry.id}</code>
                        </div>
                        <div className="admin-item-actions">
                          <button
                            className="admin-secondary admin-small"
                            type="button"
                            onClick={() => handleStartEdit(deckKey, entry)}
                          >
                            <Pencil size={14} aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            className="admin-danger"
                            type="button"
                            onClick={() => onDeleteEntry(deckKey, entry.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {exportText ? (
            <div className="admin-export">
              <div className="admin-export-bar">
                <span>Exported additions</span>
                <div className="admin-toolbar">
                  <button
                    className="admin-secondary admin-small"
                    type="button"
                    onClick={handleCopyExport}
                  >
                    {copiedExport ? (
                      <Check size={14} aria-hidden="true" />
                    ) : (
                      <Copy size={14} aria-hidden="true" />
                    )}
                    {copiedExport ? "Copied" : "Copy"}
                  </button>
                  <button
                    className="admin-secondary admin-small"
                    type="button"
                    onClick={handleDownloadExport}
                  >
                    <Download size={14} aria-hidden="true" />
                    Download .json
                  </button>
                </div>
              </div>
              <textarea readOnly value={exportText} rows={12} />
            </div>
          ) : null}
        </section>
      </section>
    </main>
  );
}
