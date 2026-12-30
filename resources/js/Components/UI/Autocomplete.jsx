import React, { useState } from 'react';
import { Combobox, ComboboxInput, ComboboxOption, ComboboxOptions, ComboboxButton } from '@headlessui/react';
import { inputClass } from './FormField';

export default function Autocomplete({ value, onChange, suggestions = [], placeholder, className = '', disabled = false }) {
    const [query, setQuery] = useState('');

    const filteredOptions =
        query === ''
            ? suggestions
            : suggestions.filter((option) =>
                  option?.toLowerCase().includes(query.toLowerCase())
              );

    return (
        <Combobox value={value} onChange={(val) => {
            if (disabled) return;
            setQuery(val || '');
            onChange(val);
        }} disabled={disabled}>
            <div className="relative">
                <ComboboxInput
                    className={`${inputClass} pr-10 ${className}`}
                    onChange={(event) => {
                        setQuery(event.target.value);
                        onChange(event.target.value);
                    }}
                    displayValue={(val) => val || ''}
                    placeholder={placeholder}
                    autoComplete="off"
                    disabled={disabled}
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
                                key={option}
                                value={option}
                                className={({ focus }) =>
                                    `relative cursor-pointer select-none px-4 py-2.5 transition-colors ${
                                        focus ? 'bg-blue-50 text-blue-900 font-medium' : 'text-slate-700'
                                    }`
                                }
                            >
                                {option}
                            </ComboboxOption>
                        ))}
                    </ComboboxOptions>
                )}
            </div>
        </Combobox>
    );
}
