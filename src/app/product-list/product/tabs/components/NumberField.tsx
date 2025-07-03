"use client";

import React from "react";
import { Input } from "@headlessui/react";
import { CircleHelp } from "lucide-react";

/**
 * Props interface for the NumberField component
 * @interface NumberFieldProps
 * @property {string} name - The field name used for form identification
 * @property {string} label - The display label for the number field
 * @property {string} value - The current value as a string (for controlled input)
 * @property {string} placeholder - Placeholder text shown when field is empty
 * @property {string} [tooltip] - Optional tooltip text to show on hover
 * @property {boolean} required - Whether this field is required
 * @property {string} [error] - Optional error message to display
 * @property {number} [step] - Step increment for the number input (default: 0.1)
 * @property {number} [min] - Minimum allowed value
 * @property {number} [max] - Maximum allowed value
 * @property {(val: string) => void} onFieldChange - Callback function when value changes
 */
export interface NumberFieldProps {
  name: string;
  label: string;
  value: string; // <-- change to string
  placeholder: string;
  tooltip?: string;
  required: boolean;
  error?: string;
  step?: number;
  min?: number;
  max?: number;
  onFieldChange: (val: string) => void; // <-- change to string
}

/**
 * NumberField Component
 * 
 * A controlled number input field component with validation support.
 * Uses Headless UI Input for consistent styling and accessibility.
 * Features include:
 * - Number validation with min/max constraints
 * - Step increment control
 * - Error state display
 * - Optional tooltip support
 * - Dark mode compatibility
 * 
 * @param {NumberFieldProps} props - Component props
 * @returns {JSX.Element} The rendered number input field
 */
export default function NumberField({
  name,
  label,
  value,
  placeholder,
  tooltip,
  error,
  required,
  step = 0.1,
  min,
  max,
  onFieldChange,
}: NumberFieldProps) {
  // ── Tooltip styling ───────────────────────────────────
  /**
   * Base CSS classes for tooltip positioning and styling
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
        {/* Conditional tooltip display */}
        {tooltip && (
          <div className="relative group ml-2">
            <CircleHelp className="h-4 w-4 text-gray-400 dark:text-gray-500 cursor-pointer" />
            <span className={tooltipBaseClass}>{tooltip}</span>
          </div>
        )}
      </div>

      {/* ── Number input field ──────────────────────────── */}
      <Input
        id={name}
        name={name}
        type="number"
        step={step} // Controls the increment/decrement step
        min={min} // Minimum allowed value
        max={max} // Maximum allowed value
        value={value}
        placeholder={placeholder}
        onChange={e => onFieldChange(e.target.value)} // Pass string value to parent
        className={`
          h-10 mt-1 block w-full rounded-md
          bg-white dark:bg-gray-800
          text-gray-900 dark:text-gray-100
          border ${
            error ? "border-red-500 dark:border-red-400" : "border-gray-300 dark:border-gray-600"
          }
          px-3 focus:ring-green-500 focus:border-green-500
          data-[focus]:border-green-500 data-[focus]:ring-green-500
        `}
      />

      {/* ── Error message ──────────────────────────────── */}
      {error && <p className="text-xs text-red-500 dark:text-red-400">{error}</p>}
    </div>
  );
}
