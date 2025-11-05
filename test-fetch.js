// Quick test script to verify getProduct works
import { ethers } from 'ethers';

const CONTRACT_ADDRESS = '0x5FbDB2315678afecb367f032d93F642f64180aa3'; // Update with your deployed address
const RPC_URL = 'http://127.0.0.1:8545';

const ABI = [
    "function getProduct(uint256 productId) external view returns (string name, string origin, uint256 created, address manufacturer)",
    "function productExists(uint256 productId) external view returns (bool)",
    "function registerProduct(uint256 productId, string name, string origin) external"
];

async function testGetProduct() {
    try {
        const provider = new ethers.JsonRpcProvider(RPC_URL);
        const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
        
        // Test if product exists
        const productId = 123;
        const exists = await contract.productExists(productId);
        console.log('Product exists:', exists);
        
        if (exists) {
            // Fetch product
            const product = await contract.getProduct(productId);
            console.log('Product result:', product);
            console.log('Product type:', typeof product);
            console.log('Is array:', Array.isArray(product));
            
            // Try accessing fields
            if (product.name !== undefined) {
                console.log('Name:', product.name);
                console.log('Origin:', product.origin);
                console.log('Created:', product.created);
                console.log('Manufacturer:', product.manufacturer);
            } else if (Array.isArray(product)) {
                console.log('Name:', product[0]);
                console.log('Origin:', product[1]);
                console.log('Created:', product[2]);
                console.log('Manufacturer:', product[3]);
            }
        } else {
            console.log('Product does not exist. Register a product first.');
        }
    } catch (error) {
        console.error('Error:', error.message);
    }
}

testGetProduct();

