"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/stores/auth.store";
import * as authApi from "@/lib/api/auth";
import { decksApi } from "@/lib/api/decks";
import type { DeckSummary } from "@/lib/types/deck.types";

export default function DashboardPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoadingAuth = useAuthStore((s) => s.isLoading);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    if (!isLoadingAuth && !isAuthenticated) {
      router.replace("/auth/login");
    }
  }, [isAuthenticated, isLoadingAuth, router]);

  const statsQuery = useQuery({
    queryKey: ["user-stats"],
    queryFn: authApi.getUserStats,
    enabled: isAuthenticated,
  });

  const decksQuery = useQuery({
    queryKey: ["decks", { page: 1 }],
    queryFn: async () => {
      const res = await decksApi.list({ page: 1, per_page: 20 });
      return res.items as DeckSummary[];
    },
    enabled: isAuthenticated,
  });

  const onLogout = async () => {
    try {
      await authApi.logout();
    } finally {
      logout();
      router.replace("/auth/login");
    }
  };

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-slate-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="border-b border-slate-700 bg-slate-800">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="font-semibold text-white">FlashFlow</Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400">
              {user ? `Hi, ${user.username}` : ""}
            </span>
            <button
              onClick={onLogout}
              className="px-3 py-1.5 rounded border border-slate-700 hover:bg-slate-700 text-sm text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        <section>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400">View your study stats and manage your decks.</p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Decks"
            value={statsQuery.data?.total_decks ?? "—"}
            loading={statsQuery.isLoading}
          />
          <StatCard
            label="Total Cards"
            value={statsQuery.data?.total_cards ?? "—"}
            loading={statsQuery.isLoading}
          />
          <StatCard
            label="AI Enabled"
            value={statsQuery.data?.ai_enabled ? "Yes" : "No"}
            loading={statsQuery.isLoading}
          />
          <StatCard
            label="Account Age (days)"
            value={statsQuery.data?.account_age_days ?? "—"}
            loading={statsQuery.isLoading}
          />
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Your Decks</h2>
            <Link
              href="#"
              className="px-3 py-1.5 rounded bg-blue-600 text-white text-sm hover:bg-blue-700"
              onClick={(e) => e.preventDefault()}
            >
              New Deck (coming soon)
            </Link>
          </div>

          {decksQuery.isLoading ? (
            <div className="text-slate-400">Loading decks…</div>
          ) : decksQuery.data && decksQuery.data.length > 0 ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {decksQuery.data.map((deck) => (
                <li
                  key={deck.id}
                  className="rounded border border-slate-700 p-4 bg-slate-800 hover:border-slate-600"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-white">{deck.name}</h3>
                    <span className="text-xs text-slate-400">
                      {new Date(deck.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400 line-clamp-2 mb-3">
                    {deck.description || "No description"}
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">{deck.card_count} cards</span>
                    <button
                      className="px-2 py-1 rounded border border-slate-700 text-xs text-white hover:bg-slate-700"
                      disabled
                    >
                      Open (soon)
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded border border-slate-700 p-6 text-center text-slate-400 bg-slate-800">
              You have no decks yet. Create one to get started.
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  loading,
}: {
  label: string;
  value: string | number;
  loading?: boolean;
}) {
  return (
    <div className="rounded border border-slate-700 p-4 bg-slate-800">
      <div className="text-sm text-slate-400">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-white">
        {loading ? <span className="text-slate-500">…</span> : value}
      </div>
    </div>
  );
}