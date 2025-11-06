import { useEffect, useState } from "react";
import { apiGet } from "../lib/api.js";
import { inr } from "../lib/currency.js";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await apiGet("/auth/me");
        setProfile(data);
      } catch (e) {
        console.error("Failed to load profile", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-8 text-gray-500">Loading profile...</div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-8 text-red-500">
        Failed to load profile
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl md:text-2xl font-semibold">My Profile</h1>
      <div className="bg-white rounded shadow p-6 space-y-4">
        <div>
          <div className="text-sm text-gray-600 mb-1">Username</div>
          <div className="text-lg font-semibold">{profile.username}</div>
        </div>
        <div>
          <div className="text-sm text-gray-600 mb-1">Wallet Balance</div>
          <div className="text-lg font-semibold text-green-700">
            {inr(profile.walletBalance || 0)}
          </div>
        </div>
        <div>
          <div className="text-sm text-gray-600 mb-1">Member Since</div>
          <div className="text-base">
            {new Date(profile.createdAt).toLocaleDateString("en-IN", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
