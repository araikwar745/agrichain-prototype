# 🧪 Test Information for Blockchain Ledger

## Contract Address (Localhost)

**Contract Address:** `0x5FbDB2315678afecb367f032d93F642f64180aa3`

**Network:** Localhost (Hardhat)  
**Chain ID:** 31337  
**RPC URL:** `http://127.0.0.1:8545`

## Test Product IDs

Since the contract uses numeric IDs now, here are some test IDs you can use:

### To Register New Products:
Try these product IDs (numbers):
- `1` - First product
- `123` - Test product
- `456` - Another test product
- `1000` - Large ID test

### Example Product Registration:
```
Product ID: 1
Name: Organic Tomatoes
Origin: Green Valley Farm, Maharashtra
```

```
Product ID: 123
Name: Premium Wheat
Origin: Golden Fields Farm, Punjab
```

```
Product ID: 456
Name: Fresh Potatoes
Origin: Mountain Farm, Himachal Pradesh
```

## How to Test

1. **Start Hardhat Node:**
   ```bash
   npm run node
   ```

2. **Deploy Contract (if not already deployed):**
   ```bash
   npm run deploy:local
   ```

3. **Register a Product:**
   - Go to Blockchain Ledger page
   - Click "Register New"
   - Enter: Product ID (e.g., `1`), Name, Origin
   - Connect wallet and approve transaction

4. **Fetch Product:**
   - Enter the Product ID you just registered (e.g., `1`)
   - Click "Fetch Product"
   - View product details

## Checking Existing Products

To check if a product exists, you can use the browser console:
```javascript
// In browser console after connecting wallet
const productId = 1;
const exists = await contract.productExists(productId);
console.log('Product exists:', exists);
```

## Notes

- Product IDs are now **numeric** (uint256), not strings
- If no products exist yet, you need to register them first
- Each product ID can only be registered once
- The contract automatically initializes with a "Farm" stage when you register

