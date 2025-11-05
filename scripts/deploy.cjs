const fs = require('fs');
const path = require('path');

async function main() {
    const [deployer] = await ethers.getSigners();
    
    console.log('='.repeat(60));
    console.log('🚀 Deploying AgriChain Smart Contract');
    console.log('='.repeat(60));
    console.log('Deploying with account:', deployer.address);

    const network = await ethers.provider.getNetwork();
    console.log('Network:', network.name, '(Chain ID:', network.chainId.toString() + ')');
    console.log('');

    console.log('📦 Deploying ProductChain contract...');
    const ProductChain = await ethers.getContractFactory('ProductChain');
    const productChain = await ProductChain.deploy();

    // Wait for deployment (support both HH ethers versions)
    if (productChain.waitForDeployment) {
        await productChain.waitForDeployment();
    } else if (productChain.deployed) {
        await productChain.deployed();
    }

    const contractAddress = productChain.address || (productChain.getAddress && await productChain.getAddress());

    console.log('✅ ProductChain deployed successfully!');
    console.log('Contract Address:', contractAddress);
    console.log('');

    const deploymentInfo = {
        network: network.name,
        chainId: network.chainId.toString(),
        contractAddress: contractAddress,
        deployer: deployer.address,
        deployedAt: new Date().toISOString()
    };

    const deploymentsDir = path.join(__dirname, '..', 'deployments');
    if (!fs.existsSync(deploymentsDir)) {
        fs.mkdirSync(deploymentsDir, { recursive: true });
    }

    const deploymentFile = path.join(deploymentsDir, `deployment-${network.name}-${Date.now()}.json`);
    fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
    console.log('💾 Deployment info saved to:', deploymentFile);

    const latestFile = path.join(deploymentsDir, 'latest.json');
    fs.writeFileSync(latestFile, JSON.stringify(deploymentInfo, null, 2));
    console.log('💾 Latest deployment info saved to:', latestFile);

    const envFile = path.join(__dirname, '..', '.env.local');
    const envContent = `VITE_CONTRACT_ADDRESS=${contractAddress}\n`;
    fs.appendFileSync(envFile, envContent);
    console.log('📝 Contract address added to .env.local');

    console.log('='.repeat(60));
    console.log('🎉 Deployment Complete!');
    console.log('='.repeat(60));
}

main().catch((error) => {
    console.error('❌ Deployment failed:', error);
    process.exitCode = 1;
});
