"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QrCodeBoxProps {
  value: string;
  size?: number;
  label?: string;
  className?: string;
}

export default function QrCodeBox({
  value,
  size = 96,
  label,
  className = "",
}: QrCodeBoxProps) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    if (!value) return;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      color: {
        dark: "#1e1b4b",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch((err) => {
        console.error("QR generation error:", err);
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  return (
    <div className={`inline-flex flex-col items-center gap-1 ${className}`}>
      <div
        className="border border-slate-300 bg-white p-1 rounded flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={label || "QR Code"}
            className="w-full h-full object-contain"
          />
        ) : (
          <span className="text-[9px] text-slate-400">QR...</span>
        )}
      </div>
      {label && (
        <span className="text-[9px] font-semibold text-slate-500 text-center leading-tight">
          {label}
        </span>
      )}
    </div>
  );
}
