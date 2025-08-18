# Twitter DApp - Decentralized Social Network

A beautiful, modern decentralized Twitter application built on Ethereum blockchain that allows users to create tweets, like/unlike tweets, and view tweets from specific users.

## Features

- 🔗 **MetaMask Integration** - Connect your Ethereum wallet
- 📝 **Create Tweets** - Post messages to the blockchain (max 280 characters)
- ❤️ **Like/Unlike Tweets** - Interact with tweets using smart contract functions
- 👤 **User Search** - Find and view tweets from specific Ethereum addresses
- 🎨 **Modern UI/UX** - Beautiful, responsive design with smooth animations
- 📱 **Mobile Responsive** - Works perfectly on all devices

## Smart Contract

- **Contract Address**: `0x3BFe9004D47c5079D7807C0081cBE974B71907D9`
- **Functions**:
  - `makeTweet(string _tweet)` - Create a new tweet
  - `likeTweet(uint256 _tweetId)` - Like a specific tweet
  - `unlikeTweet(uint256 _tweetId)` - Unlike a specific tweet
  - `getTweetsByUser(address _user)` - Get all tweets from a user

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd twitter-dapp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install MetaMask**
   - Download and install MetaMask browser extension
   - Create or import an Ethereum wallet
   - Connect to your preferred network

4. **Run the application**
   ```bash
   npm start
   ```
   The app will open at `http://localhost:3000`

## Usage

1. **Connect Wallet**
   - Click "Connect MetaMask" button
   - Approve the connection in MetaMask

2. **Create Tweets**
   - Type your message (max 280 characters)
   - Click "Tweet" button
   - Confirm the transaction in MetaMask

3. **Search User Tweets**
   - Enter an Ethereum address in the search box
   - Click the search button to view their tweets

4. **Like/Unlike Tweets**
   - Click the heart icon to like a tweet
   - Click the broken heart icon to unlike a tweet
   - Confirm transactions in MetaMask

## Project Structure

```
twitter-dapp/
├── src/
│   ├── index.html          # Main HTML file
│   ├── css/
│   │   └── styles.css      # Modern CSS styles
│   ├── js/
│   │   ├── app.js          # Main application logic
│   │   └── web3.js         # Web3 utilities
│   └── contracts/
│       └── abi.json        # Smart contract ABI
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Blockchain**: Ethereum, Web3.js
- **Wallet**: MetaMask
- **Styling**: Modern CSS with gradients and animations
- **Icons**: Font Awesome

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

If you encounter any issues:
1. Make sure MetaMask is installed and connected
2. Check that you're on the correct network
3. Ensure you have sufficient ETH for gas fees
4. Check the browser console for error messages

## Future Enhancements

- [ ] Tweet threading
- [ ] User profiles
- [ ] Image uploads
- [ ] Real-time notifications
- [ ] Tweet analytics
- [ ] Dark mode theme