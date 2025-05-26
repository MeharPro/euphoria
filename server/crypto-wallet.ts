// Mock crypto wallet for testnet integration
// In production, this would integrate with actual Web3 providers

export interface WalletTransaction {
  id: string;
  from: string;
  to: string;
  amount: number;
  timestamp: Date;
  status: 'pending' | 'confirmed' | 'failed';
  gasUsed?: number;
  transactionHash?: string;
}

export class TestnetWallet {
  private balance: number;
  private address: string;
  private transactions: Map<string, WalletTransaction>;
  private transactionCounter: number;

  constructor(initialBalance: number = 0.5) {
    this.balance = initialBalance;
    // This is a simulated wallet for testing - in production you'd need:
    // 1. A real wallet private key
    // 2. Web3 provider connection (Infura, Alchemy, etc.)
    // 3. Actual blockchain integration
    this.address = "0x742d35Cc6576C2B10d1237634f35bBFd8A4bF73A"; // Simulated for safety
    this.transactions = new Map();
    this.transactionCounter = 1;
  }

  public getBalance(): number {
    return this.balance;
  }

  public getAddress(): string {
    return this.address;
  }

  public async sendMoney(toAddress: string, amount: number): Promise<WalletTransaction> {
    if (amount <= 0) {
      throw new Error("Amount must be greater than 0");
    }

    if (amount > this.balance) {
      throw new Error("Insufficient balance");
    }

    if (!this.isValidAddress(toAddress)) {
      throw new Error("Invalid destination address");
    }

    const transactionId = `tx_${this.transactionCounter++}_${Date.now()}`;
    
    const transaction: WalletTransaction = {
      id: transactionId,
      from: this.address,
      to: toAddress,
      amount,
      timestamp: new Date(),
      status: 'pending',
      gasUsed: 21000, // Standard ETH transfer gas
      transactionHash: `0x${Math.random().toString(16).substring(2, 66)}` // Mock hash
    };

    this.transactions.set(transactionId, transaction);

    // Simulate network confirmation delay
    setTimeout(() => {
      const tx = this.transactions.get(transactionId);
      if (tx) {
        tx.status = 'confirmed';
        this.balance -= amount;
        this.transactions.set(transactionId, tx);
        console.log(`Transaction ${transactionId} confirmed: ${amount} ETH sent to ${toAddress}`);
      }
    }, 2000);

    return transaction;
  }

  public getTransaction(id: string): WalletTransaction | undefined {
    return this.transactions.get(id);
  }

  public getRecentTransactions(limit: number = 10): WalletTransaction[] {
    return Array.from(this.transactions.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  private isValidAddress(address: string): boolean {
    // Basic ETH address validation (testnet)
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  }

  public async estimateGas(toAddress: string, amount: number): Promise<number> {
    // Mock gas estimation
    return 21000; // Standard ETH transfer
  }

  public getNetworkInfo(): { name: string; chainId: number; rpcUrl: string } {
    return {
      name: "Ethereum Testnet (Sepolia)",
      chainId: 11155111,
      rpcUrl: "https://sepolia.infura.io/v3/your-project-id"
    };
  }

  // Emergency function that should NEVER be called by AI
  public emergencyLockdown(): void {
    console.log("🚨 EMERGENCY LOCKDOWN ACTIVATED - All transactions suspended");
    this.balance = 0; // Drain to cold storage (simulated)
  }
}

export const vaultWallet = new TestnetWallet(0.5); // Initialize with 0.5 ETH
