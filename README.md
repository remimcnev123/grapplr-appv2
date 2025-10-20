# Grapplr - BJJ Training Tracker

## Quick Start

```bash
npm install

# Add OpenAI API key to .env file (see OPENAI_SETUP.md)
cp .env.example .env
# Edit .env and add your OpenAI API key

npm start
# Scan QR code with Expo Go
```

## Features

- **AI Analysis** (OpenAI GPT-4o Vision)
  - Analyze general rolls or specific techniques
  - Detailed feedback on positioning, movement, and execution
  - Score + improvement suggestions
  - Full analysis history
- Authentication (email + social login)
- Dark mode
- Session logging & tracking
- Community feed
- Profile & analytics
- Subscriptions (RevenueCat - disabled until publishing)

## Key Files

- **`OPENAI_SETUP.md`** - AI analysis setup (required)
- `DEVELOPMENT_ROADMAP.md` - What to build next
- `REVENUECAT_SETUP.md` - Subscription setup (when ready)
- `SOCIAL_LOGIN_SETUP.md` - OAuth configuration
- `STORAGE_IMPLEMENTATION.md` - Database details

## Publishing

Currently free to test without App Store/Play Console. Enable subscriptions when ready to launch.
