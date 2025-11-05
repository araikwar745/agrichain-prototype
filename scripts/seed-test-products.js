/**
 * Seed Script - Create test products on blockchain
 * Run: node scripts/seed-test-products.js
 */

import { ethers } from 'ethers';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CONTRACT_ADDRESS = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
const RPC_URL = 'http://127.0.0.1:8545';

const ProductChainABI = [
  "function registerProduct(uint256 productId, string name, string origin) external",
  "function productExists(uint256 productId) external view returns (bool)",
  "function getProduct(uint256 productId) external view returns (string name, string origin, uint256 created, address manufacturer)"
];

const testProducts = [
  { id: 1, name: 'Organic Tomatoes', origin: 'Green Valley Farm, Maharashtra' },
  { id: 2, name: 'Premium Wheat', origin: 'Golden Fields Farm, Punjab' },
  { id: 3, name: 'Fresh Potatoes', origin: 'Mountain Farm, Himachal Pradesh' },
  { id: 100, name: 'Organic Rice', origin: 'Paddy Fields, West Bengal' },
  { id: 200, name: 'Fresh Corn', origin: 'Maize Farm, Karnataka' },
  { id: 300, name: 'Organic Spinach', origin: 'Green Leaf Farm, Tamil Nadu' },
];

async function seedProducts() {
  try {
    console.log('🌱 Starting blockchain seed...\n');
    
    // Connect to local blockchain
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    
    // Get signer (use first account from Hardhat)
    const signer = await provider.getSigner(0);
    const signerAddress = await signer.getAddress();
    console.log(`📝 Using account: ${signerAddress}\n`);
    
    // Create contract instance
    const contract = new ethers.Contract(CONTRACT_ADDRESS, ProductChainABI, signer);
    
    console.log(`📦 Contract: ${CONTRACT_ADDRESS}\n`);
    console.log('Registering products...\n');
    
    const results = [];
    
    for (const product of testProducts) {
      try {
        // Check if product already exists
        const exists = await contract.productExists(product.id);
        
        if (exists) {
          console.log(`⏭️  Product ${product.id} already exists, skipping...`);
          const productData = await contract.getProduct(product.id);
          results.push({
            id: product.id,
            name: product.name,
            origin: product.origin,
            exists: true,
            registered: false
          });
          continue;
        }
        
        // Register product
        console.log(`📝 Registering: ${product.name} (ID: ${product.id})...`);
        const tx = await contract.registerProduct(product.id, product.name, product.origin);
        console.log(`   ⏳ Transaction: ${tx.hash}`);
        
        // Wait for confirmation
        const receipt = await tx.wait();
        console.log(`   ✅ Confirmed! Block: ${receipt.blockNumber}\n`);
        
        results.push({
          id: product.id,
          name: product.name,
          origin: product.origin,
          txHash: receipt.hash,
          exists: true,
          registered: true
        });
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        console.error(`   ❌ Error registering product ${product.id}:`, error.message);
        results.push({
          id: product.id,
          name: product.name,
          origin: product.origin,
          error: error.message,
          registered: false
        });
      }
    }
    
    // Save results
    const resultsPath = path.join(__dirname, '..', 'seed-results.json');
    fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2));
    
    console.log('\n📊 Summary:');
    console.log('='.repeat(50));
    const registered = results.filter(r => r.registered).length;
    const existing = results.filter(r => r.exists && !r.registered).length;
    const failed = results.filter(r => r.error).length;
    
    console.log(`✅ Newly registered: ${registered}`);
    console.log(`⏭️  Already existed: ${existing}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`📄 Results saved to: ${resultsPath}\n`);
    
    console.log('🎉 Seed complete!\n');
    console.log('📋 Available Product IDs:');
    results.forEach(r => {
      if (r.exists || r.registered) {
        console.log(`   - ID ${r.id}: ${r.name}`);
      }
    });
    
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seedProducts();


