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

export const useSimStore = create((set, get) => ({
	// Simulation state
	position: 0,
	prevPosition: 0,
	velocity: 0,
	acceleration: 0,
	time: 0,
	playing: false,
	// Anchor values at t=0 for graphs
	initialX: 0,
	initialV: 0,
	initialA: 0,
	// History for plotting
	history: [
		{ t: 0, x: 0, v: 0, a: 0 },
	],

	// Controls
	setPosition: (position) => set((state) => {
		if (state.time === 0) {
			const nextHistory0 = { ...state.history[0], x: position };
			return { position, initialX: position, history: [ nextHistory0, ...state.history.slice(1) ] };
		}
		return { position };
	}),
	setVelocity: (velocity) => set((state) => {
		if (state.time === 0) {
			const nextHistory0 = { ...state.history[0], v: velocity };
			return { velocity, initialV: velocity, history: [ nextHistory0, ...state.history.slice(1) ] };
		}
		return { velocity };
	}),
	setAcceleration: (acceleration) => set((state) => {
		if (state.time === 0) {
			const nextHistory0 = { ...state.history[0], a: acceleration };
			return { acceleration, initialA: acceleration, history: [ nextHistory0, ...state.history.slice(1) ] };
		}
		return { acceleration };
	}),
	play: () => set({ playing: true }),
	pause: () => set({ playing: false }),
	reset: () => set({ position: 0, prevPosition: 0, velocity: 0, acceleration: 0, time: 0, initialX: 0, initialV: 0, initialA: 0, history: [{ t: 0, x: 0, v: 0, a: 0 }] }),

	// Advance the simulation by dt (in seconds)
	step: (dtSeconds) => set(produce((draft) => {
		// capture previous position for render interpolation
		draft.prevPosition = draft.position;
		const next = stepState(draft, dtSeconds);
		draft.position = next.position;
		draft.velocity = next.velocity;
		draft.time = next.time;
		// Acceleration constant over dt
		draft.history.push({ t: draft.time, x: draft.position, v: draft.velocity, a: draft.acceleration });
		// Keep history bounded
		if (draft.history.length > 1000) {
			draft.history.splice(0, draft.history.length - 1000);
		}
	})),
}));

export default useSimStore;

