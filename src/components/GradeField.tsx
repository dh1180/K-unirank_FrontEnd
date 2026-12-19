"use client";

import { type ReactNode, useRef, useState } from "react";

type GradeFieldProps = {
  grade: string;
  label: string;
  scale: string;
  presetLabel: string;
  unit: string;
};

export function GradeField({ grade, label, scale, presetLabel, unit }: GradeFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(grade);
  return (
    <div className="grade-entry">
      <label htmlFor="grade">
        <span>{label} <small>{scale}</small></span>
        <span className="grade-input">
          <input
            ref={input}
            id="grade"
            inputMode="decimal"
            name="grade"
            type="number"
            min="1"
            max="9"
            step="0.01"
            defaultValue={grade}
            onChange={(event) => setValue(event.currentTarget.value)}
            placeholder="3.00"
            required
          />
          <span aria-hidden="true">{unit}</span>
        </span>
      </label>
      <div className="compare-grade-presets" role="group" aria-label={presetLabel}>
        {["1.5", "2.0", "2.5", "3.0", "3.5", "4.0", "5.0"].map((preset) => (
          <button
            key={preset}
            type="button"
            aria-pressed={Number(value) === Number(preset)}
            aria-label={`${preset} ${unit}`}
            onClick={() => {
              if (input.current) input.current.value = preset;
              setValue(preset);
            }}
          >
            {preset}
          </button>
        ))}
      </div>
    </div>
  );
}

// A collapsed filter should describe the draft, even before the next search.
export function GradeFilters({ initial, title, children }: {
  initial: string;
  title: string;
  children: ReactNode;
}) {
  const [summary, setSummary] = useState(initial);
  function refresh(details: HTMLDetailsElement) {
    const form = details.closest("form");
    if (!form) return;
    const draft = new FormData(form);
    const label = (name: string) => {
      const field = form.elements.namedItem(name);
      return field instanceof HTMLSelectElement ? field.selectedOptions[0]?.textContent : "";
    };
    setSummary([
      label("scope"), label("special"), draft.get("q"),
      draft.get("region") && label("region"), draft.get("university"),
    ].filter(Boolean).join(" · "));
  }
  return (
    <details className="compare-extra" onChange={(event) => refresh(event.currentTarget)}>
      <summary>
        <strong>{title}</strong>
        <span>{summary}</span>
      </summary>
      {children}
    </details>
  );
}
