# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Common Commands

### Development
```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

### Testing Individual Components
Since this is a simulation, test individual components by:
- Modifying specific parameters in the UI controls
- Using browser dev tools to inspect state in the Zustand store
- Checking the 3D scene rendering in the Canvas component

## Project Architecture

### Core Simulation Engine
This is a React port of a Java Moving Man physics simulation with sophisticated record/playback functionality. The architecture centers around a **deterministic physics simulation** with **fixed timestep integration** at 1/24 second intervals to match the original Java implementation.

**Central State Management (`src/store/useSimStore.js`)**
- Uses Zustand with Immer for state management
- Contains the main simulation loop with `stepState()` kinematics integration
- Manages two separate data streams: `liveHistory` (during recording) and `playbackHistory` (during playback)
- Implements `RecordAndPlaybackModel` class for sophisticated timeline management

**Key Simulation Concepts:**
- **Fixed Timestep**: 1/24 second intervals with accumulator pattern to handle variable frame rates
- **Dual Mode System**: Record mode captures states, Playback mode replays exactly
- **Timeline Continuity**: Recording can continue from where it left off, maintaining session state
- **State Interpolation**: Visual smoothing between simulation steps for 60fps display

### Component Architecture

**Main App Structure:**
- `App.jsx`: Main UI controls and mode selection (radio buttons for Record/Playback)
- `MovingManScene.jsx`: 3D visualization using React Three Fiber with orthographic camera
- `Graphs.jsx`: Real-time plotting with Chart.js showing position/velocity/acceleration over time
- `TimelineScrubber.jsx`: Interactive timeline bar for scrubbing through recorded data

**3D Scene Architecture (`src/scene/MovingManScene.jsx`)**
- Uses React Three Fiber for WebGL rendering
- Fixed timestep simulation loop separate from React rendering loop
- Accumulator pattern prevents spiral of death with frame rate variations
- Sprite-based character with interpolated position rendering

**Graph System Architecture (`src/components/Graphs.jsx`)**
- Dual data system: shows `liveHistory` during recording, `playbackHistory` during playback
- Timeline indicator appears only during playback mode as draggable annotation
- Mouse event handling for direct timeline scrubbing on graphs
- Auto-scaling and zoom/pan functionality via Chart.js plugins

### Record and Playback System

This is the most complex part of the architecture, designed to exactly match Java behavior:

**Recording Behavior:**
- Captures state every simulation timestep (1/24 sec) during Record mode
- Maintains chronological order with time clamping to prevent backwards motion
- Can truncate and continue recording from any point in timeline
- Bounded history (max 1000 states) with automatic pruning

**Playback Behavior:**
- Smooth time-based playback that auto-stops at end (movie-like behavior)
- Timeline scrubbing allows jumping to any recorded moment
- State restoration: clicking on timeline instantly updates simulation display
- Playback time advances independently of recorded state indices

**Mode Switching Logic:**
- Record mode: restores to last recording continuation point
- Playback mode: starts from beginning, prepares `playbackHistory` from recorded states
- State persistence: recorded data survives mode switches until explicitly cleared

## Development Notes

### State Management Patterns
- Store uses Immer `produce()` for immutable updates
- RecordAndPlaybackModel uses observer pattern with listeners for UI updates
- Separate history arrays prevent data pollution between record/playback modes

### Integration Points
- `MovingManCanvas` handles the simulation game loop and calls `store.step()`
- Graphs subscribe to appropriate history based on current mode via `getCurrentHistory()`
- Timeline scrubbing directly updates store state for immediate visual feedback

### Physics Implementation
- Constant acceleration integration using trapezoidal velocity averaging
- Separate kinematics utilities in `src/model/kinematics.js` for testability
- Position/velocity/acceleration state representation matches Java version

### Key Dependencies
- **React Three Fiber**: 3D scene rendering and animation loop
- **Chart.js**: Real-time graphing with zoom/pan and annotation plugins
- **Zustand**: Lightweight state management with excellent React integration
- **Immer**: Immutable state updates for complex nested objects

The codebase prioritizes exact behavioral compatibility with the original Java Moving Man simulation while leveraging modern React patterns and WebGL rendering.
