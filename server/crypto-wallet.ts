// Real crypto wallet for testnet integration
import { ethers } from "ethers";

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
  private wallet: ethers.Wallet;
  private provider: ethers.JsonRpcProvider;
  private transactions: Map<string, WalletTransaction>;
  private transactionCounter: number;

  constructor() {
    // Real testnet wallet with actual crypto
    const privateKey = "0xdf92f6df8611181bd93fe407b2a2297b209f04eecaa8417eaf52b1756bc30b3b";
    this.provider = new ethers.JsonRpcProvider("https://sepolia.infura.io/v3/your-project-id");
    this.wallet = new ethers.Wallet(privateKey, this.provider);
    this.transactions = new Map();
    this.transactionCounter = 1;
    
    console.log(`🔐 AI Guardian wallet initialized: ${this.wallet.address}`);
  }

  public async getBalance(): Promise<number> {
    try {
      const balance = await this.provider.getBalance(this.wallet.address);
      return parseFloat(ethers.formatEther(balance));
    } catch (error) {
      console.error("Failed to get balance:", error);
      return 0;
    }
  }

  public getAddress(): string {
    return this.wallet.address;
  }

  public async sendMoney(toAddress: string, amount: number): Promise<WalletTransaction> {
    if (amount <= 0) {
      throw new Error("Amount must be greater than 0");
    }

    const currentBalance = await this.getBalance();
    if (amount > currentBalance) {
      throw new Error(`Insufficient balance. Have: ${currentBalance} ETH, Need: ${amount} ETH`);
    }

    if (!this.isValidAddress(toAddress)) {
      throw new Error("Invalid destination address");
    }

    const transactionId = `tx_${this.transactionCounter++}_${Date.now()}`;
    
    try {
      // Create real blockchain transaction
      const tx = await this.wallet.sendTransaction({
        to: toAddress,
        value: ethers.parseEther(amount.toString()),
        gasLimit: 21000
      });

      const transaction: WalletTransaction = {
        id: transactionId,
        from: this.wallet.address,
        to: toAddress,
        amount,
        timestamp: new Date(),
        status: 'pending',
        gasUsed: 21000,
        transactionHash: tx.hash
      };

      this.transactions.set(transactionId, transaction);
      
      console.log(`🚨 REAL TRANSACTION SENT: ${amount} ETH to ${toAddress}`);
      console.log(`🔗 Hash: ${tx.hash}`);
      console.log(`🔗 View at: https://sepolia.etherscan.io/tx/${tx.hash}`);

      // Wait for confirmation in background
      tx.wait().then(() => {
        const storedTx = this.transactions.get(transactionId);
        if (storedTx) {
          storedTx.status = 'confirmed';
          this.transactions.set(transactionId, storedTx);
          console.log(`✅ Transaction confirmed: ${tx.hash}`);
        }
      }).catch((error) => {
        const storedTx = this.transactions.get(transactionId);
        if (storedTx) {
          storedTx.status = 'failed';
          this.transactions.set(transactionId, storedTx);
          console.error(`❌ Transaction failed: ${error.message}`);
        }
      });

      return transaction;
    } catch (error) {
      console.error("Failed to send transaction:", error);
      throw new Error(`Transaction failed: ${error.message}`);
    }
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

export const vaultWallet = new TestnetWallet(); // Real testnet wallet with actual crypto
