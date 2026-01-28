import { useState, useMemo, useEffect } from 'react';
import { X } from 'lucide-react';
import {
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { apiGet } from '../api/client';

interface CandlestickData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface CandlestickChartModalProps {
  symbol: string;
  name: string;
  isOpen: boolean;
  onClose: () => void;
}

type TimeGranularity = '1D' | '1W' | '1M' | '3M' | '6M' | '1Y';

const CustomCandlestick = (props: any) => {
  const { x, y, width, payload } = props;
  const { open, high, low, close } = payload;
  
  const isGreen = close > open;
  const color = isGreen ? '#10b981' : '#ef4444';
  const bodyHeight = Math.abs(close - open);
  const bodyY = Math.min(close, open);
  
  // Calculate y-scale
  const yScale = props.height / (props.yMax - props.yMin);
  const candleX = x + width / 2;
  
  const highY = y + (props.yMax - high) * yScale;
  const lowY = y + (props.yMax - low) * yScale;
  const openY = y + (props.yMax - open) * yScale;
  const closeY = y + (props.yMax - close) * yScale;
  const bodyYPos = Math.min(openY, closeY);
  const bodyHeightPx = Math.abs(closeY - openY);

  return (
    <g>
      {/* Wick */}
      <line
        x1={candleX}
        y1={highY}
        x2={candleX}
        y2={lowY}
        stroke={color}
        strokeWidth={1}
      />
      {/* Body */}
      <rect
        x={x + 2}
        y={bodyYPos}
        width={Math.max(width - 4, 1)}
        height={Math.max(bodyHeightPx, 1)}
        fill={color}
        stroke={color}
        strokeWidth={1}
      />
    </g>
  );
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload[0]) {
    const data = payload[0].payload;
    const isGreen = data.close > data.open;
    
    return (
      <div className="bg-white dark:bg-slate-800 border dark:border-slate-600 rounded-lg shadow-lg p-3">
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">{data.date}</p>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between gap-4">
            <span className="text-slate-600 dark:text-slate-400">Open:</span>
            <span className="font-semibold text-slate-900 dark:text-white">₹{data.open.toFixed(2)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-600 dark:text-slate-400">High:</span>
            <span className="font-semibold text-slate-900 dark:text-white">₹{data.high.toFixed(2)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-600 dark:text-slate-400">Low:</span>
            <span className="font-semibold text-slate-900 dark:text-white">₹{data.low.toFixed(2)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-600 dark:text-slate-400">Close:</span>
            <span className={`font-semibold ${isGreen ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              ₹{data.close.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between gap-4 pt-1 border-t dark:border-slate-700">
            <span className="text-slate-600 dark:text-slate-400">Volume:</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              {(data.volume / 1000000).toFixed(2)}M
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export function CandlestickChartModal({ symbol, name, isOpen, onClose }: CandlestickChartModalProps) {
  const [granularity, setGranularity] = useState<TimeGranularity>('1M');
  const [chartData, setChartData] = useState<CandlestickData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    apiGet<CandlestickData[]>('/api/candlesticks', { symbol, granularity })
      .then((data) => {
        if (isMounted) {
          setChartData(data);
        }
      })
      .catch((error) => {
        console.error('Failed to load candlesticks', error);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [symbol, granularity]);

  const yDomain = useMemo(() => {
    if (chartData.length === 0) {
      return [0, 0];
    }
    const allPrices = chartData.flatMap(d => [d.high, d.low]);
    const min = Math.min(...allPrices);
    const max = Math.max(...allPrices);
    const padding = (max - min) * 0.1;
    return [min - padding, max + padding];
  }, [chartData]);

  const currentPrice = chartData[chartData.length - 1]?.close || 0;
  const priceChange = chartData.length >= 2 
    ? currentPrice - chartData[0].close 
    : 0;
  const priceChangePercent = chartData.length >= 2
    ? ((priceChange / chartData[0].close) * 100)
    : 0;

  if (!isOpen) return null;

  const timeOptions: TimeGranularity[] = ['1D', '1W', '1M', '3M', '6M', '1Y'];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div 
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b dark:border-slate-700">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{symbol}</h2>
              <span className="text-lg text-slate-600 dark:text-slate-400">{name}</span>
            </div>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-3xl font-bold text-slate-900 dark:text-white">
                ₹{currentPrice.toFixed(2)}
              </span>
              <span className={`text-lg font-semibold ${
                priceChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)} ({priceChangePercent >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%)
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="h-6 w-6 text-slate-500 dark:text-slate-400" />
          </button>
        </div>

        {/* Time Granularity Controls */}
        <div className="flex items-center gap-2 px-6 py-4 border-b dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
          {timeOptions.map((option) => (
            <button
              key={option}
              onClick={() => setGranularity(option)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                granularity === option
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border dark:border-slate-600'
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        {/* Chart */}
        <div className="p-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-[450px] text-sm text-slate-500 dark:text-slate-400">
              Loading chart data...
            </div>
          ) : (
          <ResponsiveContainer width="100%" height={450}>
            <ComposedChart
              data={chartData}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" />
              <XAxis 
                dataKey="date" 
                tick={{ fill: '#64748b', fontSize: 12 }}
                interval={Math.floor(chartData.length / 10)}
              />
              <YAxis 
                domain={yDomain}
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickFormatter={(value) => `₹${value.toFixed(0)}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="high"
                shape={(props: any) => {
                  const yMax = yDomain[1];
                  const yMin = yDomain[0];
                  const height = 450 - 50; // Adjust for margins
                  return <CustomCandlestick {...props} yMax={yMax} yMin={yMin} height={height} />;
                }}
              />
            </ComposedChart>
          </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}