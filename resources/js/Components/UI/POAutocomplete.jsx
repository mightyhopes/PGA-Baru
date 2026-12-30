import React, { useState } from 'react';
import { Combobox, ComboboxInput, ComboboxOption, ComboboxOptions, ComboboxButton } from '@headlessui/react';
import { inputClass } from './FormField';

export default function POAutocomplete({ value, onChange, activePos = [], placeholder, className = '' }) {
    const [query, setQuery] = useState('');

    const selectedPo = activePos.find(po => po.id == value) || null;

    const filteredPos =
        query === ''
            ? activePos
            : activePos.filter((po) =>
                  po.po_number.toLowerCase().includes(query.toLowerCase())
              );

    return (
        <Combobox
            value={selectedPo}
            onChange={(po) => {
                onChange(po ? po.id : '');
            }}
            nullable
        >
            <div className="relative">
                <ComboboxInput
                    className={`${inputClass} pr-10 ${className}`}
                    onChange={(event) => setQuery(event.target.value)}
                    displayValue={(po) => po ? po.po_number : ''}
                    placeholder={placeholder}
                    autoComplete="off"
                />
                <ComboboxButton className="absolute inset-y-0 right-0 flex items-center pr-3">
                    <svg className="h-4 w-4 text-slate-400 hover:text-slate-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                </ComboboxButton>
                {filteredPos.length > 0 && (
                    <ComboboxOptions className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-slate-100 bg-white py-1 text-sm shadow-xl ring-1 ring-black/5 focus:outline-none">
                        {filteredPos.map((po) => (
                            <ComboboxOption
                                key={po.id}
                                value={po}
                                className={({ focus }) =>
                                    `relative cursor-pointer select-none px-4 py-2.5 transition-colors ${
                                        focus ? 'bg-violet-50 text-violet-900 font-medium' : 'text-slate-700'
                                    }`
                                }
                            >
                                <div className="font-semibold text-slate-900">{po.po_number}</div>
                            </ComboboxOption>
                        ))}
                    </ComboboxOptions>
                )}
            </div>
        </Combobox>
    );
}
