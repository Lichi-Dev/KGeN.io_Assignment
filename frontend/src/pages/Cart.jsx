import { useEffect, useMemo, useState } from "react";
import { apiGet, apiPost } from "../lib/api.js";
import { inr } from "../lib/currency.js";

export default function Cart() {
  const [cart, setCart] = useState({});
  const [vouchers, setVouchers] = useState([]);
  const [result, setResult] = useState(null);

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem("cart") || "{}"));
  }, []);

  useEffect(() => {
    apiGet("/vouchers")
      .then(setVouchers)
      .catch(() => {});
  }, []);

  const voucherMap = useMemo(
    () => Object.fromEntries(vouchers.map((v) => [v._id, v])),
    [vouchers]
  );
  const items = useMemo(
    () =>
      Object.entries(cart).map(([id, qty]) => ({
        id,
        qty,
        meta: voucherMap[id],
      })),
    [cart, voucherMap]
  );
  const total = items.reduce(
    (s, it) => s + (it.meta ? it.meta.price * it.qty : 0),
    0
  );

  function update(id, qty) {
    const next = { ...cart, [id]: Math.max(0, qty) };
    if (next[id] === 0) delete next[id];
    setCart(next);
    localStorage.setItem("cart", JSON.stringify(next));
  }

  async function checkout() {
    if (items.length === 0) {
      setResult({ error: "Your cart is empty. Add items to checkout." });
      return;
    }
    const orderItems = Object.entries(cart).map(
      ([voucherTypeId, quantity]) => ({
        voucherTypeId,
        quantity,
      })
    );
    try {
      const order = await apiPost("/orders", { items: orderItems });
      setResult(order);
      localStorage.removeItem("cart");
      setCart({});
    } catch (e) {
      setResult({ error: e.message || "Checkout failed. Please try again." });
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl md:text-2xl font-semibold">Cart</h1>
      <div className="space-y-2">
        {items.length === 0 && (
          <div className="text-center text-gray-600 py-8">Cart is empty.</div>
        )}
        {items.map((it) => (
          <div
            key={it.id}
            className="bg-white border rounded p-3 md:p-4 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex-1">
                <div className="font-medium text-base">
                  {it.meta ? it.meta.name : it.id}
                </div>
                {it.meta && (
                  <div className="text-xs text-gray-600 mt-1">
                    {inr(it.meta.price)} each
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-end gap-1">
                  <label className="text-xs text-gray-500">Quantity</label>
                  <input
                    type="number"
                    value={it.qty}
                    onChange={(e) => update(it.id, Number(e.target.value))}
                    className="w-20 md:w-24 border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="0"
                  />
                </div>
                <div className="flex flex-col items-end">
                  <div className="text-xs text-gray-500">Total</div>
                  <div className="text-lg font-semibold text-green-700">
                    {inr((it.meta?.price || 0) * it.qty)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {items.length > 0 && (
        <div className="mt-4 p-4 bg-white rounded shadow flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="text-xl md:text-2xl font-semibold">
            Total: <span className="text-green-700">{inr(total)}</span>
          </div>
          <button
            onClick={checkout}
            className="w-full sm:w-auto px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
          >
            Checkout
          </button>
        </div>
      )}
      {result && (
        <div
          className={`mt-4 border rounded p-4 ${
            result.error
              ? "bg-red-50 border-red-200"
              : result.status === "SUCCESS"
              ? "bg-green-50 border-green-200"
              : result.status === "PARTIAL_SUCCESS"
              ? "bg-yellow-50 border-yellow-200"
              : "bg-white"
          }`}
        >
          {result.error ? (
            <>
              <div className="font-semibold mb-2 text-red-700">
                Checkout Failed
              </div>
              <div className="text-sm text-red-600">{result.error}</div>
            </>
          ) : (
            <>
              <div className="font-semibold mb-2">
                Order{" "}
                {result.status === "SUCCESS"
                  ? "Successful"
                  : result.status === "PARTIAL_SUCCESS"
                  ? "Partially Successful"
                  : "Failed"}
              </div>
              <div className="text-sm space-y-1">
                <div>
                  <span className="font-medium">Status:</span>{" "}
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold ${
                      result.status === "SUCCESS"
                        ? "bg-green-100 text-green-800"
                        : result.status === "PARTIAL_SUCCESS"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {result.status}
                  </span>
                </div>
                <div>
                  <span className="font-medium">Charged:</span>{" "}
                  {inr(result.totalCharged || 0)}
                  {result.totalRefunded > 0 && (
                    <>
                      {" "}
                      · <span className="font-medium">Refunded:</span>{" "}
                      {inr(result.totalRefunded)}
                    </>
                  )}
                </div>
                {result.status === "SUCCESS" && (
                  <div className="text-green-700 mt-2">
                    ✓ Your voucher codes are available in "My Codes" section
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
