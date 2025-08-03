document.addEventListener('DOMContentLoaded', function() {
  const convertButton = document.getElementById('convertCurrent');
  
  convertButton.addEventListener('click', function() {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const currentTab = tabs[0];
      const url = currentTab.url;
      
      // Check if it's a YouTube watch URL
      const watchRegex = /^https:\/\/(?:www\.)?youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/;
      const match = url.match(watchRegex);
      
      if (match) {
        const videoId = match[1];
        const embedUrl = `https://www.youtube.com/embed/${videoId}`;
        
        // Update the current tab with the embed URL
        chrome.tabs.update(currentTab.id, {url: embedUrl});
        window.close(); // Close the popup
      } else {
        alert('Current tab is not a YouTube watch URL');
      }
    });
  });
});