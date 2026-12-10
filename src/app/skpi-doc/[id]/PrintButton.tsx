'use client';

import { Printer, Download } from 'lucide-react';

export default function PrintButton() {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handlePrint}
        className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg shadow-2xs transition active:scale-95"
      >
        <Printer className="w-3.5 h-3.5" />
        Cetak Dokumen
      </button>
      <button
        onClick={handlePrint}
        className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg shadow-2xs transition active:scale-95"
      >
        <Download className="w-3.5 h-3.5" />
        Simpan / Unduh PDF
      </button>
    </div>
  );
}
