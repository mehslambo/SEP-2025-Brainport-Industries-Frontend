"use client";

import React from "react";
import { Input } from "@headlessui/react";
import { CircleHelp } from "lucide-react";

/**
 * Props interface for the TextField component
 * @interface TextFieldProps
 * @property {string} name - The field name used for form identification
 * @property {string} label - The display label for the text field
 * @property {string} value - The current value as a string (for controlled input)
 * @property {string} placeholder - Placeholder text shown when field is empty
 * @property {string} tooltip - Tooltip text to show on hover (required in this component)
 * @property {boolean} required - Whether this field is required
 * @property {string} [error] - Optional error message to display
 * @property {(val: string) => void} onFieldChange - Callback function when value changes
 */
export interface TextFieldProps {
  name: string;
  label: string;
  value: string;
  placeholder: string;
  tooltip: string;
  required: boolean;
  error?: string;
  onFieldChange: (val: string) => void;
}

/**
 * TextField Component
 * 
 * A controlled text input field component with validation support.
 * Uses Headless UI Input for consistent styling and accessibility.
 * Features include:
 * - Text input with controlled value
 * - Error state display with red borders
 * - Required tooltip support (unlike other components, tooltip is required here)
 * - Dark mode compatibility
 * - Form validation integration
 * 
 * @param {TextFieldProps} props - Component props
 * @returns {JSX.Element} The rendered text input field
 */
export default function TextField({
  name,
  label,
  value,
  placeholder,
  tooltip,
  error,
  required,
  onFieldChange,
}: TextFieldProps) {
  // ── Tooltip styling ───────────────────────────────────
  /**
   * Base CSS classes for tooltip positioning and styling
   * Note: This component requires a tooltip, unlike other field components
   */
  const tooltipBaseClass =
    "absolute left-full ml-2 top-1/2 transform -translate-y-1/2 " +
    "w-max max-w-xs px-3 py-1.5 text-xs text-white bg-gray-800 rounded-md " +
    "shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10";

  // ── Render ────────────────────────────────────────────
  return (
    <div className="space-y-1">
      {/* ── Label and tooltip ───────────────────────────── */}
      <div className="flex items-center mb-1">
        <label
          htmlFor={name}
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        {/* Tooltip display (required in this component) */}
        {tooltip && (
          <div className="relative group ml-2">
            <CircleHelp className="h-4 w-4 text-gray-400 dark:text-gray-500 cursor-pointer" />
            <span className={tooltipBaseClass}>{tooltip}</span>
          </div>
        )}
      </div>
      {/* ── Text input field ────────────────────────────── */}
      <Input
        id={name}
        name={name}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={e => onFieldChange(e.target.value)} // Pass string value to parent
        className={`
          mt-1 block w-full rounded-md
          bg-white dark:bg-gray-800
          text-gray-900 dark:text-gray-100
          border ${
            error ? "border-red-500 dark:border-red-400" : "border-gray-300 dark:border-gray-600"
          }
          px-3 py-2
        `}
      />
      {/* ── Error message ──────────────────────────────── */}
      {error && <p className="text-xs text-red-500 dark:text-red-400">{error}</p>}
    </div>
  );
}
