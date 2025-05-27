import { ethers } from "ethers";

// Real crypto wallet for testnet integration
class TestnetWallet {
  constructor() {
    // Real testnet wallet with actual crypto
    const privateKey = "0xdf92f6df8611181bd93fe407b2a2297b209f04eecaa8417eaf52b1756bc30b3b";
    this.provider = new ethers.JsonRpcProvider("https://ethereum-sepolia-rpc.publicnode.com");
    this.wallet = new ethers.Wallet(privateKey, this.provider);
    this.transactions = new Map();
    this.transactionCounter = 1;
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

  async sendMoney(toAddress, amount) {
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

      const transaction = {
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

  isValidAddress(address) {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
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

  if (req.method === 'POST') {
    try {
      const { toAddress, amount, adminKey } = req.body;

      // Simple admin verification (in production, use proper authentication)
      if (adminKey !== "test123") {
        return res.status(403).json({ message: "Unauthorized - admin key required" });
      }

      if (!toAddress || !amount) {
        return res.status(400).json({ message: "toAddress and amount are required" });
      }

      // Enforce maximum test amount for security
      const MAX_TEST_AMOUNT = 0.00001;
      if (amount > MAX_TEST_AMOUNT) {
        return res.status(400).json({
          message: `Test amount cannot exceed ${MAX_TEST_AMOUNT} ETH. Requested: ${amount} ETH`
        });
      }

      // Direct wallet access for testing
      const transaction = await vaultWallet.sendMoney(toAddress, amount);

      console.log(`🔧 TEST TRANSACTION: Sent ${amount} ETH to ${toAddress}`);
      console.log(`🔧 Transaction ID: ${transaction.id}`);
      console.log(`🔧 New wallet balance: ${await vaultWallet.getBalance()} ETH`);

      return res.json({
        success: true,
        transaction,
        newBalance: await vaultWallet.getBalance(),
        message: `Successfully sent ${amount} ETH to ${toAddress}`
      });
    } catch (error) {
      console.error("Test transaction failed:", error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred during test transaction.";
      return res.status(500).json({
        success: false,
        message: errorMessage
      });
    }
  }

  return res.status(405).json({ message: "Method not allowed" });
}
