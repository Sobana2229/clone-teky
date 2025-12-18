import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip
} from 'recharts';

const DashboardAreaChart = ({ chartData = [], selectedComponent = 'All Components' }) => {
    // Transform API data to chart format
    // API returns: { month: 'MMM YYYY', salary: number, spk: number, loanAndAdvance: number }
    // Chart expects: { month: string, series1: loanAndAdvance (blue), series2: spk (orange), series3: salary (green) }
    const transformedData = chartData.length > 0 
        ? chartData.map(item => ({
            month: item.month,
            series1: item.loanAndAdvance || 0,  // Blue line - Loan + Advance Salary
            series2: item.spk || 0,              // Orange line - SPK
            series3: item.salary || 0            // Green line - Salary
        }))
        : [
            // Fallback empty data if no API data
            { month: 'No Data', series1: 0, series2: 0, series3: 0 }
        ];

    const showAll = selectedComponent === 'All Components';
    const showSalary = showAll || selectedComponent === 'Salary';
    const showLoanAndAdvance = showAll || selectedComponent === 'Loan And Advance Salary';
    const showSpk = showAll || selectedComponent === 'SPK';

    /* biar bisa break ke bawah labalnya */
    const CustomXAxisTick = ({ x, y, payload }) => {
        const parts = payload.value.split(' ');
        const month = parts[0]; // e.g., "Jan"
        const year = parts[1];  // e.g., "2025"

        return (
            <g transform={`translate(${x},${y})`}>
                <text
                    x={0}
                    y={0}
                    dy={16}
                    textAnchor="middle"
                    fill="#9ca3af"
                    fontSize={14}
                >
                    {month}
                </text>
                <text
                    x={0}
                    y={0}
                    dy={32}
                    textAnchor="middle"
                    fill="#9ca3af"
                    fontSize={14}
                >
                    {year}
                </text>
            </g>
        );
    };

    // Format Y-axis values
    const formatYAxis = (value) => {
        if (value >= 1000) {
            return `${value / 1000} K`;
        }
        return value;
    };

    return (
        <div 
            className="bg-white"
        >
            <div className="w-full h-80">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                        data={transformedData}
                        margin={{ top: 0, right: 5, left: -5, bottom: 0 }}
                    >
                        {/* Subtle grid lines */}
                        <CartesianGrid
                            strokeDasharray="0"
                            stroke="#e5e7eb"
                            horizontal={false}
                        />

                        {/* X-Axis styling */}
                        <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            tick={<CustomXAxisTick />}
                            height={60}
                            dy={10}
                        />

                        {/* Y-Axis styling */}
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 14, fill: '#9ca3af' }}
                            domain={[0, 'auto']}
                            tickFormatter={formatYAxis}
                            dx={-10}
                        />

                        {/* Tooltip */}
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#fff',
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                fontSize: '12px'
                            }}
                            formatter={(value) => `$${value.toLocaleString()}`}
                        />

                        {/* Color Fill Gradients */}
                        <defs>
                            {/* Blue gradient */}
                            <linearGradient id="colorSeries1" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#dbeafe" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#dbeafe" stopOpacity={0} />
                            </linearGradient>
                            {/* Orange gradient */}
                            <linearGradient id="colorSeries2" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#fed7aa" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#fed7aa" stopOpacity={0} />
                            </linearGradient>
                            {/* Teal gradient */}
                            <linearGradient id="colorSeries3" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ccfbf1" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#ccfbf1" stopOpacity={0} />
                            </linearGradient>
                        </defs>

                        {/* Area 3 - Teal (Draw first, appears at back) */}
                        <Area
                            type="monotone"
                            dataKey="series3"
                            stroke="#14b8a6"
                            strokeWidth={2}
                            fill="url(#colorSeries3)"
                            fillOpacity={1}
                            dot={{ fill: '#14b8a6', strokeWidth: 0, r: 3 }}
                            activeDot={{ r: 5, fill: '#0d9488', strokeWidth: 2, stroke: '#fff' }}
                            hide={!showSalary}
                        />

                        {/* Area 2 - Orange (Draw second, appears in middle) */}
                        <Area
                            type="monotone"
                            dataKey="series2"
                            stroke="#f97316"
                            strokeWidth={2}
                            fill="url(#colorSeries2)"
                            fillOpacity={1}
                            dot={{ fill: '#f97316', strokeWidth: 0, r: 3 }}
                            activeDot={{ r: 5, fill: '#ea580c', strokeWidth: 2, stroke: '#fff' }}
                            baseLine={0}
                            hide={!showSpk}
                        />

                        {/* Area 1 - Blue (Draw last, appears at front) */}
                        <Area
                            type="monotone"
                            dataKey="series1"
                            stroke="#3b82f6"
                            strokeWidth={2}
                            fill="url(#colorSeries1)"
                            fillOpacity={1}
                            dot={{ fill: '#3b82f6', strokeWidth: 0, r: 3 }}
                            activeDot={{ r: 5, fill: '#2563eb', strokeWidth: 2, stroke: '#fff' }}
                            baseLine={0}
                            hide={!showLoanAndAdvance}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default DashboardAreaChart;