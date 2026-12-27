// components/Modal.tsx
import React from "react";

export default function Modal({ children, open, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl relative w-[900px] max-w-[95vw] max-h-[90vh] overflow-auto">
        {/* Close button */}
        <button
          className="absolute top-2 right-2 text-gray-500 hover:text-black"
          onClick={onClose}
        >
          ✕
        </button>

        {/* Modal content */}
        <div className="p-0">{children}</div>
      </div>
    </div>
  );
}
