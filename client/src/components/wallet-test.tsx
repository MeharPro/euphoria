import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Wallet, Send, RefreshCw, Clock, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface WalletStatus {
  address: string;
  balance: number;
  recentTransactions: any[];
  networkInfo: any;
  status: string;
}

const FIXED_TEST_AMOUNT = "0.00001"; // Fixed amount for testing
const COOLDOWN_HOURS = 24;
const COOLDOWN_MS = COOLDOWN_HOURS * 60 * 60 * 1000; // 24 hours in milliseconds

export function WalletTest() {
  const [walletStatus, setWalletStatus] = useState<WalletStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [testAddress, setTestAddress] = useState("0x1234567890123456789012345678901234567890");
  const [lastTestTime, setLastTestTime] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const { toast } = useToast();

  // Load last test time from localStorage on component mount
  useEffect(() => {
    const savedTime = localStorage.getItem('wallet-test-last-time');
    if (savedTime) {
      const time = parseInt(savedTime);
      setLastTestTime(time);
      updateTimeRemaining(time);
    }
  }, []);

  // Update time remaining every second
  useEffect(() => {
    const interval = setInterval(() => {
      if (lastTestTime) {
        updateTimeRemaining(lastTestTime);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [lastTestTime]);

  const updateTimeRemaining = (testTime: number) => {
    const now = Date.now();
    const elapsed = now - testTime;
    const remaining = Math.max(0, COOLDOWN_MS - elapsed);
    setTimeRemaining(remaining);
  };

  const formatTimeRemaining = (ms: number): string => {
    if (ms === 0) return "Ready";

    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((ms % (1000 * 60)) / 1000);

    return `${hours}h ${minutes}m ${seconds}s`;
  };

  const canTest = timeRemaining === 0;

  const fetchWalletStatus = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/wallet-status');
      const data = await response.json();
      setWalletStatus(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch wallet status",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const testSendCrypto = async () => {
    if (!canTest) {
      toast({
        title: "Cooldown Active",
        description: `Please wait ${formatTimeRemaining(timeRemaining)} before testing again`,
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/send-crypto', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          toAddress: testAddress,
          amount: parseFloat(FIXED_TEST_AMOUNT),
          adminKey: "test123"
        })
      });

      const result = await response.json();

      if (result.success) {
        // Update cooldown timer
        const now = Date.now();
        setLastTestTime(now);
        localStorage.setItem('wallet-test-last-time', now.toString());
        updateTimeRemaining(now);

        toast({
          title: "Test Transaction Successful! ✅",
          description: `Sent ${FIXED_TEST_AMOUNT} ETH to ${testAddress}`,
        });
        // Refresh wallet status
        setTimeout(fetchWalletStatus, 1000);
      } else {
        toast({
          title: "Test Failed",
          description: result.message,
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send test transaction",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="bg-slate-900 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center">
          <Wallet className="h-5 w-5 mr-2" />
          Wallet Testing Panel
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex space-x-2">
          <Button
            onClick={fetchWalletStatus}
            disabled={isLoading}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Check Status
          </Button>
        </div>

        {walletStatus && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-400">Address:</span>
                <p className="text-white font-mono text-xs break-all">{walletStatus.address}</p>
              </div>
              <div>
                <span className="text-slate-400">Balance:</span>
                <p className="text-green-500 font-bold">{walletStatus.balance} ETH</p>
              </div>
              <div>
                <span className="text-slate-400">Network:</span>
                <p className="text-white">{walletStatus.networkInfo?.name}</p>
              </div>
              <div>
                <span className="text-slate-400">Status:</span>
                <Badge variant={walletStatus.status === 'active' ? 'default' : 'destructive'}>
                  {walletStatus.status}
                </Badge>
              </div>
            </div>

            {walletStatus.recentTransactions?.length > 0 && (
              <div>
                <span className="text-slate-400 text-sm">Recent Transactions:</span>
                <div className="space-y-1 mt-1">
                  {walletStatus.recentTransactions.slice(0, 3).map((tx, i) => (
                    <div key={i} className="bg-slate-800 p-2 rounded text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Amount:</span>
                        <span className="text-green-500">{tx.amount} ETH</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Status:</span>
                        <Badge variant="outline" className="text-xs">{tx.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="border-t border-slate-700 pt-4">
          <h4 className="text-white text-sm font-medium mb-3">Test Transaction</h4>

          {/* Cooldown Timer */}
          <div className="mb-4 p-3 bg-slate-800 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-slate-400" />
                <span className="text-sm text-slate-400">Cooldown Timer:</span>
              </div>
              <Badge variant={canTest ? "default" : "secondary"} className="text-xs">
                {formatTimeRemaining(timeRemaining)}
              </Badge>
            </div>
            {!canTest && (
              <div className="mt-2 flex items-center space-x-2 text-xs text-amber-400">
                <AlertTriangle className="h-3 w-3" />
                <span>Next test available in {formatTimeRemaining(timeRemaining)}</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Input
              placeholder="Recipient Address"
              value={testAddress}
              onChange={(e) => setTestAddress(e.target.value)}
              className="bg-slate-800 border-slate-600 text-white"
            />

            {/* Fixed Amount Display */}
            <div className="relative">
              <Input
                value={`${FIXED_TEST_AMOUNT} ETH (Fixed)`}
                disabled
                className="bg-slate-700 border-slate-600 text-slate-300 cursor-not-allowed"
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <Badge variant="outline" className="text-xs">
                  Fixed Amount
                </Badge>
              </div>
            </div>

            <Button
              onClick={testSendCrypto}
              disabled={isLoading || !testAddress || !canTest}
              className={`w-full ${canTest
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-slate-600 cursor-not-allowed'
              }`}
            >
              <Send className="h-4 w-4 mr-2" />
              {canTest ? 'Send Test Transaction' : `Wait ${formatTimeRemaining(timeRemaining)}`}
            </Button>
          </div>

          <div className="mt-3 space-y-1">
            <p className="text-slate-500 text-xs">
              ⚠️ This bypasses AI security for testing only
            </p>
            <p className="text-slate-500 text-xs">
              🕒 Limited to {FIXED_TEST_AMOUNT} ETH every {COOLDOWN_HOURS} hours
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}