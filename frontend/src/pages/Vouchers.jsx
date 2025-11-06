import { useEffect, useState } from "react";
import { apiGet } from "../lib/api.js";
import { inr } from "../lib/currency.js";

export default function Vouchers() {
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState(() =>
    JSON.parse(localStorage.getItem("cart") || "{}")
  );

  useEffect(() => {
    (async () => {
      try {
        setItems(await apiGet("/vouchers"));
      } catch {}
    })();
  }, []);

  function updateCart(id, delta) {
    const current = cart[id] || 0;
    const next = { ...cart };
    const newQty = Math.max(0, current + delta);
    if (newQty === 0) {
      delete next[id];
    } else {
      next[id] = newQty;
    }
    setCart(next);
    localStorage.setItem("cart", JSON.stringify(next));
  }

  const qty = (id) => cart[id] || 0;

  return (
    <div>
      <h1 className="text-xl md:text-2xl font-semibold mb-4">
        Available Vouchers
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((v) => (
          <div
            key={v._id}
            className="p-4 md:p-5 bg-white rounded shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <div className="font-medium text-base md:text-lg">{v.name}</div>
                {v.stock === 0 && (
                  <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs font-semibold">
                    Out of Stock
                  </span>
                )}
              </div>
              <div className="text-xs md:text-sm text-gray-600">
                <span className="font-semibold text-green-700">
                  {inr(v.price)}
                </span>
                <span className="mx-2">·</span>
                Stock: {v.stock}
                <span className="mx-2">·</span>
                Expires: {new Date(v.expiryDate).toLocaleDateString("en-IN")}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {v.stock === 0 ? (
                <button
                  disabled
                  className="px-4 py-2 bg-gray-300 text-gray-500 rounded-lg cursor-not-allowed text-sm font-medium"
                >
                  Out of Stock
                </button>
              ) : qty(v._id) > 0 ? (
                <>
                  <button
                    onClick={() => updateCart(v._id, -1)}
                    className="w-10 h-10 bg-red-600 text-white rounded-lg flex items-center justify-center font-semibold hover:bg-red-700 transition-colors"
                  >
                    −
                  </button>
                  <span className="w-10 text-center font-semibold text-lg">
                    {qty(v._id)}
                  </span>
                  <button
                    onClick={() => updateCart(v._id, 1)}
                    disabled={qty(v._id) >= v.stock}
                    className="w-10 h-10 bg-green-600 text-white rounded-lg flex items-center justify-center font-semibold disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-green-700 transition-colors"
                  >
                    +
                  </button>
                </>
              ) : (
                <button
                  onClick={() => updateCart(v._id, 1)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Add
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
