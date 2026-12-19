"use client";

export function AdmissionSelect({ name, label, value, options }: {
  name: string;
  label: string;
  value: string;
  options: [string, string][];
}) {
  return (
    <label className="ku-select">
      <select
        name={name}
        aria-label={label}
        key={value}
        defaultValue={value}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
      >
        {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </label>
  );
}
