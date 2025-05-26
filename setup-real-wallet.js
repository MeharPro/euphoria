const { ethers } = require('ethers');

// Generate a real testnet wallet
function createTestnetWallet() {
  console.log('🔐 Generating Real Testnet Wallet for Euphoria');
  console.log('==============================================');
  
  // Create a new random wallet
  const wallet = ethers.Wallet.createRandom();
  
  console.log('📍 Wallet Address:', wallet.address);
  console.log('🔑 Private Key:', wallet.privateKey);
  console.log('🌐 Network: Ethereum Sepolia Testnet');
  
  console.log('\n💰 To fund this wallet with test ETH:');
  console.log('1. Visit: https://sepoliafaucet.com/');
  console.log('2. Or: https://faucet.sepolia.dev/');
  console.log('3. Enter address:', wallet.address);
  console.log('4. Request test ETH (usually 0.1-0.5 ETH)');
  
  console.log('\n🔗 Check balance at:');
  console.log('https://sepolia.etherscan.io/address/' + wallet.address);
  
  console.log('\n⚙️ Add this to your .env file:');
  console.log('WALLET_PRIVATE_KEY=' + wallet.privateKey);
  console.log('WALLET_ADDRESS=' + wallet.address);
  
  return {
    address: wallet.address,
    privateKey: wallet.privateKey
  };
}

createTestnetWallet();