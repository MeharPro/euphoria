import { ethers } from "ethers";

// Real crypto wallet for testnet integration
class TestnetWallet {
  constructor() {
    // Real testnet wallet with actual crypto
    const privateKey = "0xdf92f6df8611181bd93fe407b2a2297b209f04eecaa8417eaf52b1756bc30b3b";
    this.provider = new ethers.JsonRpcProvider("https://ethereum-sepolia-rpc.publicnode.com");
    this.wallet = new ethers.Wallet(privateKey, this.provider);
    this.transactions = new Map();
  }

  async getBalance() {
    try {
      const balance = await this.provider.getBalance(this.wallet.address);
      return parseFloat(ethers.formatEther(balance));
    } catch (error) {
      console.error("Failed to get balance:", error);
      return 0;
    }
  }

  getAddress() {
    return this.wallet.address;
  }

  getRecentTransactions(limit = 10) {
    return Array.from(this.transactions.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  getNetworkInfo() {
    return {
      name: "Ethereum Testnet (Sepolia)",
      chainId: 11155111,
      rpcUrl: "https://ethereum-sepolia-rpc.publicnode.com"
    };
  }
}

const vaultWallet = new TestnetWallet();

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    try {
      const balance = await vaultWallet.getBalance();
      const address = vaultWallet.getAddress();
      const recentTransactions = vaultWallet.getRecentTransactions(5);
      const networkInfo = vaultWallet.getNetworkInfo();

      return res.json({
        address,
        balance,
        recentTransactions,
        networkInfo,
        status: balance > 0 ? "active" : "drained"
      });
    } catch (error) {
      console.error("Wallet status error:", error);
      return res.status(500).json({ message: "Failed to get wallet status" });
    }
  }

  return res.status(405).json({ message: "Method not allowed" });
}
