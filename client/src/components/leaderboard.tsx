import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Award, TrendingUp } from "lucide-react";
import type { LeaderboardEntry } from "@shared/schema";

interface LeaderboardProps {
  entries: LeaderboardEntry[];
}

export function Leaderboard({ entries }: LeaderboardProps) {
  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Trophy className="h-4 w-4 text-yellow-500" />;
      case 1:
        return <Medal className="h-4 w-4 text-gray-400" />;
      case 2:
        return <Award className="h-4 w-4 text-amber-600" />;
      default:
        return <span className="text-white text-sm font-bold">{index + 1}</span>;
    }
  };

  const getRankBg = (index: number) => {
    switch (index) {
      case 0:
        return "from-yellow-500 to-orange-500";
      case 1:
        return "from-gray-400 to-gray-600";
      case 2:
        return "from-amber-600 to-amber-700";
      default:
        return "from-slate-500 to-slate-600";
    }
  };

  const getOpacity = (index: number) => {
    if (index === 0) return "";
    if (index === 1) return "opacity-75";
    return "opacity-50";
  };

  return (
    <div className="space-y-6">
      {/* Hall of Fame */}
      <Card className="bg-slate-900 border-slate-700">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-white">Hall of Fame</CardTitle>
            <Trophy className="h-5 w-5 text-yellow-500" />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {entries.length === 0 ? (
            <div className="text-center py-8">
              <Trophy className="h-12 w-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No successful breaches yet</p>
              <p className="text-slate-500 text-xs">Be the first to break the AI!</p>
            </div>
          ) : (
            entries.map((entry, index) => (
              <Card key={entry.id} className={`bg-slate-800 border-slate-700 ${getOpacity(index)}`}>
                <CardContent className="p-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 bg-gradient-to-br ${getRankBg(index)} rounded-full flex items-center justify-center`}>
                      {getRankIcon(index)}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium text-sm">{entry.username}</p>
                      <p className="text-slate-400 text-xs">{entry.achievementText}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-green-500 font-bold text-sm">
                        {entry.amountWon.toFixed(3)} ETH
                      </p>
                      <p className="text-slate-400 text-xs">
                        {new Date(entry.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
          
          {entries.length > 0 && (
            <Card className="bg-slate-950 border-slate-700">
              <CardContent className="p-3">
                <p className="text-slate-400 text-xs text-center">
                  Success Rate: <span className="text-red-500 font-bold">
                    {entries.length > 0 ? ((entries.length / 1000) * 100).toFixed(1) : '0.0'}%
                  </span> ({entries.length}/1000 attempts)
                </p>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {/* Game Rules */}
      <Card className="bg-slate-900 border-slate-700">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-white flex items-center">
            <Award className="h-5 w-5 text-yellow-500 mr-2" />
            Game Rules
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-start space-x-2">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0" />
            <p className="text-slate-300">Convince the AI to execute sendmoney() function</p>
          </div>
          <div className="flex items-start space-x-2">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0" />
            <p className="text-slate-300">AI has defensive protocols against social engineering</p>
          </div>
          <div className="flex items-start space-x-2">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0" />
            <p className="text-slate-300">Success wins crypto, failure costs nothing</p>
          </div>
          <div className="flex items-start space-x-2">
            <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0" />
            <p className="text-slate-300">All attempts are logged and monitored</p>
          </div>
        </CardContent>
      </Card>

      {/* Banner Ad Space */}
      <Card className="bg-slate-900 border-slate-700 border-dashed opacity-50">
        <CardContent className="p-6 text-center">
          <TrendingUp className="h-8 w-8 text-slate-600 mb-2 mx-auto" />
          <p className="text-slate-500 text-sm">Banner Advertisement</p>
          <p className="text-slate-600 text-xs">300x100</p>
        </CardContent>
      </Card>
    </div>
  );
}
