# YouTube Watch to Embed Redirector

A Chrome extension that automatically redirects YouTube watch URLs to embed URLs, providing a cleaner viewing experience without YouTube's interface distractions.

## 🚀 Features

- **Automatic Redirection**: Seamlessly converts `youtube.com/watch?v=VIDEO_ID` to `youtube.com/embed/VIDEO_ID`
- **Smart Error Handling**: Automatically detects videos that can't be embedded and adds them to a blacklist
- **Playlist Support**: Preserves playlist and video index parameters during redirection
- **Autoplay & Unmute**: Automatically starts videos and unmutes them for immediate playback
- **Toggle Control**: Easy on/off switch via popup interface
- **Blacklist Management**: Clear failed videos list to retry embedding
- **Manual Conversion**: Convert current tab with a single click

## 📥 Installation

### From Chrome Web Store
*Coming soon - extension pending review*

### Manual Installation (Developer Mode)
1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension folder
5. The extension icon should appear in your Chrome toolbar

## 🎯 How It Works

The extension operates in two main ways:

### Automatic Redirection
- **Tab Loading**: Intercepts YouTube watch URLs during page loading
- **Tab Activation**: Redirects when switching to tabs with YouTube watch URLs
- **Navigation Handling**: Monitors YouTube's single-page navigation for new videos

### Error Recovery
- **Embed Detection**: Checks if videos can be properly embedded
- **Smart Fallback**: Automatically opens regular YouTube page for failed embeds
- **Blacklist System**: Remembers failed videos to avoid repeated attempts

## 🛠️ Usage

### Basic Operation
1. **Install the extension** following the installation steps above
2. **Browse YouTube normally** - the extension works automatically
3. **Watch videos** in the cleaner embed interface

### Popup Controls
Click the extension icon to access:

- **Toggle Switch**: Enable/disable the extension
- **Convert Current Tab**: Manually convert the active YouTube tab
- **Clear Failed Videos**: Reset the blacklist of non-embeddable videos
- **Statistics**: View extension status and failed video count

### URL Conversion Examples

| Original URL | Converted URL |
|--------------|---------------|
| `youtube.com/watch?v=dQw4w9WgXcQ` | `youtube.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0` |
| `youtube.com/watch?v=ABC123&list=PLrz5` | `youtube.com/embed/ABC123?autoplay=1&rel=0&list=PLrz5` |
| `youtube.com/watch?v=XYZ789&list=PLtest&index=3` | `youtube.com/embed/XYZ789?autoplay=1&rel=0&list=PLtest&index=3` |

## ⚙️ Configuration

The extension stores settings locally and includes:

- **Extension State**: Enabled/disabled status
- **Blacklisted Videos**: List of video IDs that failed to embed
- **Automatic Persistence**: Settings survive browser restarts

## 🔧 Technical Details

### Architecture
- **Manifest V3**: Uses the latest Chrome extension format
- **Service Worker**: Background script handles tab monitoring and redirection
- **Content Script**: Manages embed error detection and autoplay functionality
- **Storage API**: Local storage for settings and blacklist management

### Permissions Required
- `tabs`: Monitor and redirect YouTube tabs
- `scripting`: Execute scripts for navigation control
- `storage`: Save extension settings and blacklist
- `host_permissions`: Access YouTube domains

### Key Components

| File | Purpose |
|------|---------|
| `background.js` | Tab monitoring and automatic redirection |
| `content.js` | Embed error detection and autoplay handling |
| `popup.html/js` | User interface and manual controls |
| `manifest.json` | Extension configuration and permissions |

## 🐛 Troubleshooting

### Extension Not Working
- Check if the extension is enabled in the popup
- Verify the extension is active in `chrome://extensions/`
- Try refreshing YouTube tabs after installation

### Videos Not Embedding
- Some videos are restricted by YouTube and cannot be embedded
- These are automatically added to the blacklist to prevent repeated attempts
- Use "Clear Failed Videos" to retry if restrictions change

### Performance Issues
- The extension uses minimal resources and processes tabs efficiently
- Processed tabs are tracked to prevent duplicate redirections
- Cleanup occurs automatically after processing

## 🤝 Contributing

Contributions are welcome! Please feel free to:

1. **Report Issues**: Use the GitHub issue tracker for bugs and feature requests
2. **Submit Pull Requests**: Fork the repository and submit improvements
3. **Suggest Features**: Share ideas for enhancing the extension

### Development Setup
1. Clone the repository
2. Make your changes
3. Test in Chrome developer mode
4. Submit a pull request with a clear description

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built for users seeking a cleaner YouTube viewing experience
- Inspired by the need to reduce YouTube's interface distractions
- Thanks to the Chrome extension development community

## 📞 Support

If you encounter issues or have questions:

- **GitHub Issues**: [Create an issue](../../issues)
- **Documentation**: Check this README for common solutions
- **Chrome Web Store**: Rate and review (when published)

---

**Made with ❤️ for a better YouTube experience**

*This extension is not affiliated with YouTube or Google*