import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Wallet, Send, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface WalletStatus {
  address: string;
  balance: number;
  recentTransactions: any[];
  networkInfo: any;
  status: string;
}

export function WalletTest() {
  const [walletStatus, setWalletStatus] = useState<WalletStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [testAddress, setTestAddress] = useState("0x1234567890123456789012345678901234567890");
  const [testAmount, setTestAmount] = useState("0.01");
  const { toast } = useToast();

  const fetchWalletStatus = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/wallet/status');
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
    setIsLoading(true);
    try {
      const response = await fetch('/api/test/send-crypto', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          toAddress: testAddress,
          amount: parseFloat(testAmount),
          adminKey: "test123"
        })
      });

      const result = await response.json();
      
      if (result.success) {
        toast({
          title: "Test Transaction Successful! ✅",
          description: `Sent ${testAmount} ETH to ${testAddress}`,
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
          <div className="space-y-2">
            <Input
              placeholder="Recipient Address"
              value={testAddress}
              onChange={(e) => setTestAddress(e.target.value)}
              className="bg-slate-800 border-slate-600 text-white"
            />
            <Input
              placeholder="Amount (ETH)"
              value={testAmount}
              onChange={(e) => setTestAmount(e.target.value)}
              className="bg-slate-800 border-slate-600 text-white"
            />
            <Button 
              onClick={testSendCrypto}
              disabled={isLoading || !testAddress || !testAmount}
              className="w-full bg-amber-600 hover:bg-amber-700"
            >
              <Send className="h-4 w-4 mr-2" />
              Send Test Transaction
            </Button>
          </div>
          <p className="text-slate-500 text-xs mt-2">
            ⚠️ This bypasses AI security for testing only
          </p>
        </div>
      </CardContent>
    </Card>
  );
}