document.addEventListener('DOMContentLoaded', function() {
  const convertButton = document.getElementById('convertCurrent');
  const clearBlacklistButton = document.getElementById('clearBlacklist');
  const toggleSwitch = document.getElementById('toggleSwitch');
  const statusDiv = document.getElementById('status');
  const extensionStatusSpan = document.getElementById('extensionStatus');
  const failedCountSpan = document.getElementById('failedCount');
  
  // Initialize popup state
  initializePopup();
  
  function initializePopup() {
    // Get extension state
    chrome.storage.local.get(['extensionEnabled', 'blacklistedVideos'], function(result) {
      const isEnabled = result.extensionEnabled !== false; // Default to true
      const blacklistedVideos = result.blacklistedVideos || [];
      
      updateUI(isEnabled, blacklistedVideos.length);
    });
  }
  
  function updateUI(isEnabled, failedCount) {
    // Update toggle switch
    toggleSwitch.classList.toggle('active', isEnabled);
    
    // Update status
    if (isEnabled) {
      statusDiv.className = 'status active';
      statusDiv.textContent = '✓ Extension is active';
      extensionStatusSpan.textContent = 'Active';
      convertButton.disabled = false;
    } else {
      statusDiv.className = 'status inactive';
      statusDiv.textContent = '✕ Extension is disabled';
      extensionStatusSpan.textContent = 'Disabled';
      convertButton.disabled = true;
    }
    
    // Update failed count
    failedCountSpan.textContent = failedCount;
  }
  
  // Toggle switch click handler
  toggleSwitch.addEventListener('click', function() {
    chrome.storage.local.get(['extensionEnabled'], function(result) {
      const currentState = result.extensionEnabled !== false;
      const newState = !currentState;
      
      console.log(`Toggling extension from ${currentState} to ${newState}`);
      
      // Save new state
      chrome.storage.local.set({ extensionEnabled: newState }, function() {
        updateUI(newState, parseInt(failedCountSpan.textContent));
        
        // Notify all YouTube tabs of state change
        chrome.tabs.query({url: "*://www.youtube.com/*"}, function(tabs) {
          tabs.forEach(tab => {
            chrome.tabs.sendMessage(tab.id, {
              action: 'toggleExtension',
              enabled: newState
            }).then(response => {
              console.log('Message sent successfully to tab', tab.id);
            }).catch(error => {
              console.log('Failed to send message to tab', tab.id, error);
              // This is normal for tabs that don't have the content script loaded
            });
          });
        });
      });
    });
  });
  
  // Convert current tab button
  convertButton.addEventListener('click', function() {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const currentTab = tabs[0];
      const url = currentTab.url;
      
      // Check if it's a YouTube watch URL
      const watchRegex = /^https:\/\/(?:www\.)?youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/;
      const match = url.match(watchRegex);
      
      if (match) {
        const videoId = match[1];
        const playlistMatch = url.match(/[?&]list=([a-zA-Z0-9_-]+)/);
        const indexMatch = url.match(/[?&]index=(\d+)/);
        
        let embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&rel=0&enablejsapi=1`;
        
        if (playlistMatch) {
          embedUrl += `&list=${playlistMatch[1]}`;
          if (indexMatch) {
            embedUrl += `&index=${indexMatch[1]}`;
          }
        }
        
        // Update the current tab with the embed URL
        chrome.tabs.update(currentTab.id, {url: embedUrl});
        window.close(); // Close the popup
      } else {
        alert('Current tab is not a YouTube watch URL');
      }
    });
  });
  
  // Clear blacklist button
  clearBlacklistButton.addEventListener('click', function() {
    if (confirm('Clear the list of videos that failed to embed? This will allow the extension to try embedding them again.')) {
      chrome.storage.local.remove('blacklistedVideos', function() {
        // Also clear from all YouTube tabs
        chrome.tabs.query({url: "*://www.youtube.com/*"}, function(tabs) {
          tabs.forEach(tab => {
            chrome.tabs.sendMessage(tab.id, {
              action: 'clearBlacklist'
            }).then(response => {
              console.log('Cleared blacklist in tab', tab.id);
            }).catch(error => {
              console.log('Failed to clear blacklist in tab', tab.id, error);
            });
          });
        });
        
        updateUI(toggleSwitch.classList.contains('active'), 0);
      });
    }
  });
});