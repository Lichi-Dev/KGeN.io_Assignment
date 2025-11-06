import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../lib/api.js";
import { inr } from "../lib/currency.js";

export default function Wallet() {
  const [balance, setBalance] = useState(0);
  const [amount, setAmount] = useState("");
  const [history, setHistory] = useState([]);

  async function load() {
    try {
      setBalance((await apiGet("/wallet/balance")).walletBalance);
    } catch {}
    try {
      setHistory(await apiGet("/wallet/history"));
    } catch {}
  }
  useEffect(() => {
    load();
  }, []);

  async function topup() {
    const a = Number(amount);
    if (!a || a <= 0) return;
    await apiPost("/wallet/topup", { amount: a });
    setAmount("");
    await load();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl md:text-2xl font-semibold">Wallet</h1>
      <div className="p-4 md:p-6 bg-white rounded shadow">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="text-lg md:text-xl">
            Balance:{" "}
            <span className="font-semibold text-green-700">{inr(balance)}</span>
          </div>
          <div className="flex-1 flex flex-col sm:flex-row gap-2">
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Top-up amount"
              className="flex-1 border border-gray-300 p-2 md:p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={topup}
              className="px-4 py-2 md:py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Top up
            </button>
          </div>
        </div>
      </div>
      <div>
        <div className="font-medium mb-2 text-lg">Recent Transactions</div>
        <div className="space-y-2">
          {history.map((h) => (
            <div
              key={h._id}
              className="p-3 md:p-4 bg-white rounded border shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="font-medium text-base">{h.type}</div>
                <div className="flex items-center gap-4">
                  <div className="font-semibold text-lg">{inr(h.amount)}</div>
                  <div className="text-gray-600 text-xs md:text-sm">
                    {new Date(h.createdAt).toLocaleString("en-IN")}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {history.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              No transactions yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
