'use client';

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-[10px] bg-forest px-4 py-2.5 font-body text-[13.5px] font-semibold text-white hover:bg-forest-dark transition-colors"
    >
      Print or save as PDF
    </button>
  );
}
