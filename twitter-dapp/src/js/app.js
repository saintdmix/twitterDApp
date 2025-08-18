// Contract Configuration
const CONTRACT_ADDRESS = '0x3BFe9004D47c5079D7807C0081cBE974B71907D9';

// Import ABI from contracts folder
let CONTRACT_ABI;
fetch('./contracts/abi.json')
    .then(response => response.json())
    .then(data => {
        CONTRACT_ABI = data.abi;
        console.log('ABI loaded successfully');
    })
    .catch(error => {
        console.error('Error loading ABI:', error);
    });

// Global variables
let web3;
let contract;
let currentAccount;
let isConnected = false;
let currentTweetId = 0;

// DOM Elements
const connectButton = document.getElementById('connectButton');
const walletInfo = document.getElementById('walletInfo');
const walletAddress = document.getElementById('walletAddress');
const networkStatus = document.getElementById('networkStatus');
const tweetInput = document.getElementById('tweetInput');
const tweetButton = document.getElementById('tweetButton');
const charCount = document.getElementById('charCount');
const userAddressInput = document.getElementById('userAddressInput');
const searchButton = document.getElementById('searchButton');
const refreshButton = document.getElementById('refreshButton');
const tweetsContainer = document.getElementById('tweetsContainer');
const noTweets = document.getElementById('noTweets');
const statusMessage = document.getElementById('statusMessage');
const loadingOverlay = document.getElementById('loadingOverlay');

// Event Listeners
document.addEventListener('DOMContentLoaded', initializeApp);
connectButton.addEventListener('click', connectWallet);
tweetButton.addEventListener('click', handleTweet);
tweetInput.addEventListener('input', updateCharCount);
searchButton.addEventListener('click', handleUserSearch);
refreshButton.addEventListener('click', refreshTweets);

// MetaMask event listeners
if (window.ethereum) {
    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);
}

// Initialize Application
async function initializeApp() {
    console.log('Initializing Twitter DApp...');
    updateCharCount();
    showNoTweets();
    
    // Check if user is already connected
    if (window.ethereum) {
        try {
            const accounts = await window.ethereum.request({ method: 'eth_accounts' });
            if (accounts.length > 0) {
                await initializeWeb3();
                updateWalletUI();
            }
        } catch (error) {
            console.error('Error checking wallet connection:', error);
        }
    }
}

// Connect to MetaMask Wallet
async function connectWallet() {
    if (!window.ethereum) {
        showStatus('Please install MetaMask to use this app!', 'error');
        return;
    }
    
    try {
        showLoading(true);
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        await initializeWeb3();
        updateWalletUI();
        showStatus('Wallet connected successfully!', 'success');
    } catch (error) {
        console.error('Error connecting wallet:', error);
        showStatus('Failed to connect wallet. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

// Initialize Web3 and Contract
async function initializeWeb3() {
    web3 = new Web3(window.ethereum);
    contract = new web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
    
    const accounts = await web3.eth.getAccounts();
    currentAccount = accounts[0];
    isConnected = true;
    
    console.log('Connected to contract:', CONTRACT_ADDRESS);
    console.log('Current account:', currentAccount);
}

// Update Wallet UI
function updateWalletUI() {
    if (isConnected && currentAccount) {
        connectButton.style.display = 'none';
        walletInfo.style.display = 'block';
        walletAddress.textContent = `${currentAccount.slice(0, 6)}...${currentAccount.slice(-4)}`;
        networkStatus.textContent = 'Connected';
        tweetButton.disabled = false;
    } else {
        connectButton.style.display = 'block';
        walletInfo.style.display = 'none';
        tweetButton.disabled = true;
    }
}

// Handle Account Changes
function handleAccountsChanged(accounts) {
    if (accounts.length === 0) {
        isConnected = false;
        currentAccount = null;
        updateWalletUI();
        showStatus('Wallet disconnected', 'info');
    } else {
        currentAccount = accounts[0];
        updateWalletUI();
        showStatus('Account changed', 'info');
    }
}

// Handle Chain Changes
function handleChainChanged(chainId) {
    window.location.reload();
}

// Update Character Count
function updateCharCount() {
    const remaining = 280 - tweetInput.value.length;
    charCount.textContent = remaining;
    
    if (remaining < 20) {
        charCount.className = 'char-count danger';
    } else if (remaining < 50) {
        charCount.className = 'char-count warning';
    } else {
        charCount.className = 'char-count';
    }
    
    tweetButton.disabled = !isConnected || tweetInput.value.trim().length === 0 || remaining < 0;
}

// Handle Tweet Creation
async function handleTweet() {
    if (!isConnected) {
        showStatus('Please connect your wallet first!', 'error');
        return;
    }
    
    const content = tweetInput.value.trim();
    if (!content) {
        showStatus('Please enter some content for your tweet!', 'error');
        return;
    }
    
    if (content.length > 280) {
        showStatus('Tweet is too long! Maximum 280 characters.', 'error');
        return;
    }
    
    try {
        showLoading(true);
        showStatus('Creating tweet...', 'info');
        
        await contract.methods.makeTweet(content).send({ from: currentAccount });
        
        tweetInput.value = '';
        updateCharCount();
        
        // Add tweet to local display
        addTweetToDisplay({
            id: currentTweetId++,
            content: content,
            author: currentAccount,
            timestamp: new Date().toISOString()
        });
        
        showStatus('Tweet created successfully!', 'success');
    } catch (error) {
        console.error('Error creating tweet:', error);
        showStatus('Failed to create tweet. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

// Handle User Search
async function handleUserSearch() {
    const userAddress = userAddressInput.value.trim();
    
    if (!userAddress) {
        showStatus('Please enter a user address!', 'error');
        return;
    }
    
    if (!web3.utils.isAddress(userAddress)) {
        showStatus('Please enter a valid Ethereum address!', 'error');
        return;
    }
    
    try {
        showLoading(true);
        showStatus('Searching for tweets...', 'info');
        
        const userTweets = await contract.methods.getTweetsByUser(userAddress).call();
        
        if (userTweets.length === 0) {
            showStatus('No tweets found for this user.', 'info');
            showNoTweets();
        } else {
            displayUserTweets(userTweets, userAddress);
            showStatus(`Found ${userTweets.length} tweet(s) for this user!`, 'success');
        }
    } catch (error) {
        console.error('Error searching tweets:', error);
        showStatus('Failed to search tweets. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

// Display User Tweets
function displayUserTweets(userTweets, userAddress) {
    tweetsContainer.innerHTML = '';
    
    userTweets.forEach((tweetContent, index) => {
        const tweet = {
            id: index,
            content: tweetContent,
            author: userAddress,
            timestamp: new Date().toISOString()
        };
        addTweetToDisplay(tweet);
    });
}

// Add Tweet to Display
function addTweetToDisplay(tweet) {
    // Hide no tweets message
    const noTweetsElement = document.getElementById('noTweets');
    if (noTweetsElement) {
        noTweetsElement.style.display = 'none';
    }
    
    const tweetCard = document.createElement('div');
    tweetCard.className = 'tweet-card';
    tweetCard.innerHTML = `
        <div class="tweet-header">
            <div class="tweet-avatar">
                ${tweet.author.slice(2, 4).toUpperCase()}
            </div>
            <div class="tweet-user">
                <div class="tweet-username">User ${tweet.author.slice(-4)}</div>
                <div class="tweet-address">${tweet.author}</div>
            </div>
        </div>
        <div class="tweet-content">${escapeHtml(tweet.content)}</div>
        <div class="tweet-actions">
            <button class="action-btn like-btn" onclick="handleLike(${tweet.id})">
                <i class="fas fa-heart"></i>
                <span>Like</span>
            </button>
            <button class="action-btn unlike-btn" onclick="handleUnlike(${tweet.id})">
                <i class="fas fa-heart-broken"></i>
                <span>Unlike</span>
            </button>
        </div>
        <div class="tweet-timestamp">
            ${new Date(tweet.timestamp).toLocaleString()}
        </div>
    `;
    
    tweetsContainer.insertBefore(tweetCard, tweetsContainer.firstChild);
}

// Handle Like Tweet
async function handleLike(tweetId) {
    if (!isConnected) {
        showStatus('Please connect your wallet first!', 'error');
        return;
    }
    
    try {
        showLoading(true);
        showStatus('Liking tweet...', 'info');
        
        await contract.methods.likeTweet(tweetId).send({ from: currentAccount });
        
        showStatus('Tweet liked successfully!', 'success');
    } catch (error) {
        console.error('Error liking tweet:', error);
        showStatus('Failed to like tweet. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

// Handle Unlike Tweet
async function handleUnlike(tweetId) {
    if (!isConnected) {
        showStatus('Please connect your wallet first!', 'error');
        return;
    }
    
    try {
        showLoading(true);
        showStatus('Unliking tweet...', 'info');
        
        await contract.methods.unlikeTweet(tweetId).send({ from: currentAccount });
        
        showStatus('Tweet unliked successfully!', 'success');
    } catch (error) {
        console.error('Error unliking tweet:', error);
        showStatus('Failed to unlike tweet. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

// Refresh Tweets
async function refreshTweets() {
    if (!isConnected) {
        showStatus('Please connect your wallet first!', 'error');
        return;
    }
    
    try {
        showLoading(true);
        showStatus('Refreshing tweets...', 'info');
        
        // Clear current tweets
        tweetsContainer.innerHTML = '';
        
        // For demo purposes, we'll show user's own tweets
        const userTweets = await contract.methods.getTweetsByUser(currentAccount).call();
        
        if (userTweets.length === 0) {
            showNoTweets();
            showStatus('No tweets found.', 'info');
        } else {
            displayUserTweets(userTweets, currentAccount);
            showStatus(`Loaded ${userTweets.length} tweet(s)!`, 'success');
        }
    } catch (error) {
        console.error('Error refreshing tweets:', error);
        showStatus('Failed to refresh tweets. Please try again.', 'error');
        showNoTweets();
    } finally {
        showLoading(false);
    }
}

// Show No Tweets Message
function showNoTweets() {
    tweetsContainer.innerHTML = `
        <div class="no-tweets" id="noTweets">
            <i class="fas fa-dove"></i>
            <p>No tweets found. Be the first to tweet!</p>
        </div>
    `;
}

// Show Status Message
function showStatus(message, type = 'info') {
    const statusElement = statusMessage;
    statusElement.textContent = message;
    statusElement.className = `status-message ${type} show`;
    
    setTimeout(() => {
        statusElement.classList.remove('show');
    }, 4000);
}

// Show/Hide Loading Overlay
function showLoading(show) {
    loadingOverlay.style.display = show ? 'flex' : 'none';
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize app when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}