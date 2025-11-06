import { useEffect, useState } from "react";
import { apiGet } from "../lib/api.js";
import { inr } from "../lib/currency.js";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    (async () => {
      try {
        setOrders(await apiGet("/orders"));
      } catch {}
    })();
  }, []);
  return (
    <div className="w-full">
      <h1 className="text-xl md:text-2xl font-semibold mb-4">Orders</h1>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {orders.map((o) => (
          <div key={o._id} className="bg-white rounded shadow p-4">
            <div className="flex justify-between items-start mb-2">
              <div>
                <div className="text-xs text-gray-500">Order ID</div>
                <div className="text-xs font-mono font-semibold">
                  {String(o._id).slice(-8)}
                </div>
              </div>
              <span
                className={`px-2 py-1 rounded text-xs font-semibold ${
                  o.status === "SUCCESS"
                    ? "bg-green-100 text-green-800"
                    : o.status === "PARTIAL_SUCCESS"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {o.status}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <div className="text-xs text-gray-500">Items</div>
                <div className="font-medium">
                  {o.items?.length || 0} item(s)
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Date</div>
                <div className="font-medium">
                  {new Date(o.createdAt).toLocaleDateString("en-IN")}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Charged</div>
                <div className="font-semibold text-green-700">
                  {inr(o.totalCharged || 0)}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Refunded</div>
                <div className="font-semibold">{inr(o.totalRefunded || 0)}</div>
              </div>
            </div>
          </div>
        ))}
        {orders.length === 0 && (
          <div className="p-8 text-center text-gray-500">No orders yet</div>
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700">
                Order ID
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700">
                Status
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700">
                Items
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700">
                Charged
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700">
                Refunded
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700">
                Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((o) => (
              <tr key={o._id} className="hover:bg-gray-50">
                <td className="px-4 py-2 text-xs font-mono">
                  {String(o._id).slice(-8)}
                </td>
                <td className="px-4 py-2">
                  <span
                    className={`px-2 py-1 rounded text-xs font-semibold ${
                      o.status === "SUCCESS"
                        ? "bg-green-100 text-green-800"
                        : o.status === "PARTIAL_SUCCESS"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {o.status}
                  </span>
                </td>
                <td className="px-4 py-2 text-xs">
                  {o.items?.length || 0} item(s)
                </td>
                <td className="px-4 py-2 text-sm font-semibold">
                  {inr(o.totalCharged || 0)}
                </td>
                <td className="px-4 py-2 text-sm">
                  {inr(o.totalRefunded || 0)}
                </td>
                <td className="px-4 py-2 text-xs text-gray-600">
                  {new Date(o.createdAt).toLocaleDateString("en-IN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <div className="p-8 text-center text-gray-500">No orders yet</div>
        )}
      </div>
    </div>
  );
}
