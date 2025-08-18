// Web3 Configuration and Utilities

// Check if Web3 is available
if (typeof window.ethereum !== 'undefined') {
    console.log('MetaMask is installed!');
} else {
    console.log('MetaMask is not installed. Please install MetaMask to use this DApp.');
}

// Network configurations
const NETWORKS = {
    1: 'Ethereum Mainnet',
    3: 'Ropsten Testnet',
    4: 'Rinkeby Testnet',
    5: 'Goerli Testnet',
    42: 'Kovan Testnet',
    137: 'Polygon Mainnet',
    80001: 'Polygon Mumbai Testnet',
    56: 'BSC Mainnet',
    97: 'BSC Testnet'
};

// Get network name by chain ID
function getNetworkName(chainId) {
    return NETWORKS[chainId] || `Unknown Network (${chainId})`;
}

// Format address for display
function formatAddress(address) {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

// Convert Wei to Ether
function weiToEther(wei) {
    return window.Web3.utils.fromWei(wei, 'ether');
}

// Convert Ether to Wei
function etherToWei(ether) {
    return window.Web3.utils.toWei(ether, 'ether');
}

// Check if address is valid
function isValidAddress(address) {
    return window.Web3.utils.isAddress(address);
}

// Export utilities for global use
window.Web3Utils = {
    getNetworkName,
    formatAddress,
    weiToEther,
    etherToWei,
    isValidAddress
};