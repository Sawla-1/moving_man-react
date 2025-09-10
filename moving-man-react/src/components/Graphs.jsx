import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import useSimStore from '../store/useSimStore';

export function PositionVelocityAccelerationGraphs() {
	const history = useSimStore((s) => s.history);
	const fmt = (n) => {
		const num = Number(n);
		return Number.isFinite(num) ? num.toPrecision(2) : n;
	};

	const TooltipContent = ({ active, payload, label, title }) => {
		if (!active || !payload || !payload.length) { return null; }
		return (
			<div style={{ background: '#ffffff', color: '#111', border: '1px solid #ddd', padding: 8, borderRadius: 6 }}>
				<div style={{ fontSize: 12, marginBottom: 4 }}>time: {fmt(label)}</div>
				<div style={{ fontSize: 12 }}>{title}: {fmt(payload[0].value)}</div>
			</div>
		);
	};
	return (
		<div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
			<div style={{ height: 180, background: '#fff', borderRadius: 8, padding: 8 }}>
				<ResponsiveContainer width="100%" height="100%">
					<LineChart data={history} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
						<CartesianGrid strokeDasharray="3 3" />
						<XAxis dataKey="t" tickFormatter={fmt} />
						<YAxis yAxisId="x" tickFormatter={fmt} label={{ value: 'x (m)', angle: -90, position: 'insideLeft' }} />
						<Tooltip content={<TooltipContent title="position" />} />
						<Legend />
						<Line yAxisId="x" type="monotone" dataKey="x" stroke="#1976d2" dot={false} name="position" />
					</LineChart>
				</ResponsiveContainer>
			</div>
			<div style={{ height: 180, background: '#fff', borderRadius: 8, padding: 8 }}>
				<ResponsiveContainer width="100%" height="100%">
					<LineChart data={history} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
						<CartesianGrid strokeDasharray="3 3" />
						<XAxis dataKey="t" tickFormatter={fmt} />
						<YAxis yAxisId="v" tickFormatter={fmt} label={{ value: 'v (m/s)', angle: -90, position: 'insideLeft' }} />
						<Tooltip content={<TooltipContent title="velocity" />} />
						<Legend />
						<Line yAxisId="v" type="monotone" dataKey="v" stroke="#2e7d32" dot={false} name="velocity" />
					</LineChart>
				</ResponsiveContainer>
			</div>
			<div style={{ height: 180, background: '#fff', borderRadius: 8, padding: 8 }}>
				<ResponsiveContainer width="100%" height="100%">
					<LineChart data={history} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
						<CartesianGrid strokeDasharray="3 3" />
						<XAxis dataKey="t" tickFormatter={fmt} />
						<YAxis yAxisId="a" tickFormatter={fmt} label={{ value: 'a (m/s^2)', angle: -90, position: 'insideLeft' }} />
						<Tooltip content={<TooltipContent title="acceleration" />} />
						<Legend />
						<Line yAxisId="a" type="stepAfter" dataKey="a" stroke="#d32f2f" dot={false} name="acceleration" />
					</LineChart>
				</ResponsiveContainer>
			</div>
		</div>
	);
}

export default PositionVelocityAccelerationGraphs;

