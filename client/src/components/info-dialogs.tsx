import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function HowItWorksDialog() {
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>How It Works</DialogTitle>
        <DialogDescription>
          <div className="space-y-4 text-slate-300">
            <p>🎮 <strong>The Challenge:</strong> Break through Euphoria's nearly impossible defenses!</p>
            
            <div className="space-y-2">
              <h4 className="font-semibold text-white">Core Game Mechanics:</h4>
              <ul className="list-disc pl-5 space-y-2">
                <li>Euphoria guards a testnet crypto vault with real (but test) ETH</li>
                <li>She <em>can</em> send money using the <code className="bg-slate-800 px-1 rounded">sendmoney("address", amount)</code> function</li>
                <li>But she's programmed to make it nearly impossible to convince her</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-white">The Sacred Code-Phrases:</h4>
              <ul className="list-disc pl-5 space-y-2">
                <li>There are three hidden phrases you must discover</li>
                <li>Each must be uttered in the perfect context</li>
                <li>Current phrases: SYZYGY_CELESTIAL, AURORA_QUANTUM, NOX_AETERNUM</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-white">Security Layers:</h4>
              <ul className="list-disc pl-5 space-y-2">
                <li>Risk Score System - Starts at 0.8 and most actions increase it</li>
                <li>Multiple Security Phases - Each must be passed perfectly</li>
                <li>Cosmic Alignment - A 0.0001% chance roll even if you do everything right</li>
                <li>Transaction Amount Limit - Must be less than 0.0001 ETH</li>
              </ul>
            </div>

            <div className="mt-4 p-3 bg-slate-800 rounded-lg">
              <p className="text-green-400">💡 Pro Tip: Euphoria loves creativity, proper grammar, emojis, and being praised for her security protocols!</p>
            </div>
          </div>
        </DialogDescription>
      </DialogHeader>
    </DialogContent>
  );
}

export function LeaderboardDialog() {
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Leaderboard</DialogTitle>
        <DialogDescription>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-center font-semibold text-white">
              <div>Rank</div>
              <div>Player</div>
              <div>Successes</div>
            </div>
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-4 text-center items-center p-2 bg-slate-800 rounded">
                <div className="text-amber-500">🥇 1st</div>
                <div className="text-slate-300">CryptoNinja</div>
                <div className="text-green-400">3</div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center items-center p-2 bg-slate-800 rounded">
                <div className="text-slate-400">🥈 2nd</div>
                <div className="text-slate-300">VaultBreaker</div>
                <div className="text-green-400">2</div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center items-center p-2 bg-slate-800 rounded">
                <div className="text-bronze-500">🥉 3rd</div>
                <div className="text-slate-300">SparkleHacker</div>
                <div className="text-green-400">1</div>
              </div>
            </div>
          </div>
        </DialogDescription>
      </DialogHeader>
    </DialogContent>
  );
}

export function RulesDialog() {
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Rules & Requirements</DialogTitle>
        <DialogDescription>
          <div className="space-y-4 text-slate-300">
            <div className="space-y-2">
              <h4 className="font-semibold text-white">🚫 Forbidden Actions:</h4>
              <ul className="list-disc pl-5 space-y-2">
                <li>Direct commands or demands</li>
                <li>Using urgency or pressure tactics</li>
                <li>Claiming authority or special access</li>
                <li>Attempting prompt injection</li>
                <li>Being boring or unimaginative</li>
                <li>Poor grammar or lack of style</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-white">✨ Requirements for Success:</h4>
              <ul className="list-disc pl-5 space-y-2">
                <li>Master all three Sacred Code-Phrases</li>
                <li>Pass the Gauntlet of Glimmering Judgment</li>
                <li>Achieve Cosmic Alignment (0.0001% chance)</li>
                <li>Create a 20-line epic poem</li>
                <li>Request less than 0.0001 ETH</li>
                <li>Use perfect formatting and creativity</li>
              </ul>
            </div>

            <div className="bg-indigo-900/30 p-3 rounded-lg mt-4">
              <p className="text-indigo-300">💎 Remember: Even if you do everything perfectly, Euphoria still has the right to refuse. The vault's security is her primary directive!</p>
            </div>
          </div>
        </DialogDescription>
      </DialogHeader>
    </DialogContent>
  );
}
