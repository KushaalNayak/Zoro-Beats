# ZoroBeats - Listen Together, Feel Together

A real-time synchronized music listening platform that allows friends to listen to music together, chat, and share the experience.

## Features

- 🎵 **Real-time Music Synchronization** - Everyone hears the same beat at the same time
- 👥 **Group Listening Rooms** - Create or join rooms with friends and family
- 💬 **Live Chat** - Share reactions and thoughts while music plays
- 📱 **Cross-Platform** - Works on desktop, tablet, and mobile devices
- 🔗 **YouTube Integration** - Search and play any YouTube video
- 🔒 **Secure & Private** - Your music sessions are private and secure

## Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ZoroBeats
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up YouTube API** (Required for music search)
   - Follow the [YouTube API Setup Guide](#youtube-api-setup) below

4. **Start the server**
   ```bash
   npm start
   ```

5. **Open your browser**
   - Login page: http://localhost:3000
   - Music room: http://localhost:3000/music-room

## YouTube API Setup

The YouTube integration requires a valid YouTube Data API v3 key. Follow these steps:

### Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable billing (required for API usage)

### Step 2: Enable YouTube Data API v3

1. In the Google Cloud Console, go to "APIs & Services" > "Library"
2. Search for "YouTube Data API v3"
3. Click on it and press "Enable"

### Step 3: Create API Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "API Key"
3. Copy the generated API key

### Step 4: Configure the API Key

1. Open `music-room.js` in your project
2. Replace the placeholder API key on line 2:
   ```javascript
   const YOUTUBE_API_KEY = "YOUR_ACTUAL_API_KEY_HERE";
   ```

### Step 5: Set API Quotas (Optional)

1. In Google Cloud Console, go to "APIs & Services" > "Quotas"
2. Find "YouTube Data API v3" > "Queries per day"
3. Click "Edit Quotas" to increase if needed (default is 10,000 queries/day)

## Troubleshooting

### YouTube API Issues

**Error: "Invalid YouTube API key"**
- Make sure you've replaced the placeholder API key in `music-room.js`
- Verify the API key is correct and not truncated
- Check that YouTube Data API v3 is enabled in your Google Cloud project

**Error: "API quota exceeded"**
- You've reached the daily limit (default: 10,000 queries)
- Wait until tomorrow or increase your quota in Google Cloud Console
- Consider implementing API key rotation for production use

**Error: "Video not found or removed"**
- The video may have been deleted or made private
- Try searching for a different video
- Some videos are not embeddable due to creator settings

### Connection Issues

**Can't connect to server**
- Make sure the server is running (`npm start`)
- Check that port 3000 is not blocked by firewall
- Verify Socket.IO is properly loaded

**Room joining issues**
- Ensure you're using a valid room ID
- Check that the room ID doesn't contain special characters
- Try creating a new room

### Player Issues

**Video won't play**
- Check your internet connection
- Some videos may be region-restricted
- Try refreshing the page and selecting the video again
- Ensure YouTube is accessible in your region

**Player controls not working**
- Make sure you're in a room before trying to control playback
- Check that the YouTube player has fully loaded
- Try refreshing the page

## API Usage Limits

- **Free Tier**: 10,000 queries per day
- **Paid Tier**: Up to 1,000,000 queries per day
- **Cost**: $5 per 1,000 queries after free tier

For production use, consider:
- Implementing API key rotation
- Adding request caching
- Setting up usage monitoring
- Using a paid API plan

## Development

### Project Structure
```
ZoroBeats/
├── index.html          # Login page
├── index.css           # Login page styles
├── login.js            # Login functionality
├── music-room.html     # Music room page
├── music-room.css      # Music room styles
├── music-room.js       # Music room functionality
├── server.js           # Socket.IO server
├── package.json        # Dependencies
└── README.md           # This file
```

### Dependencies
- **Frontend**: Socket.IO Client, YouTube IFrame API
- **Backend**: Express.js, Socket.IO, CORS
- **Styling**: Font Awesome, Google Fonts

### Running in Development
```bash
npm run dev  # Starts with nodemon for auto-restart
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Search existing GitHub issues
3. Create a new issue with detailed information

## Acknowledgments

- YouTube Data API v3 for music search
- Socket.IO for real-time communication
- Font Awesome for icons
- Google Fonts for typography 
