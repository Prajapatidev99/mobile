import { useEffect, useState } from "react";
import { Booking } from "../types";
import { Loader2, MessageCircle } from "lucide-react";

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);

  const login = () => {
    // In a real app, you would validate this via an API
    if (password === "admin123") {
      setIsAuthenticated(true);
      fetchBookings();
    } else {
      alert("Invalid password");
    }
  };

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/bookings", {
        headers: { "Authorization": "Bearer admin-secret-key" } // Naive auth for demo
      });
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": "Bearer admin-secret-key"
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchBookings();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 max-w-md w-full">
          <h2 className="text-2xl font-bold mb-6 text-center text-gray-900">Admin Login</h2>
          <input 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 mb-4 focus:ring-2 focus:ring-blue-600 outline-none"
            placeholder="Password (admin123)"
          />
          <button 
            onClick={login}
            className="w-full bg-gray-900 text-white rounded-xl py-3 font-medium hover:bg-black transition-colors"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <button 
            onClick={() => setIsAuthenticated(false)}
            className="text-gray-500 hover:text-gray-900"
          >
            Logout
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center p-20">
            <Loader2 className="animate-spin text-blue-600" size={40} />
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm">
                    <th className="p-4 font-medium">Date</th>
                    <th className="p-4 font-medium">Customer</th>
                    <th className="p-4 font-medium">Device & Issue</th>
                    <th className="p-4 font-medium">Time Slot</th>
                    <th className="p-4 font-medium">Payment Method</th>
                    <th className="p-4 font-medium">Status</th>
                    <th className="p-4 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                      <td className="p-4 text-sm whitespace-nowrap">
                        {new Date(b.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        <div className="font-medium text-gray-900">{b.name}</div>
                        <div className="text-sm text-gray-500">{b.mobile}</div>
                        <div className="text-xs text-gray-400 mt-1 truncate max-w-[200px]" title={b.address}>
                          {b.address}
                        </div>
                        <a 
                          href={`https://wa.me/91${b.mobile}?text=${encodeURIComponent(`Hello ${b.name}, your repair booking for ${b.brand} ${b.model} is now ${b.status.toUpperCase()}. You can track or leave a review at https://${window.location.host}/status`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 text-xs font-bold"
                        >
                          <MessageCircle size={14} /> Send WhatsApp Alert
                        </a>
                      </td>
                      <td className="p-4">
                        <div className="font-medium text-gray-900">{b.brand} {b.model}</div>
                        <div className="text-sm text-red-500">{b.issue}</div>
                      </td>
                      <td className="p-4 text-sm">{b.timeSlot}</td>
                      <td className="p-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                          {b.paymentMethod || 'N/A'}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          b.status === 'completed' ? 'bg-green-100 text-green-700' :
                          b.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                          b.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {b.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-4">
                        <select 
                          value={b.status}
                          onChange={(e) => updateStatus(b.id, e.target.value)}
                          className="text-sm border border-gray-200 rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-blue-600 bg-white"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirm</option>
                          <option value="completed">Complete</option>
                          <option value="cancelled">Cancel</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                  {bookings.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-gray-500">
                        No bookings found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
