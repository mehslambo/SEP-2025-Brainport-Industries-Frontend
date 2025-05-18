import React from 'react'
import { CircleHelp } from 'lucide-react';

export interface RadioOption { label:string; value:boolean }
export interface RadioFieldProps {
  name:     string
  label:    string
  value:    boolean
  options:  RadioOption[]
  error?:   string
  disabled?:boolean
  onChange:(val:boolean)=>void
}

export default function RadioField({
  name, label, value, options, error, disabled, onChange
}: RadioFieldProps) {
  return (
    <fieldset className="space-y-1">
      <legend className="text-sm font-medium text-gray-700">{label} </legend>
      <div className="flex space-x-6 mt-1">
        {options.map(o => (
          <label key={String(o.value)} className="inline-flex items-center">
            <input
              type="radio"
              name={name}
              value={String(o.value)}
              checked={value === o.value}
              disabled={disabled}
              onChange={() => onChange(o.value)}
              className="form-radio h-4 w-4 text-green-600"
            />
            <span className="ml-2 text-gray-700">{o.label}</span>
          </label>
        ))}
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </fieldset>
  )
}