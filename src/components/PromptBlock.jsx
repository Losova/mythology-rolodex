import { useEffect, useState } from "react";
import { Check, Copy, Link2 } from "lucide-react";
import { PROMPT_MODES, getPromptSegments } from "../lib/prompts.js";

async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

export function PromptBlock({ cards, promptMode, promptText, shareUrl, onChangeMode }) {
  const [copiedState, setCopiedState] = useState(null);
  const segments = getPromptSegments(cards, promptMode);

  useEffect(() => {
    if (!copiedState) {
      return undefined;
    }
    const timer = window.setTimeout(() => setCopiedState(null), 1800);
    return () => window.clearTimeout(timer);
  }, [copiedState]);

  async function handleCopy(kind, value) {
    try {
      await copyToClipboard(value);
      setCopiedState(kind);
    } catch {
      setCopiedState(null);
    }
  }

  return (
    <section className="prompt-block" aria-labelledby="oracle-prompt-title">
      <div className="prompt-header">
        <div className="prompt-label">
          <h2 id="oracle-prompt-title">The Reading</h2>
        </div>

        <div className="prompt-controls">
          <div className="prompt-modes" role="tablist" aria-label="Reading voice">
            {PROMPT_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={promptMode === mode.id}
                className={`mode-pill ${promptMode === mode.id ? "is-active" : ""}`}
                onClick={() => onChangeMode(mode.id)}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="prompt-actions">
            <button
              className="prompt-action-btn"
              type="button"
              onClick={() => handleCopy("prompt", promptText)}
              title="Copy prompt text (C)"
            >
              {copiedState === "prompt" ? (
                <Check size={15} aria-hidden="true" />
              ) : (
                <Copy size={15} aria-hidden="true" />
              )}
              <span>{copiedState === "prompt" ? "Copied" : "Copy"}</span>
            </button>

            <button
              className="prompt-action-btn"
              type="button"
              onClick={() => handleCopy("link", shareUrl)}
              title="Copy shareable link to this spread"
            >
              {copiedState === "link" ? (
                <Check size={15} aria-hidden="true" />
              ) : (
                <Link2 size={15} aria-hidden="true" />
              )}
              <span>{copiedState === "link" ? "Link Copied" : "Share"}</span>
            </button>
          </div>
        </div>
      </div>

      <p className="prompt-text">
        {segments.map((segment, idx) =>
          segment.strong ? (
            <strong key={idx}>{segment.text}</strong>
          ) : (
            <span key={idx}>{segment.text}</span>
          ),
        )}
      </p>
    </section>
  );
}
