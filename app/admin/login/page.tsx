"use client";

import { useState } from "react";
import { useAir } from "@/lib/supabaseClient";
import { Shield, LogIn, Loader2, X } from "lucide-react";
import { animatePresence } from "framer-motion";

export const AdminLoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { signIn } = createClient({
    req: {} as any,
    res: {} as any,
  });

  const handleLogin = async () => {
    setLoading(true);
    setError(null);

    const result = await signIn({
      email,
      password,
    });

    if (result.error) {
      setError(result.error.message || "Login failed");
      setLoading(false);
      return;
    }

    // Check if user is admin
    const { data: profile, error: profileError } = await signIn.supabase
      .from("admin_profiles")
      .select("role, name")
      .eq("id", result.user.id)
      .single();

    if (profileError || profile.role !== "admin") {
      await signIn.supabase.auth.signOut();
      setError("Access denied. Admin role required.");
      setLoading(false);
      return;
    }

    // Redirect to dashboard
    window.location.href = "/admin/dashboard";
  };

  return (
    <min-h-screen className="flex items-center justify-center bg-gray-950 relative overflow-x-hidden">
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-3xl p-8 max-w-md w-full border border-white/5 animation-fade-in">
        <div className="text-center mb-8">
          <Shield className="w-12 h-12 mx-auto mb-4 text-orange-500" />
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-gray-400 mt-2">Secure access code required</p>
        </div>

        <animatePresence>
          {loading ? (
            <div className="space-y-4">
              <Loader2 className="w-6 h-6 mx-auto auto" />
              <p className="text-gray-400">Signing in...</p>
            </div>
          ) : (
            <form onSubmit={e => {
              e.preventDefault();
              handleLogin();
            }} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Email</label>
                <input
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  type="email"
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500 transition-colors"
                  placeholder="admin@anime-voucher.example.com"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">Password</label>
                <input
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  type="password"
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500 transition-colors"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-orange-600 text-black font-bold py-3 rounded-lg transition-colors hover:bg-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-300"
              >
                <span className="relative flex items-center justify-center">
                    {loading ? (
                      <Loader2 className="w-5 h-5 mr-2" />
                    ) : (
                      <LogIn className="w-5 h-5 mr-2" />
                    )}
                  Generate Access
                </span>
              </button>
            </form>
          )}
        </animatePresence>

        {error && (
          <div className="mt-4 text-center text-red-500 text-sm">
            {error}
          </div>
        )}
      </div>
    </min-h-screen>
  );
};