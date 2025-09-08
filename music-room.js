// Configuration
const YOUTUBE_API_KEY = "AIzaSyBlssCoVb-tRcO1iUOdp6ABXMH2cwfhvOY";
const SOCKET_SERVER_URL = "http://localhost:3000";

// Note: You need to get your own YouTube API key from Google Cloud Console
// Visit: https://console.cloud.google.com/apis/credentials
// Enable YouTube Data API v3 and create credentials

// YouTube API endpoints
const YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search";
const YOUTUBE_VIDEO_URL = "https://www.googleapis.com/youtube/v3/videos";

// DOM Elements
const roomIdInput = document.getElementById("roomId");
const joinBtn = document.getElementById("joinBtn");
const roomStatus = document.getElementById("roomStatus");
const musicControls = document.getElementById("musicControls");
const chatSection = document.getElementById("chatSection");
const youtubeSearch = document.getElementById("youtubeSearch");
const searchYoutubeBtn = document.getElementById("searchYoutubeBtn");
const searchResults = document.getElementById("searchResults");
const searchInfo = document.getElementById("searchInfo");
const youtubePlayerContainer = document.getElementById("youtubePlayerContainer");
const playYoutubeBtn = document.getElementById("playYoutubeBtn");
const pauseYoutubeBtn = document.getElementById("pauseYoutubeBtn");
const roomName = document.getElementById("roomName");
const userName = document.getElementById("userName");
const loadingOverlay = document.getElementById("loadingOverlay");
const toastContainer = document.getElementById("toastContainer");

// Chat elements
const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const onlineUsers = document.getElementById("onlineUsers");
const emojiPicker = document.getElementById("emojiPicker");
const emojiGrid = document.getElementById("emojiGrid");

// Share modal elements
const shareModal = document.getElementById("shareModal");
const shareRoomId = document.getElementById("shareRoomId");
const shareRoomLink = document.getElementById("shareRoomLink");

// Global variables
let socket;
let room = "";
let player;
let currentUser;
let onlineUsersCount = 0;
let recentlyPlayed = [];
let currentSong = null;
let isFloatingPlayerActive = false;

// Search suggestion function
window.searchSuggestion = function(query) {
    youtubeSearch.value = query;
    searchYoutube();
    showToast('info', `Searching for "${query}"...`);
};

// Emoji data
const emojiData = {
    recent: ['😀', '😍', '❤️', '🎵', '👍', '🔥', '😎', '🎉'],
    smileys: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕'],
    hearts: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '♥️', '💌', '💋', '💯', '💢', '💥', '💫', '💦', '💨', '🕳️', '💬', '🗨️', '🗯️', '💭', '💤'],
    music: ['🎵', '🎶', '🎼', '🎤', '🎧', '🎸', '🎹', '🎷', '🎺', '🎻', '🥁', '🎪', '🎭', '🎨', '🎬', '🎤', '🎧', '🎼', '🎹', '🥁', '🎷', '🎺', '🎻', '🎸', '🎤', '🎧', '🎼', '🎹', '🥁', '🎷', '🎺', '🎻', '🎸'],
    nature: ['🌱', '🌲', '🌳', '🌴', '🌵', '🌾', '🌿', '☘️', '🍀', '🍁', '🍂', '🍃', '🌺', '🌸', '🌼', '🌻', '🌞', '🌝', '🌛', '🌜', '🌚', '🌕', '🌖', '🌗', '🌘', '🌑', '🌒', '🌓', '🌔', '🌙', '🌎', '🌍', '🌏', '💫', '⭐', '🌟', '✨', '⚡', '☄️', '💥', '🔥', '🌪️', '🌈', '☀️', '🌤️', '⛅', '🌥️', '☁️', '🌦️', '🌧️', '⛈️', '🌩️', '🌨️', '☃️', '⛄', '❄️', '🌬️', '💨', '💧', '💦', '☔', '☂️', '🌊', '🌫️']
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
    setupEventListeners();
    loadUserInfo();
    initializeEmojiPicker();
    loadRecentlyPlayed();
    checkForRoomInURL();
    
    // Initialize floating player draggable functionality
    setTimeout(() => {
        const floatingPlayer = document.getElementById('floatingPlayer');
        if (floatingPlayer) {
            makeFloatingPlayerDraggable();
        }
    }, 1000);
});

// Check if user is authenticated
function checkAuthentication() {
    const user = sessionStorage.getItem('currentUser');
    if (!user) {
        showToast('error', 'Please login to access the music room');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return;
    }
    
    try {
        currentUser = JSON.parse(user);
    } catch (error) {
        console.error('Error parsing user data:', error);
        window.location.href = 'index.html';
    }
}

// Load user information
function loadUserInfo() {
    if (currentUser) {
        userName.textContent = currentUser.name || 'User';
    }
}

// Check for room ID in URL parameters
function checkForRoomInURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const roomFromURL = urlParams.get('room');
    if (roomFromURL) {
        roomIdInput.value = roomFromURL;
        showToast('info', `Room ID "${roomFromURL}" loaded from link`);
    }
}

// Setup event listeners
function setupEventListeners() {
    joinBtn.addEventListener("click", joinRoom);
    youtubeSearch.addEventListener("keydown", function(e) {
        if (e.key === "Enter") searchYoutube();
    });
    searchYoutubeBtn.addEventListener("click", searchYoutube);
    playYoutubeBtn.addEventListener("click", playYoutube);
    pauseYoutubeBtn.addEventListener("click", pauseYoutube);
    
    // Chat event listeners
    chatInput.addEventListener("keydown", function(e) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    // Input focus effects
    [roomIdInput, youtubeSearch, chatInput].forEach(input => {
        input.addEventListener('focus', handleInputFocus);
        input.addEventListener('blur', handleInputBlur);
    });
    
    // Close emoji picker when clicking outside
    document.addEventListener('click', function(e) {
        if (!emojiPicker.contains(e.target) && !e.target.closest('.emoji-btn')) {
            emojiPicker.classList.remove('show');
        }
    });
    
    // Close modal when clicking outside
    document.addEventListener('click', function(e) {
        if (e.target === shareModal) {
            closeShareModal();
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && !shareModal.classList.contains('hidden')) {
            closeShareModal();
        }
    });
}

// Handle input focus
function handleInputFocus(e) {
    const wrapper = e.target.parentElement;
    if (wrapper.classList.contains('input-wrapper') || wrapper.classList.contains('chat-input-wrapper')) {
        wrapper.style.transform = 'scale(1.02)';
    }
}

// Handle input blur
function handleInputBlur(e) {
    const wrapper = e.target.parentElement;
    if (wrapper.classList.contains('input-wrapper') || wrapper.classList.contains('chat-input-wrapper')) {
        wrapper.style.transform = 'scale(1)';
    }
}

// Join room functionality
async function joinRoom() {
    const enteredRoom = roomIdInput.value.trim();
    if (!enteredRoom) {
        showToast('error', 'Please enter a valid Room ID');
        return;
    }
    
    // Show loading state
    setButtonLoading(joinBtn, true);
    showLoadingOverlay(true);
    
    try {
        room = enteredRoom;
        
        // Initialize socket connection if not already connected
        if (!socket) {
            socket = io(SOCKET_SERVER_URL);
            setupSocketListeners();
        }
        
        // Join the room
        socket.emit("join-room", room);
        
        // Update UI
        roomName.textContent = room;
        musicControls.classList.remove("hidden");
        chatSection.classList.remove("hidden");
        roomStatus.textContent = `Successfully joined room: ${room}`;
        roomStatus.style.color = '#10b981';
        
        showToast('success', `Joined room: ${room}`);
        
        // Hide room section on mobile
        if (window.innerWidth <= 768) {
            document.querySelector('.room-section').style.display = 'none';
        }
        
    } catch (error) {
        console.error('Error joining room:', error);
        showToast('error', 'Failed to join room. Please try again.');
    } finally {
        setButtonLoading(joinBtn, false);
        showLoadingOverlay(false);
    }
}

// Setup socket listeners
function setupSocketListeners() {
    socket.on("connect", () => {
        console.log("Connected to server");
    });
    
    socket.on("disconnect", () => {
        console.log("Disconnected from server");
        showToast('warning', 'Connection lost. Trying to reconnect...');
    });
    
    socket.on("play-youtube", () => {
        if (player && typeof player.playVideo === "function") {
            player.playVideo();
            showToast('info', 'Video played by another user');
        }
    });
    
    socket.on("pause-youtube", () => {
        if (player && typeof player.pauseVideo === "function") {
            player.pauseVideo();
            showToast('info', 'Video paused by another user');
        }
    });
    
    // Chat events
    socket.on("chat-message", (data) => {
        addChatMessage(data);
    });
    
    socket.on("user-joined", (data) => {
        addSystemMessage(`${data.username} joined the room`);
        updateOnlineUsers(data.onlineUsers);
    });
    
    socket.on("user-left", (data) => {
        addSystemMessage(`${data.username} left the room`);
        updateOnlineUsers(data.onlineUsers);
    });
    
    socket.on("online-users", (data) => {
        updateOnlineUsers(data.count);
    });
    
    socket.on("connect_error", (error) => {
        console.error("Socket connection error:", error);
        showToast('error', 'Failed to connect to server');
    });
}

// Search YouTube functionality with improved error handling
async function searchYoutube() {
    const query = youtubeSearch.value.trim();
    if (!query) {
        showToast('error', 'Please enter a search term');
        searchResults.innerHTML = "";
        return;
    }
    
    // Show loading state
    setButtonLoading(searchYoutubeBtn, true);
    searchInfo.textContent = "";
    searchResults.innerHTML = '<div class="loading-search"><i class="fas fa-spinner fa-spin"></i> Searching...</div>';
    
    try {
        // Check if API key is valid
        if (!YOUTUBE_API_KEY || YOUTUBE_API_KEY.includes('placeholder') || YOUTUBE_API_KEY.length < 20) {
            throw new Error('Invalid YouTube API key. Please configure a valid API key.');
        }
        
        const searchParams = new URLSearchParams({
            part: 'snippet',
            type: 'video',
            videoEmbeddable: 'true',
            videoSyndicated: 'true',
            maxResults: '20',
            q: query,
            key: YOUTUBE_API_KEY,
            relevanceLanguage: 'en',
            regionCode: 'US'
        });
        
        const response = await fetch(`${YOUTUBE_SEARCH_URL}?${searchParams}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
            }
        });
        
        if (!response.ok) {
            if (response.status === 403) {
                throw new Error('YouTube API quota exceeded. Please try again later or contact support.');
            } else if (response.status === 400) {
                throw new Error('Invalid API key. Please check your YouTube API configuration.');
            } else {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
        }
        
        const data = await response.json();
        
        if (data.error) {
            console.error('YouTube API Error:', data.error);
            if (data.error.code === 403) {
                throw new Error('API quota exceeded. Please try again later.');
            } else if (data.error.code === 400) {
                throw new Error('Invalid API key or request. Please check configuration.');
            }
            throw new Error(data.error.message || 'YouTube API Error');
        }
        
        if (!data.items || data.items.length === 0) {
            searchResults.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search"></i>
                    <h3>No videos found</h3>
                    <p>Try searching for a different song, artist, or video</p>
                    <div class="search-suggestions">
                        <span class="suggestion" onclick="searchSuggestion('Shape of You')">Try: "Shape of You"</span>
                        <span class="suggestion" onclick="searchSuggestion('Blinding Lights')">Try: "Blinding Lights"</span>
                        <span class="suggestion" onclick="searchSuggestion('Dance Monkey')">Try: "Dance Monkey"</span>
                        <span class="suggestion" onclick="searchSuggestion('Bad Guy')">Try: "Bad Guy"</span>
                    </div>
                </div>`;
            return;
        }
        
        searchInfo.textContent = `Found ${data.items.length} results for "${query}"`;
        
        // Get video details for duration
        const videoIds = data.items.map(item => item.id.videoId).join(',');
        let videoDetails = null;
        
        try {
            const detailsResponse = await fetch(`${YOUTUBE_VIDEO_URL}?part=contentDetails&id=${videoIds}&key=${YOUTUBE_API_KEY}`);
            if (detailsResponse.ok) {
                videoDetails = await detailsResponse.json();
            }
        } catch (detailsError) {
            console.log('Could not fetch video details:', detailsError);
        }
        
                        // Filter out videos that might not be embeddable
                const embeddableVideos = data.items.filter(item => {
                    // Check if video has proper embeddable settings
                    return item.snippet && 
                           item.snippet.thumbnails && 
                           item.snippet.thumbnails.medium &&
                           !item.snippet.title.toLowerCase().includes('private') &&
                           !item.snippet.title.toLowerCase().includes('deleted');
                });
                
                if (embeddableVideos.length === 0) {
                    searchResults.innerHTML = `
                        <div class="no-results">
                            <i class="fas fa-exclamation-triangle"></i>
                            <h3>No playable videos found</h3>
                            <p>Try searching for a different song or artist</p>
                            <div class="search-suggestions">
                                <span class="suggestion" onclick="searchSuggestion('Shape of You')">Try: "Shape of You"</span>
                                <span class="suggestion" onclick="searchSuggestion('Blinding Lights')">Try: "Blinding Lights"</span>
                                <span class="suggestion" onclick="searchSuggestion('Dance Monkey')">Try: "Dance Monkey"</span>
                            </div>
                        </div>`;
                    return;
                }
                
                searchResults.innerHTML = embeddableVideos.map((item, index) => {
                    const duration = videoDetails?.items?.[index]?.contentDetails?.duration || null;
                    const formattedDuration = duration ? formatDuration(duration) : '';
                    
                    return `
                        <div class="yt-result-item" onclick="selectYoutubeVideo('${item.id.videoId}', '${item.snippet.title.replace(/'/g, "\\'")}', '${item.snippet.thumbnails.medium.url}', '${item.snippet.channelTitle}')">
                            <img 
                                src="${item.snippet.thumbnails.medium.url}"
                                alt="Thumbnail for ${item.snippet.title}"
                                class="yt-thumb"
                                onerror="this.src='https://via.placeholder.com/120x80/667eea/ffffff?text=Music'"
                            />
                            <div class="yt-result-content">
                                <div class="yt-result-title">${item.snippet.title}</div>
                                <div class="yt-result-channel">
                                    <i class="fas fa-user"></i>
                                    ${item.snippet.channelTitle}
                                </div>
                                <div class="yt-result-duration">
                                    <i class="fas fa-clock"></i>
                                    ${formattedDuration || 'Unknown duration'}
                                </div>
                            </div>
                            <div class="yt-result-action">
                                <i class="fas fa-play"></i>
                            </div>
                        </div>
                    `;
                }).join("");
        
    } catch (error) {
        console.error('YouTube search error:', error);
        
        if (error.message.includes('API key')) {
            searchResults.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>YouTube API Configuration Required</h3>
                    <p>To use YouTube search, you need to configure a valid YouTube API key.</p>
                    <div class="api-setup-steps">
                        <h4>Setup Steps:</h4>
                        <ol>
                            <li>Go to <a href="https://console.cloud.google.com/apis/credentials" target="_blank">Google Cloud Console</a></li>
                            <li>Create a new project or select existing one</li>
                            <li>Enable YouTube Data API v3</li>
                            <li>Create API credentials (API Key)</li>
                            <li>Replace the API key in music-room.js</li>
                        </ol>
                    </div>
                    <div class="search-suggestions">
                        <span class="suggestion" onclick="searchSuggestion('Shape of You')">Try: "Shape of You"</span>
                        <span class="suggestion" onclick="searchSuggestion('Blinding Lights')">Try: "Blinding Lights"</span>
                        <span class="suggestion" onclick="searchSuggestion('Dance Monkey')">Try: "Dance Monkey"</span>
                    </div>
                </div>`;
        } else if (error.message.includes('quota')) {
            searchResults.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>YouTube API Quota Exceeded</h3>
                    <p>Daily search limit reached. Please try again tomorrow or upgrade your API quota.</p>
                    <div class="search-suggestions">
                        <span class="suggestion" onclick="searchSuggestion('Shape of You')">Try: "Shape of You"</span>
                        <span class="suggestion" onclick="searchSuggestion('Blinding Lights')">Try: "Blinding Lights"</span>
                        <span class="suggestion" onclick="searchSuggestion('Dance Monkey')">Try: "Dance Monkey"</span>
                    </div>
                    <button class="btn-retry" onclick="searchYoutube()">
                        <i class="fas fa-redo"></i>
                        Try Again
                    </button>
                </div>`;
        } else {
            searchResults.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Search temporarily unavailable</h3>
                    <p>We're having trouble connecting to YouTube. Please try again in a few moments.</p>
                    <div class="search-suggestions">
                        <span class="suggestion" onclick="searchSuggestion('Shape of You')">Try: "Shape of You"</span>
                        <span class="suggestion" onclick="searchSuggestion('Blinding Lights')">Try: "Blinding Lights"</span>
                        <span class="suggestion" onclick="searchSuggestion('Dance Monkey')">Try: "Dance Monkey"</span>
                    </div>
                    <button class="btn-retry" onclick="searchYoutube()">
                        <i class="fas fa-redo"></i>
                        Try Again
                    </button>
                </div>`;
        }
        showToast('error', error.message);
    } finally {
        setButtonLoading(searchYoutubeBtn, false);
    }
}

// Helper function to format duration
function formatDuration(duration) {
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    const hours = (match[1] || '').replace('H', '');
    const minutes = (match[2] || '').replace('M', '');
    const seconds = (match[3] || '').replace('S', '');
    
    let result = '';
    if (hours) result += `${hours}:`;
    result += `${minutes.padStart(2, '0')}:`;
    result += seconds.padStart(2, '0');
    
    return result;
}

// Validate video before playing
async function validateVideo(videoId) {
    try {
        const response = await fetch(`${YOUTUBE_VIDEO_URL}?part=status&id=${videoId}&key=${YOUTUBE_API_KEY}`);
        const data = await response.json();
        
        if (data.error || !data.items || data.items.length === 0) {
            return false;
        }
        
        const video = data.items[0];
        return video.status && video.status.embeddable;
    } catch (error) {
        console.error('Error validating video:', error);
        return false;
    }
}

// Select YouTube video
window.selectYoutubeVideo = async function(videoId, title = '', thumbnail = '', channelTitle = '') {
    try {
        // Validate input parameters
        if (!videoId || videoId.trim() === '') {
            throw new Error('Invalid video ID provided');
        }
        
        // Show loading state
        searchResults.innerHTML = "";
        youtubePlayerContainer.innerHTML = '<div class="loading-player"><i class="fas fa-spinner fa-spin"></i> Loading video...</div>';
        playYoutubeBtn.style.display = "flex";
        pauseYoutubeBtn.style.display = "flex";
        
        // Disable controls while loading
        playYoutubeBtn.disabled = true;
        pauseYoutubeBtn.disabled = true;
        
        // Destroy existing player if any
        if (player) {
            try {
                player.destroy();
                player = null;
            } catch (destroyError) {
                console.log('Error destroying existing player:', destroyError);
            }
        }
        
        // Check if YouTube API is loaded
        if (typeof YT === 'undefined' || !YT.Player) {
            throw new Error('YouTube API not loaded. Please refresh the page and try again.');
        }
        
        // Store current song info
        currentSong = {
            videoId: videoId,
            title: title || 'Unknown Title',
            thumbnail: thumbnail || 'https://via.placeholder.com/120x80/667eea/ffffff?text=Music',
            channelTitle: channelTitle || 'Unknown Artist',
            timestamp: Date.now()
        };
        
        // Add to recently played
        addToRecentlyPlayed(currentSong);
        
        // Update floating player
        updateFloatingPlayer(currentSong);
        
        // Create player container
        youtubePlayerContainer.innerHTML = '<div id="ytplayer"></div>';
        
        // Prevent any navigation from the player container
        youtubePlayerContainer.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
        });
        
        // Create new player with better error handling
        player = new YT.Player("ytplayer", {
            height: "360",
            width: "100%",
            videoId: videoId,
            playerVars: {
                modestbranding: 1,
                rel: 0,
                controls: 1,
                fs: 0,
                iv_load_policy: 3,
                disablekb: 0,
                autoplay: 0,
                origin: window.location.origin,
                enablejsapi: 1,
                playsinline: 1,
                showinfo: 0,
                color: 'white',
                theme: 'dark'
            },
            events: {
                onReady: onPlayerReady,
                onStateChange: onPlayerStateChange,
                onError: onPlayerError
            }
        });
        
        showToast('success', title ? `Loading: ${title}` : 'Video loading...');
        
        // Show library section after song selection
        showLibrarySection();
        
        // Load similar songs
        loadSimilarSongs(title);
        
    } catch (error) {
        console.error('Error creating YouTube player:', error);
        
        showToast('error', 'Failed to load video. Please try again.');
        youtubePlayerContainer.innerHTML = `
            <div class="player-error">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Video Loading Failed</h3>
                <p>Unable to load the selected video. Please try another video or refresh the page.</p>
                <button class="btn-retry" onclick="searchYoutube()">
                    <i class="fas fa-search"></i>
                    Search Another Video
                </button>
            </div>`;
    }
};

// YouTube player ready event
function onPlayerReady(event) {
    console.log("YouTube player ready");
    playYoutubeBtn.disabled = false;
    pauseYoutubeBtn.disabled = false;
    showToast('success', 'Video ready to play!');
    
    // Prevent any redirects by disabling click events on the iframe
    const iframe = document.querySelector('#ytplayer iframe');
    if (iframe) {
        iframe.style.pointerEvents = 'auto';
        
        // Add event listener to prevent navigation
        iframe.addEventListener('load', function() {
            try {
                // This prevents the iframe from navigating away
                iframe.contentWindow.addEventListener('beforeunload', function(e) {
                    e.preventDefault();
                    e.returnValue = '';
                });
            } catch (error) {
                // Cross-origin restrictions might prevent this, but that's okay
                console.log('Could not add navigation prevention to iframe');
            }
        });
    }
}

// YouTube player state change event
function onPlayerStateChange(event) {
    console.log("Player state changed:", event.data);
    
    // Handle different player states
    switch(event.data) {
        case YT.PlayerState.PLAYING:
            showToast('info', 'Video is now playing');
            // Update floating player play button
            const floatingPlayBtn = document.getElementById('floatingPlayBtn');
            if (floatingPlayBtn) {
                floatingPlayBtn.innerHTML = '<i class="fas fa-pause"></i>';
            }
            break;
        case YT.PlayerState.PAUSED:
            showToast('info', 'Video paused');
            // Update floating player play button
            const floatingPauseBtn = document.getElementById('floatingPlayBtn');
            if (floatingPauseBtn) {
                floatingPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
            }
            break;
        case YT.PlayerState.ENDED:
            showToast('info', 'Video ended');
            // Don't auto-play next song - let user choose
            break;
        case YT.PlayerState.BUFFERING:
            showToast('info', 'Video buffering...');
            break;
    }
}

// YouTube player error event
function onPlayerError(event) {
    console.error("YouTube player error:", event.data);
    
    const errorMessages = {
        2: "Invalid video ID or video not found",
        5: "HTML5 player error",
        100: "Video not found or removed",
        101: "Video not embeddable",
        150: "Video not embeddable"
    };
    
    const errorMessage = errorMessages[event.data] || "Unknown player error";
    
    showToast('error', `Video not available: ${errorMessage}`);
    
    youtubePlayerContainer.innerHTML = `
        <div class="player-error">
            <i class="fas fa-exclamation-triangle"></i>
            <h3>Video Not Available</h3>
            <p>This video cannot be played. Try searching for another version.</p>
            <button class="btn-retry" onclick="searchYoutube()">
                <i class="fas fa-search"></i>
                Search Another Video
            </button>
        </div>`;
}

// Play YouTube video
function playYoutube() {
    if (player && typeof player.playVideo === "function") {
        player.playVideo();
        if (socket && room) {
            socket.emit("sync-play-youtube", room);
        }
        showToast('success', 'Playing video');
    }
}

// Pause YouTube video
function pauseYoutube() {
    if (player && typeof player.pauseVideo === "function") {
        player.pauseVideo();
        if (socket && room) {
            socket.emit("sync-pause-youtube", room);
        }
        showToast('success', 'Video paused');
    }
}

// Chat Functions
function sendMessage() {
    const message = chatInput.value.trim();
    if (!message) return;
    
    if (socket && room) {
        socket.emit("chat-message", {
            room: room,
            message: message,
            username: currentUser.name,
            userId: currentUser.email
        });
        
        // Add message to chat immediately (optimistic update)
        addChatMessage({
            message: message,
            username: currentUser.name,
            userId: currentUser.email,
            timestamp: new Date().toISOString()
        }, true);
        
        chatInput.value = "";
    }
}

function addChatMessage(data, isOwn = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${isOwn ? 'own' : ''}`;
    
    const timestamp = new Date(data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const avatar = data.username ? data.username.charAt(0).toUpperCase() : 'U';
    
    messageDiv.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">
            <div class="message-header">
                <span class="message-username">${data.username || 'Anonymous'}</span>
                <span class="message-time">${timestamp}</span>
            </div>
            <div class="message-bubble">${data.message}</div>
        </div>
    `;
    
    chatMessages.appendChild(messageDiv);
    scrollToBottom();
}

function addSystemMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'system-message';
    messageDiv.innerHTML = `
        <div class="system-bubble">
            <i class="fas fa-info-circle"></i>
            <span>${message}</span>
        </div>
    `;
    
    chatMessages.appendChild(messageDiv);
    scrollToBottom();
}

function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function updateOnlineUsers(count) {
    onlineUsersCount = count;
    onlineUsers.textContent = `${count} online`;
}

// Emoji Functions
function initializeEmojiPicker() {
    // Set default category
    showEmojiCategory('recent');
    
    // Add category click listeners
    document.querySelectorAll('.emoji-category').forEach(button => {
        button.addEventListener('click', function() {
            const category = this.dataset.category;
            
            // Update active state
            document.querySelectorAll('.emoji-category').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            showEmojiCategory(category);
        });
    });
}

function showEmojiCategory(category) {
    const emojis = emojiData[category] || emojiData.recent;
    
    emojiGrid.innerHTML = emojis.map(emoji => `
        <button class="emoji-item" onclick="insertEmoji('${emoji}')">
            ${emoji}
        </button>
    `).join('');
}

function insertEmoji(emoji) {
    const input = chatInput;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const text = input.value;
    
    input.value = text.substring(0, start) + emoji + text.substring(end);
    input.selectionStart = input.selectionEnd = start + emoji.length;
    input.focus();
    
    // Hide emoji picker
    emojiPicker.classList.remove('show');
}

function toggleEmojiPicker() {
    emojiPicker.classList.toggle('show');
    if (emojiPicker.classList.contains('show')) {
        emojiPicker.focus();
    }
}

// Room Sharing Functions
function shareRoom() {
    if (!room) {
        showToast('error', 'You must be in a room to share it');
        return;
    }
    
    // Update modal content
    shareRoomId.textContent = room;
    const roomLink = `${window.location.origin}/music-room?room=${encodeURIComponent(room)}`;
    shareRoomLink.value = roomLink;
    
    // Show modal
    shareModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeShareModal() {
    shareModal.classList.add('hidden');
    document.body.style.overflow = 'auto';
}

function copyRoomId() {
    navigator.clipboard.writeText(room).then(() => {
        showToast('success', 'Room ID copied to clipboard!');
    }).catch(() => {
        showToast('error', 'Failed to copy room ID');
    });
}

function copyRoomLink() {
    const roomLink = shareRoomLink.value;
    navigator.clipboard.writeText(roomLink).then(() => {
        showToast('success', 'Room link copied to clipboard!');
    }).catch(() => {
        showToast('error', 'Failed to copy room link');
    });
}

function shareToWhatsApp() {
    const text = `Join my music room on ZoroBeats! Room ID: ${room}\n\n${shareRoomLink.value}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
}

function shareToTelegram() {
    const text = `Join my music room on ZoroBeats! Room ID: ${room}\n\n${shareRoomLink.value}`;
    const url = `https://t.me/share/url?url=${encodeURIComponent(shareRoomLink.value)}&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
}

function shareToEmail() {
    const subject = 'Join my ZoroBeats music room!';
    const body = `Hey! I'm listening to music on ZoroBeats and I'd love for you to join me!\n\nRoom ID: ${room}\n\nClick this link to join: ${shareRoomLink.value}\n\nSee you there! 🎵`;
    const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(url);
}

// Set button loading state
function setButtonLoading(button, loading) {
    if (loading) {
        button.classList.add('loading');
        button.disabled = true;
    } else {
        button.classList.remove('loading');
        button.disabled = false;
    }
}

// Show/hide loading overlay
function showLoadingOverlay(show) {
    if (show) {
        loadingOverlay.classList.remove('hidden');
    } else {
        loadingOverlay.classList.add('hidden');
    }
}

// Show toast notification
function showToast(type, message, title = null) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const iconMap = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    const titleMap = {
        success: 'Success',
        error: 'Error',
        warning: 'Warning',
        info: 'Info'
    };
    
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas ${iconMap[type]}"></i>
        </div>
        <div class="toast-content">
            <div class="toast-title">${title || titleMap[type]}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

// Logout functionality
window.logout = function() {
    // Clear session data
    sessionStorage.removeItem('currentUser');
    localStorage.removeItem('rememberedUser');
    
    // Disconnect socket if connected
    if (socket) {
        socket.disconnect();
    }
    
    // Redirect to login page
    window.location.href = 'index.html';
};

// Create Room functionality
function createRoom() {
    // Generate a random room ID (e.g., room-AB12CD)
    const roomId = 'room-' + Math.random().toString(36).substr(2, 6).toUpperCase();
    document.getElementById('createdRoomId').textContent = roomId;
    document.getElementById('createdRoomDisplay').classList.remove('hidden');
}

function copyCreatedRoomId() {
    const roomId = document.getElementById('createdRoomId').textContent;
    navigator.clipboard.writeText(roomId);
    showToast('Room ID copied!');
}

// Library and Recommendations Functions
function addToRecentlyPlayed(song) {
    // Remove if already exists
    recentlyPlayed = recentlyPlayed.filter(s => s.videoId !== song.videoId);
    
    // Add to beginning
    recentlyPlayed.unshift(song);
    
    // Keep only last 10 songs
    if (recentlyPlayed.length > 10) {
        recentlyPlayed = recentlyPlayed.slice(0, 10);
    }
    
    // Save to localStorage
    localStorage.setItem('recentlyPlayed', JSON.stringify(recentlyPlayed));
    
    // Update UI
    updateRecentlyPlayedUI();
}

function updateRecentlyPlayedUI() {
    const container = document.getElementById('recentlyPlayed');
    if (!container) return;
    
    if (recentlyPlayed.length === 0) {
        container.innerHTML = '<div class="empty-library">No recently played songs</div>';
        return;
    }
    
    container.innerHTML = recentlyPlayed.map(song => `
        <div class="library-item" onclick="selectYoutubeVideo('${song.videoId}', '${song.title.replace(/'/g, "\\'")}', '${song.thumbnail}', '${song.channelTitle}')">
            <img src="${song.thumbnail}" alt="${song.title}" onerror="this.src='https://via.placeholder.com/80x60/667eea/ffffff?text=Music'">
            <div class="library-item-info">
                <div class="library-item-title">${song.title}</div>
                <div class="library-item-artist">${song.channelTitle}</div>
            </div>
        </div>
    `).join('');
}

function loadSimilarSongs(currentTitle) {
    const container = document.getElementById('similarSongs');
    if (!container) return;
    
    // Show loading state
    container.innerHTML = '<div class="loading-library"><i class="fas fa-spinner fa-spin"></i> Loading similar songs...</div>';
    
    // Extract keywords from current title
    const keywords = extractKeywords(currentTitle);
    
    // Search for similar songs
    searchSimilarSongs(keywords).then(songs => {
        if (songs && songs.length > 0) {
            container.innerHTML = songs.map(song => `
                <div class="library-item" onclick="selectYoutubeVideo('${song.videoId}', '${song.title.replace(/'/g, "\\'")}', '${song.thumbnail}', '${song.channelTitle}')">
                    <img src="${song.thumbnail}" alt="${song.title}" onerror="this.src='https://via.placeholder.com/80x60/667eea/ffffff?text=Music'">
                    <div class="library-item-info">
                        <div class="library-item-title">${song.title}</div>
                        <div class="library-item-artist">${song.channelTitle}</div>
                    </div>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<div class="empty-library">No similar songs found</div>';
        }
    }).catch(error => {
        console.error('Error loading similar songs:', error);
        container.innerHTML = '<div class="empty-library">Unable to load similar songs</div>';
    });
}

function extractKeywords(title) {
    // Remove common words and extract meaningful keywords
    const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    const words = title.toLowerCase().split(/\s+/);
    return words.filter(word => word.length > 2 && !commonWords.includes(word)).slice(0, 3);
}

async function searchSimilarSongs(keywords) {
    if (!keywords.length) return [];
    
    const query = keywords.join(' ');
    
    try {
        const searchParams = new URLSearchParams({
            part: 'snippet',
            type: 'video',
            videoEmbeddable: 'true',
            videoSyndicated: 'true',
            maxResults: '6',
            q: query,
            key: YOUTUBE_API_KEY,
            relevanceLanguage: 'en',
            regionCode: 'US'
        });
        
        const response = await fetch(`${YOUTUBE_SEARCH_URL}?${searchParams}`);
        const data = await response.json();
        
        if (data.error || !data.items) return [];
        
        return data.items.map(item => ({
            videoId: item.id.videoId,
            title: item.snippet.title,
            thumbnail: item.snippet.thumbnails.medium.url,
            channelTitle: item.snippet.channelTitle
        }));
    } catch (error) {
        console.error('Error searching similar songs:', error);
        return [];
    }
}

function loadPopularSongs() {
    const container = document.getElementById('popularSongs');
    if (!container) return;
    
    const popularSongs = [
        { videoId: 'y6120QOlsfU', title: 'Ed Sheeran - Shape of You', channelTitle: 'Ed Sheeran', thumbnail: 'https://img.youtube.com/vi/y6120QOlsfU/mqdefault.jpg' },
        { videoId: '0KSOMA3QBU0', title: 'The Weeknd - Blinding Lights', channelTitle: 'TheWeekndVEVO', thumbnail: 'https://img.youtube.com/vi/0KSOMA3QBU0/mqdefault.jpg' },
        { videoId: 'fJ9rUzIMcZQ', title: 'Queen – Bohemian Rhapsody', channelTitle: 'Queen Official', thumbnail: 'https://img.youtube.com/vi/fJ9rUzIMcZQ/mqdefault.jpg' },
        { videoId: 'kJQP7kiw5Fk', title: 'Luis Fonsi - Despacito ft. Daddy Yankee', channelTitle: 'Luis Fonsi', thumbnail: 'https://img.youtube.com/vi/kJQP7kiw5Fk/mqdefault.jpg' },
        { videoId: '9bZkp7q19f0', title: 'PSY - GANGNAM STYLE', channelTitle: 'officialpsy', thumbnail: 'https://img.youtube.com/vi/9bZkp7q19f0/mqdefault.jpg' },
        { videoId: 'dQw4w9WgXcQ', title: 'Rick Astley - Never Gonna Give You Up', channelTitle: 'Rick Astley', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg' }
    ];
    
    container.innerHTML = popularSongs.map(song => `
        <div class="library-item" onclick="selectYoutubeVideo('${song.videoId}', '${song.title.replace(/'/g, "\\'")}', '${song.thumbnail}', '${song.channelTitle}')">
            <img src="${song.thumbnail}" alt="${song.title}" onerror="this.src='https://via.placeholder.com/80x60/667eea/ffffff?text=Music'">
            <div class="library-item-info">
                <div class="library-item-title">${song.title}</div>
                <div class="library-item-artist">${song.channelTitle}</div>
            </div>
        </div>
    `).join('');
}

function showLibrarySection() {
    const librarySection = document.getElementById('librarySection');
    if (librarySection) {
        librarySection.classList.remove('hidden');
        loadPopularSongs();
    }
}

function toggleLibrary() {
    const librarySection = document.getElementById('librarySection');
    const content = librarySection.querySelector('.library-content');
    const btn = librarySection.querySelector('.btn-minimize i');
    
    if (content.style.display === 'none') {
        content.style.display = 'block';
        btn.className = 'fas fa-chevron-up';
    } else {
        content.style.display = 'none';
        btn.className = 'fas fa-chevron-down';
    }
}

// Floating Player Functions
function updateFloatingPlayer(song) {
    const floatingPlayer = document.getElementById('floatingPlayer');
    const thumbnail = document.getElementById('floatingThumbnail');
    const title = document.getElementById('floatingSongTitle');
    const artist = document.getElementById('floatingSongArtist');
    
    if (song && song.thumbnail) {
        thumbnail.src = song.thumbnail;
    }
    title.textContent = song ? song.title : 'No song playing';
    artist.textContent = song ? song.channelTitle : 'Unknown Artist';
    
    // Show floating player
    floatingPlayer.classList.remove('hidden');
    isFloatingPlayerActive = true;
    
    // Ensure floating player is properly positioned
    setTimeout(() => {
        // Make floating player draggable
        makeFloatingPlayerDraggable();
        
        // Ensure it's visible and in bounds
        const rect = floatingPlayer.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) {
            // Reset to default position if not properly rendered
            resetFloatingPlayerPosition();
        }
    }, 100);
}

function makeFloatingPlayerDraggable() {
    const floatingPlayer = document.getElementById('floatingPlayer');
    if (!floatingPlayer) return;
    
    let isDragging = false;
    let currentX;
    let currentY;
    let initialX;
    let initialY;
    let xOffset = 0;
    let yOffset = 0;
    
    // Load saved position
    loadFloatingPlayerPosition(floatingPlayer);
    
    floatingPlayer.addEventListener('mousedown', dragStart);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', dragEnd);
    
    // Touch events for mobile
    floatingPlayer.addEventListener('touchstart', dragStart);
    document.addEventListener('touchmove', drag);
    document.addEventListener('touchend', dragEnd);
    
    function dragStart(e) {
        if (e.type === 'touchstart') {
            initialX = e.touches[0].clientX - xOffset;
            initialY = e.touches[0].clientY - yOffset;
        } else {
            initialX = e.clientX - xOffset;
            initialY = e.clientY - yOffset;
        }
        
        if (e.target === floatingPlayer || floatingPlayer.contains(e.target)) {
            isDragging = true;
        }
    }
    
    function drag(e) {
        if (isDragging) {
            e.preventDefault();
            
            if (e.type === 'touchmove') {
                currentX = e.touches[0].clientX - initialX;
                currentY = e.touches[0].clientY - initialY;
            } else {
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;
            }
            
            xOffset = currentX;
            yOffset = currentY;
            
            // Calculate new position
            const rect = floatingPlayer.getBoundingClientRect();
            const windowWidth = window.innerWidth;
            const windowHeight = window.innerHeight;
            
            // Constrain to window bounds
            let newX = currentX;
            let newY = currentY;
            
            if (newX < 0) newX = 0;
            if (newY < 0) newY = 0;
            if (newX + rect.width > windowWidth) newX = windowWidth - rect.width;
            if (newY + rect.height > windowHeight) newY = windowHeight - rect.height;
            
            // Apply new position
            floatingPlayer.style.transform = `translate(${newX}px, ${newY}px)`;
            floatingPlayer.style.right = 'auto';
            floatingPlayer.style.bottom = 'auto';
            floatingPlayer.style.left = 'auto';
            floatingPlayer.style.top = 'auto';
        }
    }
    
    function dragEnd() {
        initialX = currentX;
        initialY = currentY;
        isDragging = false;
        
        // Save position after dragging
        saveFloatingPlayerPosition(floatingPlayer);
    }
}

function saveFloatingPlayerPosition(floatingPlayer) {
    try {
        const transform = floatingPlayer.style.transform;
        if (transform && transform !== 'none') {
            const match = transform.match(/translate\(([^,]+)px,\s*([^)]+)px\)/);
            if (match) {
                const x = parseFloat(match[1]);
                const y = parseFloat(match[2]);
                localStorage.setItem('floatingPlayerPosition', JSON.stringify({ x, y }));
            }
        }
    } catch (error) {
        console.log('Could not save floating player position:', error);
    }
}

function loadFloatingPlayerPosition(floatingPlayer) {
    try {
        const saved = localStorage.getItem('floatingPlayerPosition');
        if (saved) {
            const position = JSON.parse(saved);
            const rect = floatingPlayer.getBoundingClientRect();
            const windowWidth = window.innerWidth;
            const windowHeight = window.innerHeight;
            
            // Check if saved position is still valid
            if (position.x >= 0 && position.y >= 0 && 
                position.x + rect.width <= windowWidth && 
                position.y + rect.height <= windowHeight) {
                
                floatingPlayer.style.transform = `translate(${position.x}px, ${position.y}px)`;
                floatingPlayer.style.right = 'auto';
                floatingPlayer.style.bottom = 'auto';
                floatingPlayer.style.left = 'auto';
                floatingPlayer.style.top = 'auto';
                
                xOffset = position.x;
                yOffset = position.y;
            }
        }
    } catch (error) {
        console.log('Could not load floating player position:', error);
    }
}

function toggleFloatingPlayer() {
    const floatingPlayer = document.getElementById('floatingPlayer');
    if (isFloatingPlayerActive) {
        floatingPlayer.classList.add('hidden');
        isFloatingPlayerActive = false;
    } else {
        floatingPlayer.classList.remove('hidden');
        isFloatingPlayerActive = true;
        
        // Ensure floating player is draggable when shown
        if (currentSong) {
            makeFloatingPlayerDraggable();
        }
    }
}

function floatingPlayPause() {
    if (player && typeof player.getPlayerState === "function") {
        try {
            const playerState = player.getPlayerState();
            if (playerState === YT.PlayerState.PLAYING) {
                player.pauseVideo();
                const floatingPlayBtn = document.getElementById('floatingPlayBtn');
                if (floatingPlayBtn) {
                    floatingPlayBtn.innerHTML = '<i class="fas fa-play"></i>';
                }
                showToast('info', 'Video paused');
            } else {
                player.playVideo();
                const floatingPlayBtn = document.getElementById('floatingPlayBtn');
                if (floatingPlayBtn) {
                    floatingPlayBtn.innerHTML = '<i class="fas fa-pause"></i>';
                }
                showToast('info', 'Video playing');
            }
        } catch (error) {
            console.error('Error controlling player:', error);
            showToast('error', 'Unable to control video playback');
        }
    } else {
        showToast('error', 'No video loaded');
    }
}

function floatingNext() {
    // Only play next song if user explicitly chooses to
    if (recentlyPlayed.length > 1) {
        const nextSong = recentlyPlayed[1];
        showToast('info', `Playing next song: ${nextSong.title}`);
        selectYoutubeVideo(nextSong.videoId, nextSong.title, nextSong.thumbnail, nextSong.channelTitle);
    } else {
        showToast('info', 'No more songs in queue');
    }
}

function resetFloatingPlayerPosition() {
    const floatingPlayer = document.getElementById('floatingPlayer');
    if (floatingPlayer) {
        floatingPlayer.style.transform = 'none';
        floatingPlayer.style.right = '20px';
        floatingPlayer.style.bottom = '20px';
        floatingPlayer.style.left = 'auto';
        floatingPlayer.style.top = 'auto';
        
        // Clear saved position
        localStorage.removeItem('floatingPlayerPosition');
        
        // Reset offset variables
        xOffset = 0;
        yOffset = 0;
        
        showToast('info', 'Floating player position reset');
    }
}

// Load recently played from localStorage on startup
function loadRecentlyPlayed() {
    const saved = localStorage.getItem('recentlyPlayed');
    if (saved) {
        try {
            recentlyPlayed = JSON.parse(saved);
            updateRecentlyPlayedUI();
        } catch (error) {
            console.error('Error loading recently played:', error);
        }
    }
}

// Export functions for global access
window.toggleEmojiPicker = toggleEmojiPicker;
window.sendMessage = sendMessage;
window.insertEmoji = insertEmoji;
window.shareRoom = shareRoom;
window.closeShareModal = closeShareModal;
window.copyRoomId = copyRoomId;
window.copyRoomLink = copyRoomLink;
window.shareToWhatsApp = shareToWhatsApp;
window.shareToTelegram = shareToTelegram;
window.shareToEmail = shareToEmail;
window.createRoom = createRoom;
window.copyCreatedRoomId = copyCreatedRoomId;
window.toggleLibrary = toggleLibrary;
window.toggleFloatingPlayer = toggleFloatingPlayer;
window.floatingPlayPause = floatingPlayPause;
window.floatingNext = floatingNext;
window.resetFloatingPlayerPosition = resetFloatingPlayerPosition;

// Add CSS for additional styling
const style = document.createElement('style');
style.textContent = `
    .loading-search,
    .no-results,
    .error-message,
    .player-error {
        text-align: center;
        padding: 40px 20px;
        color: #6b7280;
        font-size: 16px;
    }
    
    .loading-search {
        color: #667eea;
        font-weight: 500;
    }
    
    .error-message,
    .player-error {
        color: #ef4444;
        background: #fef2f2;
        border: 1px solid #fecaca;
        border-radius: 12px;
        margin: 20px 0;
    }
    
    .api-setup-steps {
        text-align: left;
        background: #f8fafc;
        padding: 20px;
        border-radius: 8px;
        margin: 20px 0;
        border: 1px solid #e5e7eb;
    }
    
    .api-setup-steps h4 {
        color: #374151;
        margin-bottom: 12px;
        font-size: 16px;
    }
    
    .api-setup-steps ol {
        color: #6b7280;
        line-height: 1.6;
    }
    
    .api-setup-steps a {
        color: #667eea;
        text-decoration: none;
        font-weight: 500;
    }
    
    .api-setup-steps a:hover {
        text-decoration: underline;
    }
    
    .search-suggestions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        justify-content: center;
        margin-top: 20px;
    }
    
    .suggestion {
        background: #667eea;
        color: white;
        padding: 8px 16px;
        border-radius: 20px;
        font-size: 14px;
        cursor: pointer;
        transition: all 0.3s ease;
        border: none;
    }
    
    .suggestion:hover {
        background: #5a67d8;
        transform: translateY(-2px);
    }
    
    .btn-retry {
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        border: none;
        padding: 12px 24px;
        border-radius: 12px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        margin-top: 16px;
    }
    
    .btn-retry:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
    }
    
    /* Library Section Styles */
    .library-section {
        background: rgba(255, 255, 255, 0.95);
        border-radius: 16px;
        margin-top: 24px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.2);
    }
    
    .library-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px 24px;
        border-bottom: 1px solid #e5e7eb;
    }
    
    .library-header h3 {
        font-size: 18px;
        font-weight: 600;
        color: #1f2937;
        display: flex;
        align-items: center;
        gap: 8px;
    }
    
    .btn-minimize {
        background: none;
        border: none;
        color: #6b7280;
        cursor: pointer;
        padding: 8px;
        border-radius: 8px;
        transition: all 0.3s ease;
    }
    
    .btn-minimize:hover {
        background: #f3f4f6;
        color: #374151;
    }
    
    .library-content {
        padding: 24px;
    }
    
    .library-section-group {
        margin-bottom: 32px;
    }
    
    .library-section-group h4 {
        font-size: 16px;
        font-weight: 600;
        color: #374151;
        margin-bottom: 16px;
        padding-bottom: 8px;
        border-bottom: 2px solid #e5e7eb;
    }
    
    .library-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 16px;
    }
    
    .library-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        border-radius: 12px;
        background: #f8fafc;
        border: 1px solid #e5e7eb;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .library-item:hover {
        background: #f1f5f9;
        border-color: #667eea;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
    }
    
    .library-item img {
        width: 60px;
        height: 45px;
        border-radius: 8px;
        object-fit: cover;
    }
    
    .library-item-info {
        flex: 1;
        min-width: 0;
    }
    
    .library-item-title {
        font-size: 14px;
        font-weight: 500;
        color: #1f2937;
        margin-bottom: 4px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    
    .library-item-artist {
        font-size: 12px;
        color: #6b7280;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    
    .empty-library {
        text-align: center;
        color: #9ca3af;
        font-style: italic;
        padding: 20px;
    }
    
    .loading-library {
        text-align: center;
        color: #667eea;
        font-weight: 500;
        padding: 20px;
    }
    
    .loading-library i {
        margin-right: 8px;
    }
    
    .loading-player {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 360px;
        background: #f8fafc;
        border-radius: 12px;
        color: #667eea;
        font-size: 16px;
        font-weight: 500;
    }
    
    .loading-player i {
        margin-right: 12px;
        font-size: 20px;
    }
    
    /* Floating Player Styles */
    .floating-player {
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 320px;
        background: rgba(255, 255, 255, 0.95);
        backdrop-filter: blur(20px);
        border-radius: 16px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
        border: 1px solid rgba(255, 255, 255, 0.2);
        z-index: 1000;
        transition: all 0.3s ease;
        cursor: move;
        user-select: none;
    }
    
    .floating-player.hidden {
        transform: translateX(100%);
        opacity: 0;
    }
    
    .floating-player:not(.hidden) {
        transform: none;
        opacity: 1;
    }
    
    .floating-player-content {
        padding: 16px;
    }
    
    .floating-player-info {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
    }
    
    .floating-thumbnail {
        position: relative;
        width: 60px;
        height: 45px;
        border-radius: 8px;
        overflow: hidden;
        flex-shrink: 0;
    }
    
    .floating-thumbnail img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    
    .floating-play-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 16px;
    }
    
    .floating-song-info {
        flex: 1;
        min-width: 0;
    }
    
    .floating-song-title {
        font-size: 14px;
        font-weight: 500;
        color: #1f2937;
        margin-bottom: 4px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    
    .floating-song-artist {
        font-size: 12px;
        color: #6b7280;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    
    .floating-controls {
        display: flex;
        gap: 8px;
        justify-content: center;
        flex-wrap: wrap;
    }
    
    .floating-btn {
        width: 36px;
        height: 36px;
        background: linear-gradient(135deg, #667eea, #764ba2);
        border: none;
        border-radius: 50%;
        color: white;
        cursor: pointer;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
    }
    
    .floating-btn:hover {
        transform: scale(1.1);
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    }
    
    .floating-btn[title]:hover::after {
        content: attr(title);
        position: absolute;
        bottom: 100%;
        left: 50%;
        transform: translateX(-50%);
        background: #1f2937;
        color: white;
        padding: 4px 8px;
        border-radius: 6px;
        font-size: 12px;
        white-space: nowrap;
        z-index: 1001;
        margin-bottom: 8px;
    }
    
    .floating-btn[title]:hover::before {
        content: '';
        position: absolute;
        bottom: 100%;
        left: 50%;
        transform: translateX(-50%);
        border: 4px solid transparent;
        border-top-color: #1f2937;
        margin-bottom: 4px;
        z-index: 1001;
    }
    
    /* Make sure buttons don't interfere with dragging */
    .floating-btn {
        cursor: pointer;
    }
    
    .floating-player .floating-btn {
        cursor: pointer;
    }
    
    /* Floating player drag indicator */
    .floating-player::before {
        content: '⋮⋮';
        position: absolute;
        top: 8px;
        right: 8px;
        color: #9ca3af;
        font-size: 12px;
        pointer-events: none;
        opacity: 0.7;
    }
    
    .floating-player:hover::before {
        opacity: 1;
        color: #667eea;
    }
    
    /* Floating player animation */
    .floating-player {
        animation: floatIn 0.3s ease-out;
    }
    
    @keyframes floatIn {
        from {
            transform: translateY(20px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
    
    /* Floating player responsive design */
    @media (max-width: 768px) {
        .floating-player {
            width: calc(100vw - 40px);
            right: 20px;
            left: 20px;
            bottom: 20px;
        }
        
        .floating-player-content {
            padding: 12px;
        }
        
        .floating-thumbnail {
            width: 50px;
            height: 38px;
        }
        
        .floating-song-title {
            font-size: 13px;
        }
        
        .floating-song-artist {
            font-size: 11px;
        }
        
        .floating-btn {
            width: 32px;
            height: 32px;
        }
    }
    
    /* Player Container Improvements */
    .player-container {
        margin-bottom: 24px;
        border-radius: 12px;
        overflow: hidden;
        background: #f8fafc;
        border: 1px solid #e5e7eb;
        position: relative;
    }
    
    .player-container iframe {
        width: 100%;
        border-radius: 12px;
        pointer-events: auto;
    }
    
    /* Prevent external navigation */
    .player-container::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 1;
        pointer-events: none;
    }
    
    /* Dark Theme Chat Improvements */
    .chat-section {
        background: rgba(17, 24, 39, 0.95);
        border-radius: 16px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        border: 1px solid rgba(55, 65, 81, 0.5);
    }
    
    .chat-header {
        padding: 20px 24px;
        border-bottom: 1px solid #374151;
        background: #1f2937;
        border-radius: 16px 16px 0 0;
    }
    
    .chat-header h3 {
        color: white;
    }
    
    .chat-status {
        color: #d1d5db;
    }
    
    .chat-messages {
        max-height: 400px;
        overflow-y: auto;
        padding: 16px;
        background: #111827;
    }
    
    .chat-messages::-webkit-scrollbar {
        width: 6px;
    }
    
    .chat-messages::-webkit-scrollbar-track {
        background: #1f2937;
        border-radius: 3px;
    }
    
    .chat-messages::-webkit-scrollbar-thumb {
        background: #4b5563;
        border-radius: 3px;
    }
    
    .chat-messages::-webkit-scrollbar-thumb:hover {
        background: #6b7280;
    }
    
    .chat-message {
        display: flex;
        gap: 12px;
        margin-bottom: 16px;
        animation: fadeIn 0.3s ease;
    }
    
    .chat-message.own {
        flex-direction: row-reverse;
    }
    
    .message-avatar {
        width: 32px;
        height: 32px;
        background: linear-gradient(135deg, #667eea, #764ba2);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 12px;
        font-weight: 600;
        flex-shrink: 0;
    }
    
    .message-content {
        flex: 1;
        max-width: 70%;
    }
    
    .message-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;
    }
    
    .message-username {
        font-size: 12px;
        font-weight: 600;
        color: #f9fafb;
    }
    
    .message-time {
        font-size: 10px;
        color: #9ca3af;
    }
    
    .message-bubble {
        background: #374151;
        padding: 8px 12px;
        border-radius: 12px;
        font-size: 14px;
        color: #f9fafb;
        line-height: 1.4;
        word-wrap: break-word;
        border: 1px solid #4b5563;
    }
    
    .chat-message.own .message-bubble {
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        border: 1px solid #667eea;
    }
    
    .system-message {
        text-align: center;
        margin: 16px 0;
    }
    
    .system-bubble {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        background: #1f2937;
        color: #d1d5db;
        padding: 8px 16px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 500;
        border: 1px solid #374151;
    }
    
    .system-bubble i {
        color: #667eea;
    }
    
    .welcome-message {
        text-align: center;
        color: #9ca3af;
        padding: 20px;
    }
    
    .welcome-message i {
        font-size: 24px;
        color: #667eea;
        margin-bottom: 8px;
    }
    
    .welcome-message p {
        color: #d1d5db;
        font-size: 14px;
    }
    
    /* Dark Theme Emoji Picker */
    .emoji-picker {
        position: absolute;
        bottom: 100%;
        left: 0;
        right: 0;
        background: #1f2937;
        border: 1px solid #374151;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        z-index: 100;
        display: none;
        max-height: 300px;
        overflow-y: auto;
    }
    
    .emoji-picker.show {
        display: block;
    }
    
    .emoji-categories {
        display: flex;
        border-bottom: 1px solid #374151;
        padding: 8px;
        background: #111827;
    }
    
    .emoji-category {
        background: none;
        border: none;
        padding: 8px 12px;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 16px;
        color: #d1d5db;
    }
    
    .emoji-category.active {
        background: #374151;
        color: #667eea;
    }
    
    .emoji-category:hover {
        background: #374151;
        color: #667eea;
    }
    
    .emoji-grid {
        display: grid;
        grid-template-columns: repeat(8, 1fr);
        gap: 4px;
        padding: 12px;
    }
    
    .emoji-item {
        background: none;
        border: none;
        padding: 8px;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 20px;
    }
    
    .emoji-item:hover {
        background: #374151;
        transform: scale(1.1);
    }
    
    /* Chat Input Dark Theme */
    .chat-input-container {
        background: #1f2937;
        border-top: 1px solid #374151;
        padding: 16px;
        border-radius: 0 0 16px 16px;
    }
    
    .chat-input-wrapper {
        background: #374151;
        border: 1px solid #4b5563;
        border-radius: 12px;
        padding: 8px 12px;
        display: flex;
        align-items: center;
        gap: 8px;
    }
    
    .chat-input-wrapper:focus-within {
        border-color: #667eea;
        box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
    }
    
    #chatInput {
        background: transparent;
        border: none;
        color: #f9fafb;
        font-size: 14px;
        flex: 1;
        outline: none;
    }
    
    #chatInput::placeholder {
        color: #9ca3af;
    }
    
    .emoji-btn {
        background: none;
        border: none;
        color: #9ca3af;
        cursor: pointer;
        padding: 4px;
        border-radius: 4px;
        transition: all 0.3s ease;
    }
    
    .emoji-btn:hover {
        color: #667eea;
        background: #374151;
    }
    
    .send-btn {
        background: linear-gradient(135deg, #667eea, #764ba2);
        border: none;
        color: white;
        padding: 8px 12px;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .send-btn:hover {
        transform: scale(1.05);
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    }
    
    .toast.info {
        border-left-color: #3b82f6;
    }
    
    .toast.info .toast-icon {
        color: #3b82f6;
    }
    
    .system-message {
        text-align: center;
        margin: 16px 0;
    }
    
    .system-bubble {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        background: #f3f4f6;
        color: #6b7280;
        padding: 8px 16px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 500;
    }
    
    .system-bubble i {
        color: #667eea;
    }
    
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }
    
    @media (max-width: 768px) {
        .room-section {
            transition: all 0.3s ease;
        }
        
        .room-section.hidden {
            display: none;
        }
        
        .search-suggestions {
            flex-direction: column;
            align-items: center;
        }
        
        .suggestion {
            width: 100%;
            max-width: 200px;
        }
        
        .library-grid {
            grid-template-columns: 1fr;
        }
        
        .floating-player {
            width: calc(100vw - 40px);
            right: 20px;
            left: 20px;
        }
        
        .emoji-grid {
            grid-template-columns: repeat(6, 1fr);
        }
    }
`;
document.head.appendChild(style);

// Handle page visibility change - Keep playing when tab changes
document.addEventListener('visibilitychange', function() {
    // Don't pause when changing tabs - let music continue playing
    // This allows background music playback
    if (document.hidden) {
        console.log('Tab hidden - music continues playing');
    } else {
        console.log('Tab visible - music continues playing');
    }
});

// Prevent navigation away from the app
window.addEventListener('beforeunload', function(e) {
    if (player && player.getPlayerState && player.getPlayerState() === YT.PlayerState.PLAYING) {
        e.preventDefault();
        e.returnValue = '';
    }
});

// Handle window focus to ensure player stays in app
window.addEventListener('focus', function() {
    // Ensure the player is still in the embedded mode
    if (player && typeof player.getPlayerState === "function") {
        const state = player.getPlayerState();
        if (state === YT.PlayerState.PLAYING || state === YT.PlayerState.PAUSED) {
            // Player is still active, ensure it's embedded
            const iframe = document.querySelector('#ytplayer iframe');
            if (iframe && iframe.src.includes('youtube.com')) {
                // Ensure the iframe stays embedded
                iframe.style.pointerEvents = 'auto';
            }
        }
    }
});

// Handle beforeunload event
window.addEventListener('beforeunload', function() {
    if (socket) {
        socket.disconnect();
    }
});

// Handle window resize to keep floating player in bounds
window.addEventListener('resize', function() {
    const floatingPlayer = document.getElementById('floatingPlayer');
    if (floatingPlayer && !floatingPlayer.classList.contains('hidden')) {
        const rect = floatingPlayer.getBoundingClientRect();
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        
        // Check if player is outside bounds
        if (rect.right > windowWidth || rect.bottom > windowHeight || rect.left < 0 || rect.top < 0) {
            // Reset to default position
            resetFloatingPlayerPosition();
        }
    }
});

// Ensure floating player is accessible
function ensureFloatingPlayerAccessible() {
    const floatingPlayer = document.getElementById('floatingPlayer');
    if (floatingPlayer && !floatingPlayer.classList.contains('hidden')) {
        // Check if player is visible and accessible
        const rect = floatingPlayer.getBoundingClientRect();
        const isVisible = rect.width > 0 && rect.height > 0;
        
        if (!isVisible) {
            // Reset position if not visible
            resetFloatingPlayerPosition();
        }
        
        // Ensure it's draggable
        makeFloatingPlayerDraggable();
    }
}

// Add periodic check for floating player accessibility
setInterval(ensureFloatingPlayerAccessible, 5000);
