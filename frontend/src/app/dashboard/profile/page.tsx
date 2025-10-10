'use client';

import { User, Mail, Calendar } from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth.store';
import { Button } from '@/components/ui/button';

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Profile</h1>

        <div className="bg-slate-800 rounded-lg border border-slate-700 p-8">
          <div className="flex items-center gap-6 mb-8">
            <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">
                {user?.username || 'User'}
              </h2>
              <p className="text-slate-400">FlashFlow User</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-slate-300">
              <Mail className="w-5 h-5 text-slate-400" />
              <span>{user?.email || 'email@example.com'}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-300">
              <Calendar className="w-5 h-5 text-slate-400" />
              <span>Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</span>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-slate-700">
            <Button variant="destructive">
              Logout
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}