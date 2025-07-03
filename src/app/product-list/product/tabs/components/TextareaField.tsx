"use client";

// React core import for component functionality
import React from "react";
// Headless UI components for accessible form elements
import { Field, Label, Textarea } from "@headlessui/react";
// Help icon for tooltip functionality
import { CircleHelp } from "lucide-react";

// ── Props for TextareaField component ───────────────────────────
// Interface defining all properties for the reusable textarea field component
export interface TextareaFieldProps {
  name: string;                    // HTML name attribute for form identification
  label: string;                   // Display label text for the field
  tooltip?: string;                // Optional help text shown on icon hover
  value: string;                   // Controlled component value
  placeholder: string;             // Placeholder text for empty field guidance
  required: boolean;               // Whether field is mandatory (shows red asterisk)
  error?: string;                  // Error message to display below field
  onFieldChange: (val: string) => void;  // Callback function for value changes
}

// ── TextareaField component ────────────────────────────────────
// Reusable textarea component with label, tooltip, validation, and theming support
// Provides consistent styling and accessibility across form implementations
export default function TextareaField({
  name,
  label,
  tooltip,
  value,
  placeholder = "",
  required,
  error,
  onFieldChange,
}: TextareaFieldProps) {
  // ── Tooltip styling ───────────────────────────────────
  // CSS classes for positioned tooltip with smooth transition effects
  // Uses absolute positioning and opacity transitions for polished UX
  const tooltipBaseClass =
    "absolute left-full ml-2 top-1/2 transform -translate-y-1/2 " +
    "w-max max-w-xs px-3 py-1.5 text-xs text-white bg-gray-800 rounded-md " +
    "shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10";

  // ── Render ────────────────────────────────────────────
  // Main component JSX with field wrapper, label, tooltip, textarea, and error display
  return (
    <Field>
      {/* ── Label and tooltip ───────────────────────────── */}
      {/* Label section with required indicator and optional help tooltip */}
      <div className="flex items-center mb-1">
        {/* Form label with accessibility attributes and theme support */}
        <Label
          htmlFor={name}
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {label} {required && <span className="text-red-500">*</span>}
        </Label>
        {/* Conditional tooltip with hover interaction and positioned content */}
        {tooltip && (
          <div className="relative group ml-2">
            <CircleHelp className="h-4 w-4 text-gray-400 dark:text-gray-500 cursor-pointer" />
            <span className={tooltipBaseClass}>{tooltip}</span>
          </div>
        )}
      </div>

      {/* ── Textarea input ──────────────────────────────── */}
      {/* Multi-line text input with controlled value and dynamic styling */}
      <Textarea
        id={name}
        name={name}
        value={value}
        placeholder={placeholder}
        onChange={e => onFieldChange(e.target.value)}
        className={`
          block w-full rounded-md
          bg-white dark:bg-gray-800
          text-gray-900 dark:text-gray-100
          border ${
            error ? "border-red-500 dark:border-red-400" : "border-gray-300 dark:border-gray-600"
          }
          px-3 py-2
        `}
      />

      {/* ── Error message ──────────────────────────────── */}
      {/* Conditional error display with red styling for validation feedback */}
      {error && <p className="text-xs text-red-500 dark:text-red-400 mt-1">{error}</p>}
    </Field>
  );
}
