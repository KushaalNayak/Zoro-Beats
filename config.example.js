// ZoroBeats Configuration Example
// Copy this file to config.js and replace with your actual API keys

module.exports = {
    // YouTube Data API v3 Key
    // Get your key from: https://console.cloud.google.com/apis/credentials
    YOUTUBE_API_KEY: "AIzaSyBHuUtkGz6LdfeSw125y6GqI8SHyfn71Ys",
    
    // Server Configuration
    PORT: process.env.PORT || 3000,
    
    // Socket.IO Configuration
    SOCKET_SERVER_URL: "http://localhost:3000",
    
    // CORS Configuration
    CORS_ORIGIN: "*", // Change this in production
    
    // API Rate Limiting
    MAX_REQUESTS_PER_MINUTE: 100,
    
    // Room Configuration
    MAX_ROOM_SIZE: 50,
    MAX_MESSAGES_PER_ROOM: 100,
    
    // Development Mode
    NODE_ENV: process.env.NODE_ENV || "development"
};

/*
HOW TO SET UP YOUR YOUTUBE API KEY:

1. Go to Google Cloud Console: https://console.cloud.google.com/
2. Create a new project or select existing one
3. Enable YouTube Data API v3:
   - Go to "APIs & Services" > "Library"
   - Search for "YouTube Data API v3"
   - Click "Enable"
4. Create API credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "API Key"
   - Copy the generated key
5. Replace "YOUR_YOUTUBE_API_KEY_HERE" with your actual key
6. Save as config.js (not config.example.js)

IMPORTANT SECURITY NOTES:
- Never commit your actual API key to version control
- Add config.js to your .gitignore file
- Use environment variables in production
- Set up API key restrictions in Google Cloud Console
*/
