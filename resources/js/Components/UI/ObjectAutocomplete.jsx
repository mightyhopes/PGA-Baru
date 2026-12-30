import React, { useState } from 'react';
import { Combobox, ComboboxInput, ComboboxOption, ComboboxOptions, ComboboxButton } from '@headlessui/react';
import { inputClass } from './FormField';

export default function ObjectAutocomplete({ value, onChange, options = [], displayKey = 'name', valueKey = 'id', placeholder, className = '' }) {
    const [query, setQuery] = useState('');

    const selectedOption = options.find(opt => opt[valueKey] == value) || null;

    const filteredOptions =
        query === ''
            ? options
            : options.filter((option) => {
                  const displayValue = option[displayKey]?.toLowerCase() || '';
                  return displayValue.includes(query.toLowerCase());
              });

    return (
        <Combobox value={selectedOption || value} onChange={(val) => {
            if (typeof val === 'object' && val !== null) {
                onChange(val[valueKey]);
                setQuery(''); // Reset query when an option is selected to show full text next time
            } else if (typeof val === 'string') {
                onChange(val);
            } else {
                onChange('');
            }
        }}>
            <div className="relative">
                <ComboboxInput
                    className={`${inputClass} pr-10 ${className}`}
                    displayValue={(opt) => typeof opt === 'object' && opt !== null ? opt[displayKey] : opt || ''}
                    onChange={(event) => {
                        setQuery(event.target.value);
                        onChange(event.target.value);
                    }}
                    placeholder={placeholder}
                    autoComplete="off"
                />
                <ComboboxButton className="absolute inset-y-0 right-0 flex items-center pr-3">
                    <svg className="h-4 w-4 text-slate-400 hover:text-slate-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                </ComboboxButton>
                {filteredOptions.length > 0 && (
                    <ComboboxOptions className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-slate-100 bg-white py-1 text-sm shadow-xl ring-1 ring-black/5 focus:outline-none">
                        {filteredOptions.map((option) => (
                            <ComboboxOption
                                key={option[valueKey]}
                                value={option}
                                className={({ focus }) =>
                                    `relative cursor-pointer select-none px-4 py-2.5 transition-colors ${
                                        focus ? 'bg-blue-50 text-blue-900 font-medium' : 'text-slate-700'
                                    }`
                                }
                            >
                                {option[displayKey]}
                            </ComboboxOption>
                        ))}
                    </ComboboxOptions>
                )}
            </div>
        </Combobox>
    );
}
