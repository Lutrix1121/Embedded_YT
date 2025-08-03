// Simple background script - handles redirects efficiently
// Working approach with proper timing to avoid refresh issues

function redirectToEmbed(url) {
  const watchRegex = /^https:\/\/(?:www\.)?youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/;
  const match = url.match(watchRegex);
  
  if (match) {
    const videoId = match[1];
    // Preserve playlist and index parameters
    const playlistMatch = url.match(/[?&]list=([a-zA-Z0-9_-]+)/);
    const indexMatch = url.match(/[?&]index=(\d+)/);
    
    let embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
    
    if (playlistMatch) {
      embedUrl += `&list=${playlistMatch[1]}`;
      if (indexMatch) {
        embedUrl += `&index=${indexMatch[1]}`;
      }
    }
    
    return embedUrl;
  }
  return null;
}

async function isExtensionEnabled() {
  try {
    const result = await chrome.storage.local.get(['extensionEnabled']);
    return result.extensionEnabled !== false;
  } catch (error) {
    return true;
  }
}

async function isVideoBlacklisted(videoId) {
  try {
    const result = await chrome.storage.local.get(['blacklistedVideos']);
    const blacklistedVideos = result.blacklistedVideos || [];
    return blacklistedVideos.includes(videoId);
  } catch (error) {
    return false;
  }
}

function getVideoId(url) {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/)([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

// Track processed tabs to prevent multiple redirects
const processedTabs = new Set();

// Listen for tab updates - handle during loading phase
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Handle when the URL changes to YouTube (during loading phase)
  if (changeInfo.status === 'loading' && changeInfo.url && changeInfo.url.includes('youtube.com/watch?v=')) {
    const enabled = await isExtensionEnabled();
    if (!enabled) return;
    
    // Prevent processing the same tab multiple times quickly
    if (processedTabs.has(tabId)) return;
    
    const videoId = getVideoId(changeInfo.url);
    if (videoId && await isVideoBlacklisted(videoId)) return;
    
    const embedUrl = redirectToEmbed(changeInfo.url);
    if (embedUrl) {
      console.log(`Intercepting loading of ${changeInfo.url}`);
      
      // Mark as processed
      processedTabs.add(tabId);
      
      // Open embed in new tab immediately
      chrome.tabs.create({ url: embedUrl, active: true });
      
      // Stop the current navigation and go back immediately
      // Do this before the page loads to avoid the blank state
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tabId },
          func: () => {
            // Stop the current navigation
            window.stop();
            // Go back immediately
            if (window.history.length > 1) {
              window.history.back();
            }
          }
        });
      } catch (error) {
        console.log('Could not stop navigation and go back:', error);
      }
      
      // Clean up after a delay
      setTimeout(() => {
        processedTabs.delete(tabId);
      }, 2000);
    }
  }
});

// Listen for tab activation (when user switches to a tab with YouTube)
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const enabled = await isExtensionEnabled();
  if (!enabled) return;
  
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    if (tab.url && tab.url.includes('youtube.com/watch?v=')) {
      // Prevent processing the same tab multiple times quickly
      if (processedTabs.has(activeInfo.tabId)) return;
      
      const videoId = getVideoId(tab.url);
      if (videoId && await isVideoBlacklisted(videoId)) return;
      
      const embedUrl = redirectToEmbed(tab.url);
      if (embedUrl && embedUrl !== tab.url) {
        console.log(`Redirecting active tab ${tab.url} to embed`);
        
        // Mark as processed
        processedTabs.add(activeInfo.tabId);
        
        // Open embed in new tab
        chrome.tabs.create({ url: embedUrl, active: true });
        
        // Go back in the original tab
        try {
          await chrome.scripting.executeScript({
            target: { tabId: activeInfo.tabId },
            func: () => {
              if (window.history.length > 1) {
                window.history.back();
              }
            }
          });
        } catch (error) {
          console.log('Could not navigate back:', error);
        }
        
        // Clean up after a delay
        setTimeout(() => {
          processedTabs.delete(activeInfo.tabId);
        }, 2000);
      }
    }
  } catch (error) {
    // Ignore errors
  }
});

// Clean up when tabs are removed
chrome.tabs.onRemoved.addListener((tabId) => {
  processedTabs.delete(tabId);
});

console.log('YouTube embed redirector background script loaded');