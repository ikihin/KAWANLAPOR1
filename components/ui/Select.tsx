import React from 'react';

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  options: { value: string; label: string }[];
};

export function Select({ label, options, id, ...props }: SelectProps) {
  const selectId = id || React.useId();
  return (
    <div className="w-full space-y-1">
      {label && (
        <label htmlFor={selectId} className="text-sm text-gray-300">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className="w-full rounded-md border border-border bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-primary"
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-card">
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
