import { useEffect, useState } from "react";
import { apiGet } from "../lib/api.js";
import { inr } from "../lib/currency.js";

export default function Codes() {
  const [codes, setCodes] = useState([]);
  useEffect(() => {
    (async () => {
      try {
        setCodes(await apiGet("/codes"));
      } catch {}
    })();
  }, []);
  return (
    <div>
      <h1 className="text-xl md:text-2xl font-semibold mb-4">My Codes</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {codes.map((c) => (
          <div key={c.id} className="bg-white border rounded p-4 shadow-sm">
            <div className="mb-3 pb-3 border-b">
              <div className="text-lg font-semibold mb-1">
                {c.voucherType?.name || "Voucher"}
              </div>
              {c.voucherType && (
                <div className="text-base font-semibold text-green-700">
                  {inr(c.voucherType.price)}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">Code:</span>
                <div className="font-mono text-sm font-semibold bg-gray-100 px-2 py-1 rounded">
                  {c.code}
                </div>
              </div>
              <div className="text-xs text-gray-500 space-y-1">
                <div>
                  Issued: {new Date(c.issuedAt).toLocaleString("en-IN")}
                </div>
                {c.voucherType?.expiryDate && (
                  <div className="flex items-center gap-1">
                    <span>Expires:</span>
                    <span
                      className={`font-semibold ${
                        new Date(c.voucherType.expiryDate) < new Date()
                          ? "text-red-600"
                          : "text-gray-700"
                      }`}
                    >
                      {new Date(c.voucherType.expiryDate).toLocaleDateString(
                        "en-IN"
                      )}
                    </span>
                    {new Date(c.voucherType.expiryDate) < new Date() && (
                      <span className="text-red-600 text-xs">(Expired)</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      {codes.length === 0 && (
        <div className="text-center text-gray-500 py-8">No codes yet</div>
      )}
    </div>
  );
}
