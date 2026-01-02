# Midpoint App

A cross-platform mobile application built with Expo and React Native that helps groups of people find the optimal meeting location. The app calculates a "midpoint" between multiple locations and suggests nearby venues where the group can meet.

## Features

- **Authentication**: Secure user login and registration system
- **Group Management**: Create and manage groups of people
- **Location Sharing**: Share your current location with group members
- **Midpoint Calculation**: Automatically calculates the geographical midpoint between all group members
- **Venue Discovery**: Find and explore nearby venues at the calculated midpoint
- **Interactive Maps**: View group members' locations on an interactive map
- **Voting System**: Vote on preferred meeting venues
- **Profile Management**: Manage your user profile and preferences
- **Cross-Platform**: Works on iOS, Android, and Web

## Tech Stack

- **Framework**: React Native with Expo
- **Navigation**: Expo Router with React Navigation
- **Maps**: React Native Maps
- **Language**: TypeScript
- **Storage**: AsyncStorage for local data persistence
- **HTTP Client**: Axios for API calls
- **UI Components**: Expo Vector Icons, Expo Blur, Expo Linear Gradient

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI: `npm install -g expo-cli`

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd midpoint-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables (if needed):
```bash
# Create .env file with your API endpoints and configuration
```

### Running the App

**Development mode:**
```bash
npm start
```

**iOS:**
```bash
npm run ios
```

**Android:**
```bash
npm run android
```

**Web:**
```bash
npm run web
```

### Building for Production

```bash
# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Build for Web
npm run web
```

## Services

### Authentication Service
Handles user login, registration, and token management with AsyncStorage for persistence.

### Group Service
Manages group creation, deletion, and member management operations.

### Location Service
Tracks and manages user location sharing within groups using device GPS.

### Midpoint Service
Calculates the optimal meeting point between all group members' locations.

### Voting Service
Allows group members to vote on venues and track voting results.

## Development

### Linting

```bash
npm run lint
```

### Reset Project

```bash
npm run reset-project
```

This command resets the project to its initial state, useful for cleaning up during development.

## API Integration

The app communicates with a backend API using Axios. Configure your API endpoints in the [lib/api.ts](lib/api.ts) file.

## Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes and commit: `git commit -am 'Add new feature'`
3. Push to the branch: `git push origin feature/your-feature`
4. Submit a pull request

## License

[Add your license information here]

## Support

For issues or questions, please contact [support email or link].
