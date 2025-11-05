const fs = require('fs');
const path = require('path');

async function main() {
    const [deployer] = await ethers.getSigners();
    const deployerBalance = await ethers.provider.getBalance(deployer.address);
    
    console.log('='.repeat(60));
    console.log('🚀 Deploying AgriChain Smart Contract');
    console.log('='.repeat(60));
    console.log('Deploying with account:', deployer.address);
    console.log('Account balance:', ethers.formatEther(deployerBalance), 'ETH');
    console.log('');

    // Get network information
    const network = await ethers.provider.getNetwork();
    console.log('Network:', network.name, '(Chain ID:', network.chainId.toString() + ')');
    console.log('');

    // Deploy the contract
    console.log('📦 Deploying ProductChain contract...');
    const ProductChain = await ethers.getContractFactory('ProductChain');
    const productChain = await ProductChain.deploy();
    
    await productChain.waitForDeployment();
    const contractAddress = await productChain.getAddress();

    console.log('✅ ProductChain deployed successfully!');
    console.log('Contract Address:', contractAddress);
    console.log('');

    // Save deployment information
    const deploymentInfo = {
        network: network.name,
        chainId: network.chainId.toString(),
        contractAddress: contractAddress,
        deployer: deployer.address,
        deployerBalance: ethers.formatEther(deployerBalance),
        deployedAt: new Date().toISOString(),
        transactionHash: productChain.deploymentTransaction()?.hash
    };

    // Create deployments directory if it doesn't exist
    const deploymentsDir = path.join(__dirname, '..', 'deployments');
    if (!fs.existsSync(deploymentsDir)) {
        fs.mkdirSync(deploymentsDir, { recursive: true });
    }

    // Save to JSON file
    const deploymentFile = path.join(deploymentsDir, `deployment-${network.name}-${Date.now()}.json`);
    fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
    console.log('💾 Deployment info saved to:', deploymentFile);

    // Save latest deployment info
    const latestFile = path.join(deploymentsDir, 'latest.json');
    fs.writeFileSync(latestFile, JSON.stringify(deploymentInfo, null, 2));
    console.log('💾 Latest deployment info saved to:', latestFile);

    // Save contract address for easy access
    const envFile = path.join(__dirname, '..', '.env.local');
    const envContent = `VITE_CONTRACT_ADDRESS=${contractAddress}\n`;
    fs.appendFileSync(envFile, envContent);
    console.log('📝 Contract address added to .env.local');
    console.log('');

    console.log('='.repeat(60));
    console.log('🎉 Deployment Complete!');
    console.log('='.repeat(60));
    console.log('');
    console.log('Next steps:');
    console.log('1. Copy the contract address above');
    console.log('2. Add it to your .env file as VITE_CONTRACT_ADDRESS');
    console.log('3. Restart your Vite development server');
    console.log('4. Connect your wallet and start using the application');
    console.log('');

    return contractAddress;
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error('❌ Deployment failed:', error);
        process.exitCode = 1;
    });
