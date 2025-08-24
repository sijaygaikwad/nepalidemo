# Nepali Speech-to-Text MVP

A mobile-first React Native application for real-time Nepali speech-to-text conversion with high accuracy and low latency. Built with Expo for cross-platform compatibility.

## 🎯 Features

### Phase 1 (MVP) - Core Features
- **Real-time Nepali ASR**: Live transcription with ~2s latency
- **Nepali TTS**: Text-to-speech playback with adjustable speed (0.8x-1.2x)
- **Session Management**: Auto-save time-stamped transcripts
- **Search & History**: Searchable session history with export capabilities
- **Smart Editor**: Post-processing with style transformations and grammar checking
- **Mobile-First UI**: Intuitive interface optimized for mobile devices

### Smart Editor Add-on
- **Style Transformations**: Polite, Formal, Informal, Casual, Simple, Human, Official
- **Grammar Checking**: Spelling, spacing, punctuation, honorifics
- **Export Options**: TXT and PDF export with sharing capabilities
- **Version History**: Undo/redo functionality with edit tracking

### Technical Features
- **Noise Robustness**: VAD (Voice Activity Detection) and noise suppression
- **Code-Mixing Support**: Handles Nepali-English mixed speech
- **Low Latency**: <2s end-to-end transcription time
- **Offline Support**: Local storage with sync capabilities
- **Cross-Platform**: Android and iOS support via Expo

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nepali_stt
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start the development server**
   ```bash
   npm start
   # or
   yarn start
   ```

4. **Run on device/simulator**
   ```bash
   # For Android
   npm run android
   
   # For iOS
   npm run ios
   
   # For web (development only)
   npm run web
   ```

## 📱 App Structure

```
src/
├── components/          # Reusable UI components
│   ├── MicButton.js     # Animated microphone button
│   ├── AudioVisualizer.js # Real-time audio visualization
│   ├── TranscriptView.js # Live transcript display
│   ├── SessionCard.js   # Session history cards
│   ├── SmartEditor/     # Smart Editor components
│   └── Settings/        # Settings components
├── contexts/            # React Context providers
│   ├── AudioContext.js  # Audio recording & TTS
│   ├── SessionContext.js # Session management
│   └── HistoryContext.js # History & storage
├── screens/             # Main app screens
│   ├── HomeScreen.js    # Welcome & quick actions
│   ├── SessionScreen.js # Live transcription
│   ├── SmartEditorScreen.js # Text editing
│   ├── HistoryScreen.js # Session history
│   └── SettingsScreen.js # App settings
└── theme/               # UI theme configuration
    └── theme.js         # Colors, fonts, spacing
```

## 🎨 UI/UX Design

### Design Principles
- **Mobile-First**: Optimized for touch interactions
- **Intuitive**: One-tap recording with clear visual feedback
- **Accessible**: High contrast, readable fonts, clear icons
- **Responsive**: Adapts to different screen sizes

### Key UI Elements
- **Large Mic Button**: Central recording control with animations
- **Live Transcript**: Auto-scrolling text with timestamps
- **Audio Visualizer**: Real-time audio level display
- **Smart Editor**: Style pills and grammar check panels
- **Session Cards**: Rich session information display

## 🔧 Configuration

### Environment Setup
Create a `.env` file in the root directory:
```env
# API Keys (replace with actual keys)
GOOGLE_CLOUD_API_KEY=your_google_cloud_api_key
GOOGLE_SPEECH_API_KEY=your_google_speech_api_key

# App Configuration
APP_NAME=Nepali Speech-to-Text
APP_VERSION=1.0.0
```

### Audio Configuration
The app uses Expo AV for audio recording with these settings:
- **Sample Rate**: 16kHz
- **Channels**: Mono
- **Format**: High Quality
- **VAD**: Voice Activity Detection enabled

## 📊 Performance

### Latency Targets
- **ASR Processing**: <2s end-to-end
- **TTS Generation**: <1s for short phrases
- **UI Response**: <100ms for user interactions
- **File Export**: <5s for typical sessions

### Memory Usage
- **App Size**: ~50MB (including dependencies)
- **Session Storage**: ~1MB per 10-minute session
- **Cache Management**: Automatic cleanup of old sessions

## 🔒 Security & Privacy

### Data Protection
- **Local Storage**: All data stored locally by default
- **No Audio Logging**: Raw audio not stored or transmitted
- **TLS Encryption**: All network communications encrypted
- **User Control**: Full data deletion capabilities

### Permissions
- **Microphone**: Required for speech recording
- **Storage**: Required for session history
- **Network**: Optional for cloud features

## 🧪 Testing

### Manual Testing
```bash
# Test recording functionality
npm run test:recording

# Test TTS functionality
npm run test:tts

# Test export functionality
npm run test:export
```

### Automated Testing
```bash
# Run all tests
npm test

# Run specific test suites
npm run test:unit
npm run test:integration
npm run test:e2e
```

## 🚀 Deployment

### Android
```bash
# Build APK
expo build:android

# Build AAB (Google Play Store)
expo build:android --type app-bundle
```

### iOS
```bash
# Build for App Store
expo build:ios
```

### Web (Optional)
```bash
# Build for web
expo build:web
```

## 🔮 Phase 2 Roadmap

### Planned Features
- **Multi-language Translations**: Nepali to English/Cantonese
- **Multi-speaker Detection**: Automatic speaker identification
- **Real-time Collaboration**: Shared editing sessions
- **Advanced Analytics**: Usage statistics and insights
- **Cloud Sync**: Cross-device synchronization
- **Custom Models**: User-specific language models

### Technical Improvements
- **Offline ASR**: On-device speech recognition
- **Enhanced TTS**: Multiple voice options
- **Advanced VAD**: Improved noise suppression
- **Performance Optimization**: Reduced latency and memory usage

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

### Code Style
- Follow React Native best practices
- Use TypeScript for new components
- Maintain consistent naming conventions
- Add JSDoc comments for complex functions

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Documentation
- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [Google Cloud Speech API](https://cloud.google.com/speech-to-text)

### Community
- [GitHub Issues](https://github.com/your-repo/issues)
- [Discord Community](https://discord.gg/your-community)
- [Email Support](mailto:support@nepalistt.com)

## 🙏 Acknowledgments

- **Expo Team**: For the excellent development platform
- **React Native Community**: For the robust framework
- **Google Cloud**: For speech recognition APIs
- **Nepali Language Community**: For language support and feedback

---

**Built with ❤️ for the Nepali language community**
