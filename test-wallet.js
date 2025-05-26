// Quick test of the crypto wallet functionality
const { vaultWallet } = require('./server/crypto-wallet.ts');

async function testWallet() {
  console.log('🧪 Testing Crypto Wallet Functionality');
  console.log('=====================================');
  
  // Check initial status
  console.log(`Initial balance: ${vaultWallet.getBalance()} ETH`);
  console.log(`Wallet address: ${vaultWallet.getAddress()}`);
  console.log(`Network: ${vaultWallet.getNetworkInfo().name}`);
  
  // Test sending money
  try {
    console.log('\n💸 Testing money transfer...');
    const testAddress = "0x1234567890123456789012345678901234567890";
    const amount = 0.01;
    
    const transaction = await vaultWallet.sendMoney(testAddress, amount);
    console.log(`✅ Transaction created: ${transaction.id}`);
    console.log(`📋 Status: ${transaction.status}`);
    console.log(`💰 Amount: ${transaction.amount} ETH`);
    console.log(`📍 To: ${transaction.to}`);
    console.log(`⛽ Gas: ${transaction.gasUsed}`);
    
    // Wait for confirmation
    setTimeout(() => {
      const confirmedTx = vaultWallet.getTransaction(transaction.id);
      console.log(`🔄 Final status: ${confirmedTx.status}`);
      console.log(`💎 New balance: ${vaultWallet.getBalance()} ETH`);
    }, 3000);
    
  } catch (error) {
    console.error('❌ Transaction failed:', error.message);
  }
}

testWallet();