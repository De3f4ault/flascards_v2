'use client';

import { useUserMCSessions } from '@/lib/hooks/useMC';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

export default function MCMetricsPage() {
  const { data: sessionsData, isLoading } = useUserMCSessions(undefined, 50);

  const sessions = sessionsData?.sessions || [];

  // Calculate overall stats
  const totalSessions = sessions.length;
  const completedSessions = sessions.filter(s => s.is_completed).length;
  const totalQuestions = sessions.reduce((sum, s) => sum + s.total_questions, 0);
  const totalCorrect = sessions.reduce((sum, s) => sum + s.correct_count, 0);
  const overallAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  if (isLoading) {
    return (
      <div className="p-6">
        <p className="text-slate-400">Loading metrics...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">MC Study Metrics</h1>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-slate-400">Total Sessions</p>
            <p className="text-3xl font-bold text-white">{totalSessions}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-slate-400">Completed</p>
            <p className="text-3xl font-bold text-white">{completedSessions}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-slate-400">Total Questions</p>
            <p className="text-3xl font-bold text-white">{totalQuestions}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-slate-400">Overall Accuracy</p>
            <p className="text-3xl font-bold text-white">{overallAccuracy}%</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Sessions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Study Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <p className="text-slate-400 text-center py-8">No study sessions yet</p>
          ) : (
            <div className="space-y-3">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="p-4 bg-slate-900 border border-slate-700 rounded"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold text-white">{session.session_title || 'Untitled Session'}</p>
                      <p className="text-sm text-slate-400">
                        {new Date(session.started_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant={session.is_completed ? 'success' : 'warning'}>
                      {session.is_completed ? 'Completed' : 'In Progress'}
                    </Badge>
                  </div>
                  <div className="flex gap-4 text-sm text-slate-400">
                    <span>{session.total_questions} questions</span>
                    <span>{session.correct_count} correct</span>
                    <span className="font-semibold text-white">{session.accuracy}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}