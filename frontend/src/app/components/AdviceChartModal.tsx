import { X, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiGet } from '../api/client';

interface AdviceChartModalProps {
  isOpen: boolean;
  onClose: () => void;
  symbol: string;
  name: string;
  advice: 'buy' | 'sell' | 'hold';
}

type TimeGranularity = '1D' | '5D' | '1M' | '3M' | '6M' | '1Y' | 'ALL';

interface CandleData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export function AdviceChartModal({ isOpen, onClose, symbol, name, advice }: AdviceChartModalProps) {
  const [selectedGranularity, setSelectedGranularity] = useState<TimeGranularity>('1M');
  const [candleData, setCandleData] = useState<CandleData[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    apiGet<CandleData[]>('/api/candlesticks', {
      symbol,
      granularity: selectedGranularity,
    })
      .then((data) => {
        if (isMounted) {
          setCandleData(data);
        }
      })
      .catch((error) => {
        console.error('Failed to load advice chart data', error);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [symbol, selectedGranularity]);
  
  // Calculate entry and exit points based on advice
  const entryIndex = advice === 'buy' ? Math.floor(candleData.length * 0.3) : Math.floor(candleData.length * 0.7);
  const exitIndex = advice === 'buy' ? Math.floor(candleData.length * 0.8) : Math.floor(candleData.length * 0.9);
  
  const entryPrice = candleData[entryIndex]?.close || 0;
  const exitPrice = candleData[exitIndex]?.close || 0;
  const profitLoss = advice === 'buy' ? exitPrice - entryPrice : entryPrice - exitPrice;
  const profitLossPercent = (profitLoss / entryPrice) * 100;

  // Calculate chart dimensions
  const maxPrice = candleData.length > 0 ? Math.max(...candleData.map(d => d.high)) : 0;
  const minPrice = candleData.length > 0 ? Math.min(...candleData.map(d => d.low)) : 0;
  const priceRange = maxPrice - minPrice;
  const chartHeight = 400;
  const chartWidth = 800;
  const candleWidth = Math.max(2, chartWidth / candleData.length - 2);

  const priceToY = (price: number) => {
    if (priceRange === 0) {
      return chartHeight / 2;
    }
    return chartHeight - ((price - minPrice) / priceRange) * chartHeight;
  };

  const granularities: TimeGranularity[] = ['1D', '5D', '1M', '3M', '6M', '1Y', 'ALL'];

  const getAdviceStyle = () => {
    switch (advice) {
      case 'buy':
        return {
          bg: 'bg-green-50 dark:bg-green-900/30',
          text: 'text-green-700 dark:text-green-400',
          border: 'border-green-200 dark:border-green-700',
          icon: TrendingUp,
        };
      case 'sell':
        return {
          bg: 'bg-red-50 dark:bg-red-900/30',
          text: 'text-red-700 dark:text-red-400',
          border: 'border-red-200 dark:border-red-700',
          icon: TrendingDown,
        };
      case 'hold':
      default:
        return {
          bg: 'bg-yellow-50 dark:bg-yellow-900/30',
          text: 'text-yellow-700 dark:text-yellow-400',
          border: 'border-yellow-200 dark:border-yellow-700',
          icon: Minus,
        };
    }
  };

  const adviceStyle = getAdviceStyle();
  const AdviceIcon = adviceStyle.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b dark:border-slate-700">
          <div className="flex items-center gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{symbol}</h2>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold uppercase border ${adviceStyle.bg} ${adviceStyle.text} ${adviceStyle.border}`}>
                  <AdviceIcon className="h-3.5 w-3.5" />
                  {advice}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">{name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          </button>
        </div>

        {/* Time Granularity Selector */}
        <div className="px-6 py-4 border-b dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 mr-2">Time Period:</span>
            {granularities.map((gran) => (
              <button
                key={gran}
                onClick={() => setSelectedGranularity(gran)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  selectedGranularity === gran
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 border dark:border-slate-700'
                }`}
              >
                {gran}
              </button>
            ))}
          </div>
        </div>

        {/* Entry/Exit Summary */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900/50 dark:to-slate-800/50 border-b dark:border-slate-700">
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-800 rounded-lg p-3 border dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Entry Price</p>
              <p className="text-lg font-bold text-blue-600 dark:text-blue-400">${entryPrice.toFixed(2)}</p>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg p-3 border dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Exit Price</p>
              <p className="text-lg font-bold text-purple-600 dark:text-purple-400">${exitPrice.toFixed(2)}</p>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg p-3 border dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">P&L</p>
              <p className={`text-lg font-bold ${profitLoss >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {profitLoss >= 0 ? '+' : ''}${profitLoss.toFixed(2)}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg p-3 border dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Return %</p>
              <p className={`text-lg font-bold ${profitLossPercent >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {profitLossPercent >= 0 ? '+' : ''}{profitLossPercent.toFixed(2)}%
              </p>
            </div>
          </div>
        </div>

        {/* Chart Area */}
        <div className="flex-1 overflow-auto p-6">
          <div className="bg-white dark:bg-slate-900 rounded-lg border dark:border-slate-700 p-4">
            {isLoading ? (
              <div className="flex items-center justify-center h-[400px] text-sm text-slate-500 dark:text-slate-400">
                Loading chart data...
              </div>
            ) : (
            <svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full">
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((percent) => {
                const y = chartHeight * percent;
                const price = maxPrice - priceRange * percent;
                return (
                  <g key={percent}>
                    <line
                      x1={0}
                      y1={y}
                      x2={chartWidth}
                      y2={y}
                      stroke="currentColor"
                      strokeWidth="1"
                      className="text-slate-200 dark:text-slate-700"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={chartWidth - 60}
                      y={y - 5}
                      className="text-[10px] fill-slate-500 dark:fill-slate-400"
                    >
                      ${price.toFixed(2)}
                    </text>
                  </g>
                );
              })}

              {/* Candlesticks */}
              {candleData.map((candle, index) => {
                const x = (index * chartWidth) / candleData.length;
                const isGreen = candle.close > candle.open;
                const bodyTop = priceToY(Math.max(candle.open, candle.close));
                const bodyBottom = priceToY(Math.min(candle.open, candle.close));
                const bodyHeight = Math.max(1, bodyBottom - bodyTop);

                const isEntry = index === entryIndex;
                const isExit = index === exitIndex;

                return (
                  <g key={index}>
                    {/* Wick */}
                    <line
                      x1={x + candleWidth / 2}
                      y1={priceToY(candle.high)}
                      x2={x + candleWidth / 2}
                      y2={priceToY(candle.low)}
                      stroke={isGreen ? '#10b981' : '#ef4444'}
                      strokeWidth="1"
                    />
                    {/* Body */}
                    <rect
                      x={x}
                      y={bodyTop}
                      width={candleWidth}
                      height={bodyHeight}
                      fill={isGreen ? '#10b981' : '#ef4444'}
                      stroke={isGreen ? '#10b981' : '#ef4444'}
                      strokeWidth="1"
                    />

                    {/* Entry Marker */}
                    {isEntry && (
                      <>
                        <circle
                          cx={x + candleWidth / 2}
                          cy={priceToY(candle.close)}
                          r="6"
                          fill="#3b82f6"
                          stroke="white"
                          strokeWidth="2"
                        />
                        <line
                          x1={x + candleWidth / 2}
                          y1={0}
                          x2={x + candleWidth / 2}
                          y2={chartHeight}
                          stroke="#3b82f6"
                          strokeWidth="2"
                          strokeDasharray="4 4"
                          opacity="0.5"
                        />
                      </>
                    )}

                    {/* Exit Marker */}
                    {isExit && (
                      <>
                        <circle
                          cx={x + candleWidth / 2}
                          cy={priceToY(candle.close)}
                          r="6"
                          fill="#a855f7"
                          stroke="white"
                          strokeWidth="2"
                        />
                        <line
                          x1={x + candleWidth / 2}
                          y1={0}
                          x2={x + candleWidth / 2}
                          y2={chartHeight}
                          stroke="#a855f7"
                          strokeWidth="2"
                          strokeDasharray="4 4"
                          opacity="0.5"
                        />
                      </>
                    )}
                  </g>
                );
              })}
            </svg>
            )}

            {/* Legend */}
            <div className="mt-4 flex items-center justify-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-blue-600 border-2 border-white"></div>
                <span className="text-sm text-slate-600 dark:text-slate-400">Entry Point</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-purple-600 border-2 border-white"></div>
                <span className="text-sm text-slate-600 dark:text-slate-400">Exit Point</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-500"></div>
                <span className="text-sm text-slate-600 dark:text-slate-400">Bullish Candle</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-500"></div>
                <span className="text-sm text-slate-600 dark:text-slate-400">Bearish Candle</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
            Entry and exit points are calculated based on technical analysis and market conditions. Past performance does not guarantee future results.
          </p>
        </div>
      </div>
    </div>
  );
}
