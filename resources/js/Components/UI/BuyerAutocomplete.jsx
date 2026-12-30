import React, { useState } from 'react';
import { Combobox, ComboboxInput, ComboboxOption, ComboboxOptions, ComboboxButton } from '@headlessui/react';
import { inputClass } from './FormField';

export default function BuyerAutocomplete({ value, onChange, buyers = [], placeholder, className = '' }) {
    const [query, setQuery] = useState('');

    const selectedBuyer = buyers.find(b => b.id == value) || null;

    const filteredBuyers =
        query === ''
            ? buyers
            : buyers.filter((buyer) =>
                  buyer.name.toLowerCase().includes(query.toLowerCase()) ||
                  (buyer.company && buyer.company.toLowerCase().includes(query.toLowerCase()))
              );

    return (
        <Combobox
            value={selectedBuyer}
            onChange={(buyer) => {
                onChange(buyer ? buyer.id : '');
            }}
            nullable
        >
            <div className="relative">
                <ComboboxInput
                    className={`${inputClass} pr-10 ${className}`}
                    onChange={(event) => setQuery(event.target.value)}
                    displayValue={(buyer) =>
                        buyer ? `${buyer.company ? `${buyer.company} - ` : ''}${buyer.name}` : ''
                    }
                    placeholder={placeholder}
                    autoComplete="off"
                />
                <ComboboxButton className="absolute inset-y-0 right-0 flex items-center pr-3">
                    <svg className="h-4 w-4 text-slate-400 hover:text-slate-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                </ComboboxButton>
                {filteredBuyers.length > 0 && (
                    <ComboboxOptions className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-slate-100 bg-white py-1 text-sm shadow-xl ring-1 ring-black/5 focus:outline-none">
                        {filteredBuyers.map((buyer) => (
                            <ComboboxOption
                                key={buyer.id}
                                value={buyer}
                                className={({ focus }) =>
                                    `relative cursor-pointer select-none px-4 py-2.5 transition-colors ${
                                        focus ? 'bg-indigo-50 text-indigo-900 font-medium' : 'text-slate-700'
                                    }`
                                }
                            >
                                <div className="font-semibold text-slate-900">{buyer.company || '-'}</div>
                                <div className="text-xs text-slate-500">CP: {buyer.name} {buyer.phone ? `· ${buyer.phone}` : ''}</div>
                            </ComboboxOption>
                        ))}
                    </ComboboxOptions>
                )}
            </div>
        </Combobox>
    );
}
