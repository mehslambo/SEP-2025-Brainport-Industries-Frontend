import React from 'react';
import { ViewingMode, TabData } from '../page';
import TextField from './components/TextField'
import RadioField from './components/RadioField'

// keep the tooltip styling here
const tooltipBaseClass =
  "absolute left-full ml-2 top-1/2 transform -translate-y-1/2 " +
  "w-max max-w-xs px-3 py-1.5 text-xs text-white bg-gray-800 rounded-md " +
  "shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10";

export default function ProductInfo(
  { data, placeholderTexts, tooltipTexts, fieldTypes, fieldTitles, requiredFields, errors, disabled, onFieldChange}: TabData<'productInfo'>
) {
  const fieldKeys = Object.keys(data) as Array<keyof typeof data>

  return (
    <div className="space-y-6">
      {fieldKeys.map(fieldKey => {
        const common = {
          name:  fieldKey,
          label: fieldTitles[fieldKey],
          error: errors[fieldKey],
          disabled: disabled,
        }
      switch (fieldTypes[fieldKey]) {

                case 'radio':
                  return (
                    <RadioField
                      key={fieldKey}
                      {...common}
                      value={data[fieldKey] as boolean}
                      options={[{ label: 'Yes', value: true }, { label: 'No', value: false }]}
                      onChange={(val: boolean) => onFieldChange(fieldKey, val)}
                    />
                  )

                default:
                  return (
                    <TextField
                      key={fieldKey}
                      {...common}
                      required = {requiredFields[fieldKey]}
                      value={data[fieldKey] as string}
                      placeholder={placeholderTexts[fieldKey] ?? ''}
                      tooltip={tooltipTexts[fieldKey] ?? ''}
                      onChange={(val: string) => onFieldChange(fieldKey, val)}
                    />
                  )
              }
            })}
          </div>
        )
}