// Simple content script - only handles embed error detection and autoplay
// Minimal approach focused on what actually works

let extensionEnabled = true;
let settingsLoaded = false;
let blacklistedVideos = new Set();
let hasRedirectedBack = false; // Prevent multiple redirects

function isChromeExtensionContext() {
  return typeof chrome !== 'undefined' && 
         chrome.storage && 
         chrome.storage.local && 
         chrome.runtime && 
         chrome.runtime.onMessage;
}

function initializeExtension() {
  if (isChromeExtensionContext()) {
    chrome.storage.local.get(['extensionEnabled', 'blacklistedVideos'], function(result) {
      if (chrome.runtime.lastError) {
        extensionEnabled = true;
        blacklistedVideos = new Set();
      } else {
        extensionEnabled = result.extensionEnabled !== false;
        const savedBlacklist = result.blacklistedVideos || [];
        blacklistedVideos = new Set(savedBlacklist);
      }
      settingsLoaded = true;
      checkCurrentPage();
    });
  } else {
    extensionEnabled = true;
    settingsLoaded = true;
    checkCurrentPage();
  }
}

// Listen for popup messages
if (isChromeExtensionContext()) {
  chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.action === 'toggleExtension') {
      extensionEnabled = request.enabled;
      sendResponse({success: true});
    } else if (request.action === 'clearBlacklist') {
      blacklistedVideos.clear();
      sendResponse({success: true});
    }
    return true;
  });
}

function addToBlacklist(videoId) {
  blacklistedVideos.add(videoId);
  
  if (isChromeExtensionContext()) {
    const blacklistArray = Array.from(blacklistedVideos);
    chrome.storage.local.set({ blacklistedVideos: blacklistArray });
  }
  
  console.log(`Added ${videoId} to blacklist`);
}

function getVideoId(url) {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/)([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

function getPlaylistId(url) {
  const match = url.match(/[?&]list=([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

function getVideoIndex(url) {
  const match = url.match(/[?&]index=(\d+)/);
  return match ? match[1] : null;
}

function isEmbedUrl(url) {
  return url.includes('youtube.com/embed/');
}

function createWatchUrl(videoId, playlistId = null, videoIndex = null) {
  let watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  
  if (playlistId) {
    watchUrl += `&list=${playlistId}`;
    if (videoIndex) {
      watchUrl += `&index=${videoIndex}`;
    }
  }
  
  return watchUrl;
}

// Simple autoplay - just unmute, don't force play
function handleAutoplay() {
  if (!isEmbedUrl(window.location.href)) return;
  
  // Wait for player to load, then try to unmute
  setTimeout(() => {
    const muteButton = document.querySelector('.ytp-mute-button[aria-label*="Unmute"]');
    if (muteButton) {
      console.log('Unmuting video');
      muteButton.click();
    }
  }, 2000);
  
  // Try again after 4 seconds in case it takes longer
  setTimeout(() => {
    const muteButton = document.querySelector('.ytp-mute-button[aria-label*="Unmute"]');
    if (muteButton) {
      console.log('Unmuting video (second attempt)');
      muteButton.click();
    }
  }, 4000);
}

function hasEmbedError() {
  if (document.readyState !== 'complete') return false;
  
  // Simple error detection
  const errorElements = document.querySelectorAll('.ytp-error, .html5-video-player.ytp-error');
  if (errorElements.length > 0) return true;
  
  const bodyText = document.body.textContent || '';
  const errorTexts = [
    'Video unavailable',
    'Playback on other websites has been disabled',
    'Watch this video on YouTube'
  ];
  
  return errorTexts.some(text => bodyText.includes(text));
}

function checkCurrentPage() {
  if (!settingsLoaded || !extensionEnabled || hasRedirectedBack) return;
  
  const currentUrl = window.location.href;
  
  // Only handle embed pages
  if (!isEmbedUrl(currentUrl)) return;
  
  const videoId = getVideoId(currentUrl);
  if (!videoId) return;
  
  console.log(`Checking embed page for video: ${videoId}`);
  
  // Handle autoplay
  handleAutoplay();
  
  // Check for embed errors after delay
  setTimeout(() => {
    if (hasEmbedError() && !hasRedirectedBack) {
      console.log(`Embed error for ${videoId}, closing tab and opening watch page`);
      hasRedirectedBack = true;
      addToBlacklist(videoId);
      
      const playlistId = getPlaylistId(currentUrl);
      const videoIndex = getVideoIndex(currentUrl);
      const watchUrl = createWatchUrl(videoId, playlistId, videoIndex);
      
      // Close current tab and open watch URL in new tab
      chrome.tabs.create({ url: watchUrl, active: true }, () => {
        chrome.tabs.getCurrent((tab) => {
          if (tab) {
            chrome.tabs.remove(tab.id);
          }
        });
      });
    }
  }, 3000);
}

// Initialize
initializeExtension();

// Handle page loads
if (document.readyState === 'complete') {
  checkCurrentPage();
} else {
  window.addEventListener('load', checkCurrentPage);
}

// Handle YouTube navigation
let currentVideoId = getVideoId(window.location.href);

const observer = new MutationObserver(() => {
  const newVideoId = getVideoId(window.location.href);
  if (newVideoId && newVideoId !== currentVideoId) {
    currentVideoId = newVideoId;
    hasRedirectedBack = false; // Reset for new video
    setTimeout(checkCurrentPage, 1000);
  }
});

if (document.body) {
  observer.observe(document.body, { childList: true, subtree: true });
}

console.log('YouTube embed redirector content script loaded');