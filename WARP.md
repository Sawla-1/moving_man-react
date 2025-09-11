# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is the "Moving Man" physics simulation, a kinematic modeling tool originally developed in Java and now being ported to React. The simulation demonstrates 1D motion with position, velocity, and acceleration relationships through interactive controls and real-time graphing.

## Common Development Commands

### React Application (Primary Development)
The main development focus is on the React version in `moving-man-react/`:

```bash
# Navigate to React app
cd moving-man-react

# Install dependencies
npm install

# Start development server (includes hot reload)
npm run dev

# Build for production
npm run build

# Run linter
npm run lint

# Preview production build
npm run preview
```

### Development Server
The React app runs on Vite with hot module replacement. Access at `http://localhost:5173` when running `npm run dev`.

## Code Architecture

### State Management Architecture
The React application uses **Zustand** for state management with **Immer** for immutable updates:

- **`useSimStore.js`** - Central store containing:
  - Physics state: `position`, `velocity`, `acceleration`, `time`
  - History array for graph plotting
  - Record/playback functionality via `RecordAndPlaybackModel` class
  - Mode selection ('record' vs 'playback')

### Physics Engine
- **Fixed timestep integration** (1/24 seconds, matching original Java)
- **Kinematics integration** in `model/kinematics.js` using trapezoidal rule
- **Record/playback system** supports real-time recording and frame-accurate playback
- **Timeline scrubbing** allows seeking to any recorded time point

### Component Structure
- **`App.jsx`** - Main application with controls and layout
- **`MovingManScene.jsx`** - 3D canvas using React Three Fiber (@react-three/fiber)
  - `ManSprite` component with position interpolation for smooth animation
  - `Ground` component for visual reference
- **`Graphs.jsx`** - Position, velocity, and acceleration charts using Chart.js
- **`TimelineScrubber.jsx`** - Timeline control for playback navigation

### 3D Graphics Stack
- **React Three Fiber** (@react-three/fiber) - React renderer for Three.js
- **Drei** (@react-three/drei) - Useful helpers (OrthographicCamera)
- **Orthographic projection** for 2D-like physics simulation display

### Charting System
- **Chart.js** with **react-chartjs-2** bindings
- **Annotation plugin** for reference lines (zero position, time axis)
- **Zoom plugin** for interactive chart exploration
- **Real-time data streaming** from simulation state

## Key Technical Details

### Physics Simulation Loop
- Uses **accumulator pattern** to maintain consistent physics timestep
- **Interpolation** between physics frames for smooth 60fps rendering
- **Record-and-playback** system preserves exact physics reproduction

### Legacy Java Architecture (Reference)
The original Java implementation (`src/edu/colorado/phet/movingman/`) demonstrates:
- **Motion strategy pattern** - position-driven, velocity-driven, acceleration-driven modes
- **Derivative estimation** using centered differences
- **Wall collision detection** with automatic mode switching
- **Expression evaluation** for position functions

### File Structure
```
moving-man-react/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Graphs.jsx       # Chart.js graphs
│   │   └── TimelineScrubber.jsx
│   ├── scene/              # 3D scene components
│   │   └── MovingManScene.jsx
│   ├── store/              # State management
│   │   └── useSimStore.js   # Zustand store with physics
│   ├── model/              # Pure physics functions
│   │   └── kinematics.js
│   └── App.jsx             # Main application
├── package.json            # Dependencies and scripts
├── vite.config.js          # Vite configuration
└── eslint.config.js        # ESLint rules
```

### Dependencies Notes
- **React 19** - Latest React version
- **Zustand 5** - Lightweight state management
- **Immer** - Immutable state updates
- **Three.js** ecosystem for 3D graphics
- **Chart.js** ecosystem for data visualization

## Development Workflow

### Working with Physics
- Modify physics integration in `model/kinematics.js` or `useSimStore.js` 
- Test with different acceleration values and observe graph outputs
- Use browser dev tools to inspect state changes in real-time

### Adding Features
- State changes go through Zustand store actions
- UI components consume store state via selectors
- 3D scene updates automatically via React Three Fiber's useFrame hook

### Performance Considerations
- Physics runs at fixed 24fps timestep for deterministic behavior
- Rendering interpolates between physics frames for smoothness
- History arrays are bounded to prevent memory leaks (1000 points max)

### Testing Record/Playback
1. Set controls to desired initial conditions
2. Switch to 'Record' mode and click Play
3. Manipulate position, velocity, or acceleration during recording
4. Switch to 'Playback' mode to replay exact sequence
5. Use timeline scrubber to seek to specific moments
