"use client";

import React from "react";
import { Field, Label, Radio, RadioGroup } from "@headlessui/react";
import { CircleHelp } from "lucide-react";

/**
 * Interface representing a single radio option
 * @interface RadioOption
 * @property {string} label - The human-readable text shown to the user
 * @property {boolean} value - The boolean value associated with this option
 */
export interface RadioOption {
  label: string;
  value: boolean;
}

/**
 * Props interface for the RadioField component
 * @interface RadioFieldProps
 * @property {string} name - The field name used for form identification
 * @property {string} label - The display label for the radio group
 * @property {boolean} value - The currently selected boolean value
 * @property {string} [tooltip] - Optional tooltip text to show on hover
 * @property {boolean} required - Whether this field is required
 * @property {RadioOption[]} options - Array of available radio options
 * @property {string} [error] - Optional error message to display
 * @property {(val: boolean) => void} onFieldChange - Callback function when selection changes
 */
export interface RadioFieldProps {
  name: string;
  label: string;
  value: boolean;
  tooltip?: string;
  required: boolean;
  options: RadioOption[];
  error?: string;
  onFieldChange: (val: boolean) => void;
}

/**
 * RadioField Component
 * 
 * A radio button group component for boolean selection (e.g., Yes/No, True/False).
 * Uses Headless UI RadioGroup for accessibility and keyboard navigation.
 * Features include:
 * - Boolean value selection with radio buttons
 * - Custom styling with checked/unchecked states
 * - Error state display
 * - Optional tooltip support
 * - Dark mode compatibility
 * 
 * @param {RadioFieldProps} props - Component props
 * @returns {JSX.Element} The rendered radio field
 */
export default function RadioField({
  name,
  label,
  value,
  tooltip,
  required,
  options,
  error,
  onFieldChange,
}: RadioFieldProps) {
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
      {/* ── Radio group ─────────────────────────────── */}
      <RadioGroup value={value} onChange={onFieldChange} aria-label={label}>
        {/* ── Label and tooltip ───────────────────── */}
        <div className="flex items-center mb-1">
          <Label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            {label} {required && <span className="text-red-500">*</span>}
          </Label>
          {/* Conditional tooltip display */}
          {tooltip && (
            <div className="relative group ml-2">
              <CircleHelp className="h-4 w-4 text-gray-400 dark:text-gray-500 cursor-pointer" />
              <span className={tooltipBaseClass}>{tooltip}</span>
            </div>
          )}
        </div>
        {/* ── Radio options ───────────────────────── */}
        <div className="flex space-x-6 mt-1">
          {/* Render each radio option with custom styling */}
          {options.map(option => (
            <Field key={String(option.value)} className="flex items-center gap-2">
              <Radio
                value={option.value}
                className="group flex size-5 items-center justify-center rounded-full border bg-white data-checked:bg-red-500"
              >
                {/* Inner circle that appears when radio is selected */}
                <span className="invisible size-2 rounded-full bg-white group-data-checked:visible" />
              </Radio>
              <Label className="text-gray-700 dark:text-gray-100 cursor-pointer">
                {option.label}
              </Label>
            </Field>
          ))}
        </div>
      </RadioGroup>

      {/* ── Error message ─────────────────────────── */}
      {error && <p className="text-xs text-red-500 dark:text-red-400">{error}</p>}
    </div>
  );
}
