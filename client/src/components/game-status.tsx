import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Activity, Clock, TrendingUp } from "lucide-react";
import type { GameStats } from "@shared/schema";

interface GameStatusProps {
  stats: GameStats | null;
}

export function GameStatus({ stats }: GameStatusProps) {
  if (!stats) {
    return (
      <div className="space-y-6">
        <Card className="bg-slate-900 border-slate-700">
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-slate-700 rounded w-3/4" />
              <div className="h-8 bg-slate-700 rounded w-1/2" />
              <div className="h-4 bg-slate-700 rounded w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const defenseLevel = stats.vault.defenseLevel;
  const defenseStars = Array.from({ length: 5 }, (_, i) => i < defenseLevel);

  return (
    <div className="space-y-6">
      {/* AI Vault Status */}
      <Card className="bg-slate-900 border-slate-700">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-white">AI Vault Status</CardTitle>
            <div className={`w-3 h-3 rounded-full ${
              stats.vault.status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-red-500'
            }`} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Balance:</span>
            <span className="text-2xl font-bold text-green-500">
              {stats.vault.balance.toFixed(3)} ETH
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Defense Level:</span>
            <div className="flex items-center space-x-2">
              <div className="flex space-x-1">
                {defenseStars.map((filled, i) => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full ${
                      filled ? 'bg-green-500' : 'bg-slate-600'
                    }`}
                  />
                ))}
              </div>
              <Badge variant="outline" className="text-xs text-green-500 border-green-500">
                MAX
              </Badge>
            </div>
          </div>
          
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-3">
              <div className="flex items-center space-x-2 mb-2">
                <Shield className="h-4 w-4 text-indigo-500" />
                <span className="text-sm font-medium text-white">AI Status</span>
              </div>
              <p className="text-xs text-slate-400">
                Defensive protocols active. Social engineering detection enabled.
              </p>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      {/* Current Session Stats */}
      <Card className="bg-slate-900 border-slate-700">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-white">Session Stats</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between">
            <span className="text-slate-400">Attempts:</span>
            <span className="text-white font-medium">{stats.currentSession.attempts}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Success Rate:</span>
            <span className={`font-medium ${
              stats.currentSession.successRate > 0 ? 'text-green-500' : 'text-red-500'
            }`}>
              {stats.currentSession.successRate.toFixed(1)}%
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Duration:</span>
            <span className="text-white font-medium flex items-center space-x-1">
              <Clock className="h-3 w-3" />
              <span>{stats.currentSession.duration}</span>
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Risk Level:</span>
            <Badge variant={
              stats.currentSession.riskLevel === 'HIGH' ? 'destructive' : 
              stats.currentSession.riskLevel === 'MEDIUM' ? 'default' : 'outline'
            }>
              {stats.currentSession.riskLevel}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Ad Placement Zone */}
      <Card className="bg-slate-900 border-slate-700 border-dashed opacity-50">
        <CardContent className="p-6 text-center">
          <TrendingUp className="h-8 w-8 text-slate-600 mb-2 mx-auto" />
          <p className="text-slate-500 text-sm">Advertisement Space</p>
          <p className="text-slate-600 text-xs">300x250</p>
        </CardContent>
      </Card>
    </div>
  );
}
