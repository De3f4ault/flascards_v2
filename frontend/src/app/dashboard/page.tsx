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

  if (isLoadingAuth) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-slate-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400">View your study stats and manage your decks</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
      </div>

      {/* Decks Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Your Decks</h2>
          <Link
            href="/dashboard/decks/new"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            New Deck
          </Link>
        </div>

        {decksQuery.isLoading ? (
          <div className="text-slate-400">Loading decks…</div>
        ) : decksQuery.data && decksQuery.data.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {decksQuery.data.map((deck) => (
              <div
                key={deck.id}
                className="p-4 bg-slate-800 border border-slate-700 rounded hover:border-slate-600"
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
                  <Link
                    href={`/dashboard/decks/id?id=${deck.id}`}
                    className="px-3 py-1 bg-slate-700 text-white rounded hover:bg-slate-600"
                  >
                    Open
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 bg-slate-800 border border-slate-700 rounded text-center">
            <p className="text-slate-400 mb-4">You have no decks yet</p>
            <Link
              href="/dashboard/decks/new"
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Create Your First Deck
            </Link>
          </div>
        )}
      </div>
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
    <div className="p-4 bg-slate-800 border border-slate-700 rounded">
      <div className="text-sm text-slate-400">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-white">
        {loading ? <span className="text-slate-500">…</span> : value}
      </div>
    </div>
  );
}