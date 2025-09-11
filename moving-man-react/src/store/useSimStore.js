import { create } from 'zustand';
import { produce } from 'immer';

// Simple 1D kinematics integrator with constant acceleration over dt.
function stepState(currentState, dtSeconds) {
	const nextVelocity = currentState.velocity + currentState.acceleration * dtSeconds;
	const averageVelocity = (currentState.velocity + nextVelocity) / 2;
	const nextPosition = currentState.position + averageVelocity * dtSeconds;
	const nextTime = currentState.time + dtSeconds;
	return {
		...currentState,
		position: nextPosition,
		velocity: nextVelocity,
		time: nextTime,
	};
}

// Record and playback state management
class RecordAndPlaybackModel {
	constructor(maxHistorySize = 1000) {
		this.maxHistorySize = maxHistorySize;
		this.recordedStates = [];
		this.isRecording = false;
		this.isPlaying = false;
		this.currentPlaybackIndex = 0;
		this.playbackTime = 0;
		this.listeners = [];
		// Separate tracking: where recording last stopped vs where playback is
		this.lastRecordingTime = 0; // Track where recording session ended
		this.currentTime = 0; // Current simulation time (can be from recording or playback)
	}

	startRecording(currentTimeSeconds = 0) {
		this.isRecording = true;
		this.isPlaying = false;
		// If starting to record at a time earlier than the end of the current recording,
		// truncate the remainder so new recording appends from here (like cutting the tail).
		if (this.recordedStates.length > 0) {
			// Find first index whose time is strictly greater than currentTimeSeconds
			let cutIndex = this.recordedStates.findIndex(s => s.time > currentTimeSeconds + 1e-9);
			if (cutIndex !== -1) {
				this.recordedStates.splice(cutIndex);
			}
		}
		this.currentPlaybackIndex = Math.min(this.currentPlaybackIndex, this.recordedStates.length);
		this.currentTime = currentTimeSeconds;
		this.lastRecordingTime = currentTimeSeconds; // Track where we started recording
		this.notifyListeners();
	}

	stopRecording() {
		this.isRecording = false;
		// Save where recording ended so we can continue from here later
		if (this.recordedStates.length > 0) {
			this.lastRecordingTime = this.recordedStates[this.recordedStates.length - 1].time;
		}
		this.notifyListeners();
	}

	startPlayback() {
		if (this.recordedStates.length > 0) {
			this.isPlaying = true;
			this.isRecording = false;
			// Don't reset index and time - continue from current position
			// The index and playbackTime should already be set by timeline scrubbing
			this.notifyListeners();
		}
	}
	
	restartPlayback() {
		if (this.recordedStates.length > 0) {
			this.currentPlaybackIndex = 0;
			this.playbackTime = 0;
			this.notifyListeners();
		}
	}
	
	// Start playback from the beginning (only used when first switching to playback mode)
	startPlaybackFromBeginning() {
		if (this.recordedStates.length > 0) {
			this.isPlaying = true;
			this.isRecording = false;
			this.currentPlaybackIndex = 0;
			this.playbackTime = 0;
			this.notifyListeners();
		}
	}

	stopPlayback() {
		this.isPlaying = false;
		this.notifyListeners();
	}

	recordState(state) {
		if (this.isRecording) {
			// Ensure monotonic non-decreasing time; append continues from last time
			if (this.recordedStates.length > 0) {
				const last = this.recordedStates[this.recordedStates.length - 1];
				if (state.time < last.time) {
					// Clamp to avoid going backwards in timeline
					state = { ...state, time: last.time };
				}
			}
			this.recordedStates.push({
				time: state.time,
				position: state.position,
				velocity: state.velocity,
				acceleration: state.acceleration,
			});
			
			// Keep history bounded
			if (this.recordedStates.length > this.maxHistorySize) {
				this.recordedStates.shift();
			}
		}
	}

	getPlaybackState() {
		if (this.isPlaying && this.recordedStates.length > 0) {
			return this.recordedStates[this.currentPlaybackIndex] || null;
		}
		return null;
	}

	setPlaybackTime(time) {
		if (this.recordedStates.length === 0) return;
		
		// Find the closest recorded state to the requested time
		let closestIndex = 0;
		let closestTimeDiff = Math.abs(this.recordedStates[0].time - time);
		
		for (let i = 1; i < this.recordedStates.length; i++) {
			const timeDiff = Math.abs(this.recordedStates[i].time - time);
			if (timeDiff < closestTimeDiff) {
				closestTimeDiff = timeDiff;
				closestIndex = i;
			}
		}
		
		this.currentPlaybackIndex = closestIndex;
		this.playbackTime = time;
		this.notifyListeners();
	}

	clearHistory() {
		this.recordedStates = [];
		this.currentPlaybackIndex = 0;
		this.playbackTime = 0;
		this.lastRecordingTime = 0; // Reset recording timeline
		this.notifyListeners();
	}

	addListener(listener) {
		this.listeners.push(listener);
	}

	removeListener(listener) {
		const index = this.listeners.indexOf(listener);
		if (index > -1) {
			this.listeners.splice(index, 1);
		}
	}

	notifyListeners() {
		this.listeners.forEach(listener => listener());
	}

	get hasRecordedData() {
		return this.recordedStates.length > 0;
	}

	get isPaused() {
		return !this.isRecording && !this.isPlaying;
	}
	
	// Get the time where recording should continue from
	getRecordingContinuationTime() {
		return this.lastRecordingTime;
	}
}

// Create the record and playback model instance
const recordAndPlaybackModel = new RecordAndPlaybackModel(1000);

export const useSimStore = create((set, get) => ({
	// Simulation state - current live values
	position: 0,
	prevPosition: 0,
	velocity: 0,
	acceleration: 0,
	time: 0,
	playing: false,
	
	// Separate data series like Java version
	// Live recording data (used during recording for graphs and display)
	liveHistory: [
		{ t: 0, x: 0, v: 0, a: 0 },
	],
	
	// Playback display data (used during playback for graphs)
	playbackHistory: [],
	
	// Record and playback state
	recordAndPlaybackModel,
	// Selected mode: 'record' or 'playback'
	selectedMode: 'record',

	// Controls
	setPosition: (position) => set((state) => {
		// Update live history initial point if at time 0
		if (state.time === 0 && state.liveHistory.length > 0) {
			const nextHistory0 = { ...state.liveHistory[0], x: position };
			return { 
				position, 
				liveHistory: [ nextHistory0, ...state.liveHistory.slice(1) ] 
			};
		}
		return { position };
	}),
	setVelocity: (velocity) => set((state) => {
		// Update live history initial point if at time 0
		if (state.time === 0 && state.liveHistory.length > 0) {
			const nextHistory0 = { ...state.liveHistory[0], v: velocity };
			return { 
				velocity, 
				liveHistory: [ nextHistory0, ...state.liveHistory.slice(1) ] 
			};
		}
		return { velocity };
	}),
	setAcceleration: (acceleration) => set((state) => {
		// Update live history initial point if at time 0
		if (state.time === 0 && state.liveHistory.length > 0) {
			const nextHistory0 = { ...state.liveHistory[0], a: acceleration };
			return { 
				acceleration, 
				liveHistory: [ nextHistory0, ...state.liveHistory.slice(1) ] 
			};
		}
		return { acceleration };
	}),
	// Reset all data and return to initial state
	reset: () => {
		const state = get();
		state.recordAndPlaybackModel.clearHistory();
		set({ 
			position: 0, 
			prevPosition: 0, 
			velocity: 0, 
			acceleration: 0, 
			time: 0, 
			liveHistory: [{ t: 0, x: 0, v: 0, a: 0 }],
			playbackHistory: [],
			selectedMode: 'record'
		});
	},
	
	// Mode selection with data separation
	setMode: (mode) => set(produce((draft) => {
		draft.selectedMode = mode;
		
		// When switching to playback mode, prepare playback history from recorded data
		if (mode === 'playback' && draft.recordAndPlaybackModel.hasRecordedData) {
			// Convert recorded states to history format for graphs
			draft.playbackHistory = draft.recordAndPlaybackModel.recordedStates.map(state => ({
				t: state.time,
				x: state.position,
				v: state.velocity,
				a: state.acceleration
			}));
			
			// Add initial point at t=0 if not present
			if (draft.playbackHistory.length === 0 || draft.playbackHistory[0].t > 0) {
				draft.playbackHistory.unshift({ t: 0, x: 0, v: 0, a: 0 });
			}
			
			// Initialize playback position to beginning when first switching to playback mode
			draft.recordAndPlaybackModel.currentPlaybackIndex = 0;
			draft.recordAndPlaybackModel.playbackTime = 0;
			
			// Set simulation state to the beginning for display
			if (draft.recordAndPlaybackModel.recordedStates.length > 0) {
				const firstState = draft.recordAndPlaybackModel.recordedStates[0];
				draft.position = firstState.position;
				draft.prevPosition = firstState.position;
				draft.velocity = firstState.velocity;
				draft.acceleration = firstState.acceleration;
				draft.time = firstState.time;
			}
		} else if (mode === 'record') {
			// When switching back to record, restore simulation state to where recording left off
			const recordingTime = draft.recordAndPlaybackModel.getRecordingContinuationTime();
			
			// Find the recorded state at the continuation time
			let continuationState = null;
			if (draft.recordAndPlaybackModel.recordedStates.length > 0) {
				// Find the last recorded state at or before the continuation time
				for (let i = draft.recordAndPlaybackModel.recordedStates.length - 1; i >= 0; i--) {
					if (draft.recordAndPlaybackModel.recordedStates[i].time <= recordingTime + 1e-9) {
						continuationState = draft.recordAndPlaybackModel.recordedStates[i];
						break;
					}
				}
			}
			
			// Restore simulation to the recording continuation point
			if (continuationState) {
				draft.position = continuationState.position;
				draft.prevPosition = continuationState.position;
				draft.velocity = continuationState.velocity;
				draft.acceleration = continuationState.acceleration;
				draft.time = continuationState.time;
			} else {
				// No recorded data, start from initial state
				draft.position = 0;
				draft.prevPosition = 0;
				draft.velocity = 0;
				draft.acceleration = 0;
				draft.time = 0;
			}
			
			// Ensure we have proper live history starting from continuation point
			if (draft.liveHistory.length === 0) {
				draft.liveHistory = [{ t: draft.time, x: draft.position, v: draft.velocity, a: draft.acceleration }];
			}
		}
	})),
	
	// Main play/pause that works with selected mode (matches Java version)
	togglePlayPause: () => {
		const state = get();
		if (state.playing) {
			// If playing, stop current operation
			if (state.recordAndPlaybackModel.isRecording) {
				state.recordAndPlaybackModel.stopRecording();
			} else if (state.recordAndPlaybackModel.isPlaying) {
				state.recordAndPlaybackModel.stopPlayback();
			}
			set({ playing: false });
		} else {
			// If paused, start based on selected mode
			if (state.selectedMode === 'record') {
				// Start recording from where recording last left off, not from playback position
				const recordingContinuationTime = state.recordAndPlaybackModel.getRecordingContinuationTime();
				state.recordAndPlaybackModel.startRecording(recordingContinuationTime);
				set({ playing: true });
			} else if (state.selectedMode === 'playback' && state.recordAndPlaybackModel.hasRecordedData) {
				// Start playback from current timeline slider position (not from beginning)
				state.recordAndPlaybackModel.startPlayback();
				set({ playing: true });
			}
		}
	},
	// Removed checkPlaybackCompletion - now handled directly in step function
	setPlaybackTime: (time) => {
		const state = get();
		state.recordAndPlaybackModel.setPlaybackTime(time);
	},

	// Advance the simulation by dt (in seconds)
	step: (dtSeconds) => set(produce((draft) => {
		const recordModel = draft.recordAndPlaybackModel;
		
		// If in playback mode, use recorded states instead of simulation
		if (recordModel.isPlaying) {
			// Advance playback time by the actual time step (smooth time-based playback)
			const newPlaybackTime = recordModel.playbackTime + dtSeconds;
			
			// Find the recorded state closest to the new playback time
			let closestState = null;
			let closestTimeDiff = Infinity;
			
			for (let i = 0; i < recordModel.recordedStates.length; i++) {
				const timeDiff = Math.abs(recordModel.recordedStates[i].time - newPlaybackTime);
				if (timeDiff < closestTimeDiff) {
					closestTimeDiff = timeDiff;
					closestState = recordModel.recordedStates[i];
					recordModel.currentPlaybackIndex = i;
				}
			}
			
			// Check if we've reached or passed the end of recorded data
			const maxRecordedTime = recordModel.recordedStates.length > 0 
				? recordModel.recordedStates[recordModel.recordedStates.length - 1].time 
				: 0;
			
			if (newPlaybackTime >= maxRecordedTime) {
				// Reached the end - stop playback and set to final state
				if (recordModel.recordedStates.length > 0) {
					const finalState = recordModel.recordedStates[recordModel.recordedStates.length - 1];
					draft.prevPosition = draft.position;
					draft.position = finalState.position;
					draft.velocity = finalState.velocity;
					draft.acceleration = finalState.acceleration;
					draft.time = finalState.time;
					recordModel.playbackTime = finalState.time;
				}
				recordModel.stopPlayback();
				draft.playing = false;
			} else if (closestState) {
				// Update simulation state based on the closest recorded state
				draft.prevPosition = draft.position;
				draft.position = closestState.position;
				draft.velocity = closestState.velocity;
				draft.acceleration = closestState.acceleration;
				draft.time = newPlaybackTime; // Use smooth time advancement
				
				// Update playback time for timeline scrubber sync
				recordModel.playbackTime = newPlaybackTime;
			} else {
				// No recorded states available, stop playback
				recordModel.stopPlayback();
				draft.playing = false;
			}
		} else {
			// Normal simulation step
			draft.prevPosition = draft.position;
			const next = stepState(draft, dtSeconds);
			draft.position = next.position;
			draft.velocity = next.velocity;
			draft.time = next.time;
			
			// Record state only when explicitly recording
			if (recordModel.isRecording) {
				recordModel.recordState({
					time: draft.time,
					position: draft.position,
					velocity: draft.velocity,
					acceleration: draft.acceleration,
				});
			}
		}
		
		// Update appropriate history based on current mode
		if (draft.selectedMode === 'record' || recordModel.isRecording) {
			// Update live history during recording
			draft.liveHistory.push({ t: draft.time, x: draft.position, v: draft.velocity, a: draft.acceleration });
			// Keep live history bounded
			if (draft.liveHistory.length > 1000) {
				draft.liveHistory.splice(0, draft.liveHistory.length - 1000);
			}
		}
		// Note: playbackHistory is updated when switching to playback mode, not during stepping
	})),
	
	// Getter to return appropriate history based on current mode
	getCurrentHistory: () => {
		const state = get();
		return state.selectedMode === 'playback' ? state.playbackHistory : state.liveHistory;
	}
}));

export default useSimStore;
