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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <header className="border-b bg-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="font-semibold">FlashFlow</Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {user ? `Hi, ${user.username}` : ""}
            </span>
            <button
              onClick={onLogout}
              className="px-3 py-1.5 rounded-md border hover:bg-accent hover:text-accent-foreground text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        <section>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            View your study stats and manage your decks.
          </p>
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
            <h2 className="text-xl font-semibold">Your Decks</h2>
            <Link
              href="#"
              className="px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-sm hover:bg-primary/90"
              onClick={(e) => e.preventDefault()}
              aria-disabled
            >
              New Deck (coming soon)
            </Link>
          </div>

          {decksQuery.isLoading ? (
            <div className="text-muted-foreground">Loading decks…</div>
          ) : decksQuery.data && decksQuery.data.length > 0 ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {decksQuery.data.map((deck) => (
                <li
                  key={deck.id}
                  className="rounded-lg border p-4 bg-card text-card-foreground hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium">{deck.name}</h3>
                    <span className="text-xs text-muted-foreground">
                      {new Date(deck.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {deck.description || "No description"}
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{deck.card_count} cards</span>
                    <button
                      className="px-2 py-1 rounded border text-xs hover:bg-accent hover:text-accent-foreground"
                      disabled
                    >
                      Open (soon)
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-md border p-6 text-center text-muted-foreground">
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
    <div className="rounded-lg border p-4 bg-card text-card-foreground">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="mt-2 text-2xl font-semibold">
        {loading ? <span className="text-muted-foreground">…</span> : value}
      </div>
    </div>
  );
}
