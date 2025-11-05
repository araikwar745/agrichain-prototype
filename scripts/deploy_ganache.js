const fs = require('fs');
const path = require('path');
const solc = require('solc');
const { ethers } = require('ethers');
const ganache = require('ganache');

let ganacheServer = null;

async function startGanacheProgrammatic() {
    if (ganacheServer) return ganacheServer;
    ganacheServer = ganache.server({
        wallet: { deterministic: true },
        logging: { quiet: true }
    });
    await new Promise((resolve, reject) => {
        ganacheServer.listen(8545, (err) => {
            if (err) return reject(err);
            console.log('Ganache (in-process) listening on http://127.0.0.1:8545');
            resolve();
        });
    });
    return ganacheServer;
}

async function compileContract() {
    const contractPath = path.resolve(__dirname, '..', 'contracts', 'ProductChain.sol');
    const source = fs.readFileSync(contractPath, 'utf8');

    const input = {
        language: 'Solidity',
        sources: {
            'ProductChain.sol': {
                content: source,
            },
        },
        settings: {
            outputSelection: {
                '*': {
                    '*': ['abi', 'evm.bytecode'],
                },
            },
        },
    };

    const output = JSON.parse(solc.compile(JSON.stringify(input)));
    if (output.errors) {
        output.errors.forEach((err) => console.error(err.formattedMessage || err));
    }

    const contractName = 'ProductChain';
    const compiled = output.contracts['ProductChain.sol'][contractName];
    return { abi: compiled.abi, bytecode: compiled.evm.bytecode.object };
}

async function deploy() {
    console.log('Compiling contract...');
    const { abi, bytecode } = await compileContract();

    // Start an in-process Ganache instance if nothing is listening
    try {
        await startGanacheProgrammatic();
    } catch (e) {
        console.log('Failed to start in-process Ganache (maybe one is already running):', e.message || e);
    }

    const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
    const signer = provider.getSigner(0);

    console.log('Deploying to Ganache at http://127.0.0.1:8545');
    const factory = new ethers.ContractFactory(abi, bytecode, signer);
    const contract = await factory.deploy();
    await contract.waitForDeployment();

    console.log('Deployed at:', contract.target);

    // write .env
    const envPath = path.resolve(__dirname, '..', '.env');
    fs.writeFileSync(envPath, `VITE_CONTRACT_ADDRESS=${contract.target}\n`);
    console.log('Wrote .env with VITE_CONTRACT_ADDRESS');
}

deploy().catch((e) => {
    console.error('Deployment failed:', e);
    process.exit(1);
});
