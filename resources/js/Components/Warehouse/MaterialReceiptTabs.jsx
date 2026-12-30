import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { IconDocument, IconPlus, IconTruck } from '@/Components/UI/Icons';

export default function MaterialReceiptTabs() {
    const { url } = usePage();

    const tabs = [
        {
            name: 'Daftar & Sisa PO Supplier',
            href: route('warehouse.outgoing-orders.index'),
            active: route().current('warehouse.outgoing-orders.index'),
            icon: IconTruck,
            description: 'Daftar PO Supplier & Sisa Qty Belum Diterima'
        },
        {
            name: 'Form Terima PO',
            href: route('warehouse.material-receipts.create-po-keluar'),
            active: route().current('warehouse.material-receipts.create-po-keluar'),
            icon: IconDocument,
            description: 'Form Input Penerimaan PO Supplier'
        },
        {
            name: 'Input Manual (Tanpa PO)',
            href: route('warehouse.material-receipts.create'),
            active: route().current('warehouse.material-receipts.create'),
            icon: IconPlus,
            description: 'Input bahan baku tanpa dokumen PO'
        }
    ];

    return (
        <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
            {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                    <Link
                        key={tab.name}
                        href={tab.href}
                        className={`
                            flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all
                            ${tab.active
                                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                                : 'bg-white text-slate-500 ring-1 ring-slate-200 hover:ring-indigo-300 hover:text-indigo-600 shadow-sm'
                            }
                        `}
                    >
                        <span className={`flex h-7 w-7 items-center justify-center rounded-full ${tab.active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                            <Icon className="h-4 w-4" />
                        </span>
                        <span>{tab.name}</span>
                    </Link>
                );
            })}
        </div>
    );
}
