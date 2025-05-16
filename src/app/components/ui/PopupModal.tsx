"use client";

import { ReactNode, useEffect, useState } from "react";
import ReactDOM from "react-dom";
import Button from "./Button";

interface PopupModalProps {
  title: string;
  confirmationRequiredText?: string;
  onConfirm?: () => void;
  onClose: () => void;
  confirmLabel?: string;
  children: ReactNode;
}

export default function PopupModal({
  title,
  confirmationRequiredText = "",
  onConfirm,
  onClose,
  confirmLabel = "Confirm",
  children,
}: PopupModalProps) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const [inputValue, setInputValue] = useState("");
  const isMatch = confirmationRequiredText
    ? inputValue === confirmationRequiredText
    : true;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg w-full max-w-md p-6 transform">
        <header className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">{title}</h2>
          <Button variant="icon" onClick={onClose} aria-label="Close">
            &times;
          </Button>
        </header>

        <div className="text-gray-700">{children}</div>

        {confirmationRequiredText && (
          <div className="mt-4">
            <p className="text-sm text-white">
              To confirm, type <strong>{confirmationRequiredText}</strong> below:
            </p>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="mt-2 w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring focus:ring-blue-500"
            />
          </div>
        )}

        <footer className="mt-6 flex justify-end space-x-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={!isMatch}
            className="bg-red-600 text-white hover:bg-red-700 focus:ring-red-500"
          >
            {confirmLabel}
          </Button>
        </footer>
      </div>
    </div>,
    document.body
  );
}
