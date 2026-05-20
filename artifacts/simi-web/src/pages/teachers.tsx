import { Trophy, Medal, Crown, BookOpen } from "lucide-react";
import { useSimiTeachers } from "@/hooks/use-simi";

interface Teacher {
  rank: number;
  name: string;
  count: number;
}

function parseTeachers(message: string): Teacher[] {
  const lines = message.split("\n").filter(Boolean).slice(1);
  return lines.map((line, i) => {
    const match = line.match(/^\d+\.\s+(.+):\s+(\d+)/);
    if (match) {
      return { rank: i + 1, name: match[1].trim(), count: parseInt(match[2], 10) };
    }
    return { rank: i + 1, name: line, count: 0 };
  });
}

function RankIcon({ rank }: { rank: number }) {
  if (rank === 1) return <Crown className="h-5 w-5 text-yellow-500" />;
  if (rank === 2) return <Medal className="h-5 w-5 text-slate-400" />;
  if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />;
  return <span className="text-sm font-bold text-muted-foreground w-5 text-center">{rank}</span>;
}

export default function Teachers() {
  const { data, isLoading } = useSimiTeachers();

  const message = data?.message ?? "";
  const isEmpty = message.includes("কেউ শেখায়নি") || message.includes("এখনো");
  const teachers = isEmpty ? [] : parseTeachers(message);

  const topThree = teachers.slice(0, 3);
  const rest = teachers.slice(3);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-4">
          <Trophy className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Teacher Leaderboard</h1>
        <p className="text-muted-foreground">কে সবচেয়ে বেশি Beby Bot কে শিখিয়েছে?</p>
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 rounded-2xl bg-muted animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && isEmpty && (
        <div className="rounded-2xl border border-dashed border-border py-20 text-center text-muted-foreground">
          <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="text-lg font-medium mb-1">এখনো কোনো teacher নেই</p>
          <p className="text-sm">প্রথম teacher হও — bot কে কিছু শেখাও!</p>
        </div>
      )}

      {!isLoading && teachers.length > 0 && (
        <div className="space-y-4">
          {/* Top 3 podium */}
          {topThree.length > 0 && (
            <div className="grid grid-cols-3 gap-3 mb-8">
              {[
                topThree[1],
                topThree[0],
                topThree[2],
              ].map((t, i) => {
                if (!t) return <div key={i} />;
                const visualRank = i === 1 ? 1 : i === 0 ? 2 : 3;
                const heights = ["h-36", "h-44", "h-32"];
                const bgColors = [
                  "bg-slate-100 dark:bg-slate-800",
                  "bg-yellow-50 dark:bg-yellow-900/30 border-yellow-300/50",
                  "bg-amber-50 dark:bg-amber-900/20",
                ];
                return (
                  <div
                    key={t.rank}
                    className={`flex flex-col items-center justify-end rounded-2xl border border-border ${bgColors[i]} ${heights[i]} p-4 transition-all duration-200`}
                    data-testid={`podium-${visualRank}`}
                  >
                    <RankIcon rank={visualRank} />
                    <div className="mt-2 font-bold text-sm text-center line-clamp-1">{t.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{t.count} শিক্ষা</div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full ranked list */}
          <div className="space-y-2">
            {teachers.map((teacher) => (
              <div
                key={teacher.rank}
                className={`flex items-center gap-4 rounded-xl border px-4 py-3.5 transition-all ${
                  teacher.rank <= 3
                    ? "border-primary/20 bg-primary/5"
                    : "border-border bg-card hover:border-primary/20"
                }`}
                data-testid={`teacher-row-${teacher.rank}`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center">
                  <RankIcon rank={teacher.rank} />
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted font-bold text-sm">
                  {teacher.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{teacher.name}</p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-primary">{teacher.count}</span>
                  <span className="text-xs text-muted-foreground ml-1">টি</span>
                </div>
                <div className="w-24 hidden sm:block">
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{
                        width: `${teachers[0] ? Math.round((teacher.count / teachers[0].count) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
