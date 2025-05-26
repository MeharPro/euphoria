import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Shield, Vault, Users } from "lucide-react";
import type { GameStats } from "@shared/schema";

interface SecurityMetricsProps {
  stats: GameStats | null;
}

export function SecurityMetrics({ stats }: SecurityMetricsProps) {
  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="bg-slate-900 border-slate-700">
            <CardContent className="p-6">
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-slate-700 rounded w-1/2" />
                <div className="h-8 bg-slate-700 rounded w-3/4" />
                <div className="h-3 bg-slate-700 rounded w-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const metrics = [
    {
      title: "Total Attempts",
      value: stats.metrics.totalAttempts.toLocaleString(),
      change: "+12% this week",
      icon: TrendingUp,
      iconBg: "bg-indigo-500/20",
      iconColor: "text-indigo-500"
    },
    {
      title: "AI Defense Rate",
      value: `${stats.metrics.defenseRate.toFixed(1)}%`,
      change: "🛡️ Excellent security",
      icon: Shield,
      iconBg: "bg-green-500/20",
      iconColor: "text-green-500"
    },
    {
      title: "Vault Protected",
      value: `${stats.metrics.vaultValue.toFixed(1)} ETH`,
      change: `💰 $${(stats.metrics.vaultValue * 1600).toLocaleString()} USD`,
      icon: Vault,
      iconBg: "bg-yellow-500/20",
      iconColor: "text-yellow-500"
    },
    {
      title: "Active Players",
      value: stats.metrics.activePlayers.toString(),
      change: "👥 Currently online",
      icon: Users,
      iconBg: "bg-purple-500/20",
      iconColor: "text-purple-400"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => (
        <Card key={index} className="bg-slate-900 border-slate-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">{metric.title}</p>
                <p className="text-2xl font-bold text-white">{metric.value}</p>
              </div>
              <div className={`w-12 h-12 ${metric.iconBg} rounded-lg flex items-center justify-center`}>
                <metric.icon className={`${metric.iconColor} h-5 w-5`} />
              </div>
            </div>
            <div className="mt-2">
              <span className="text-xs text-slate-400">{metric.change}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
