import '@nomicfoundation/hardhat-ethers';
import 'dotenv/config';

export default {
    solidity: '0.8.19',
    defaultNetwork: 'hardhat',
    networks: {
        hardhat: {},
        localhost: {
            url: 'http://127.0.0.1:8545'
        }
    }
};
