// Deterministic integrator utilities, separated for testability.

export function integrateConstantAcceleration(position, velocity, acceleration, dtSeconds) {
	const nextVelocity = velocity + acceleration * dtSeconds;
	const averageVelocity = (velocity + nextVelocity) / 2;
	const nextPosition = position + averageVelocity * dtSeconds;
	return { nextPosition, nextVelocity };
}

export function clamp(value, min, max) {
	return Math.max(min, Math.min(max, value));
}

