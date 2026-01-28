import { useState, useEffect } from 'react';
import { ArrowUpRight, ArrowDownRight, TrendingUp, Star, LineChart as LineChartIcon, Lightbulb, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { MAChartModal } from './MAChartModal';
import { CandlestickChartModal } from './CandlestickChartModal';
import { AdviceChartModal } from './AdviceChartModal';
import { apiGet } from '../api/client';

export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  pe: number;
  avgVolume20d: number;
  avgVolume3d: number;
  high52w: number;
  low52w: number;
  rs: number; // Relative Strength
  ard: number; // Average Rate of Distribution
  trendIntensity: number; // Trend Intensity
  maData: Array<{
    date: string;
    price: number;
    ma20: number;
    ma50: number;
    ma100: number;
    ma200: number;
  }>;
}

interface StockTableProps {
  stocks: Stock[];
}

export function StockTable({ stocks }: StockTableProps) {
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [isMAModalOpen, setIsMAModalOpen] = useState(false);
  const [isCandlestickModalOpen, setIsCandlestickModalOpen] = useState(false);
  const [isAdviceModalOpen, setIsAdviceModalOpen] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  const [stockAdvice, setStockAdvice] = useState<Record<string, 'buy' | 'sell' | 'hold'>>({});

  // Refresh advice from server every 30 minutes
  useEffect(() => {
    let isMounted = true;
    const refreshAdvice = () => {
      if (stocks.length === 0) return;
      const symbols = stocks.map((stock) => stock.symbol).join(',');
      apiGet<{ advice: Record<string, 'buy' | 'sell' | 'hold'> }>('/api/stock-advice', { symbols })
        .then((data) => {
          if (isMounted) {
            setStockAdvice(data.advice ?? {});
          }
        })
        .catch((error) => {
          console.error('Failed to load stock advice', error);
        });
    };

    refreshAdvice();
    // Set up interval to refresh every 30 minutes (1800000 ms)
    const interval = setInterval(refreshAdvice, 1800000);

    // Cleanup interval on component unmount
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [stocks]);

  const formatNumber = (num: number, decimals: number = 2): string => {
    return num.toLocaleString('en-US', { 
      minimumFractionDigits: decimals, 
      maximumFractionDigits: decimals 
    });
  };

  const formatVolume = (num: number): string => {
    if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
    return num.toString();
  };

  const getTrendIntensityColor = (value: number): string => {
    if (value >= 70) return 'bg-green-100 text-green-700 border-green-200';
    if (value >= 40) return 'bg-blue-100 text-blue-700 border-blue-200';
    if (value >= 20) return 'bg-orange-100 text-orange-700 border-orange-200';
    return 'bg-red-100 text-red-700 border-red-200';
  };

  const getRSColor = (value: number): string => {
    if (value >= 70) return 'text-green-600 font-semibold';
    if (value >= 50) return 'text-blue-600';
    if (value >= 30) return 'text-orange-600';
    return 'text-red-600';
  };

  const handleMAClick = (stock: Stock) => {
    setSelectedStock(stock);
    setIsMAModalOpen(true);
  };

  const handleCandlestickClick = (stock: Stock) => {
    setSelectedStock(stock);
    setIsCandlestickModalOpen(true);
  };

  const handleAdviceClick = (stock: Stock) => {
    setSelectedStock(stock);
    setIsAdviceModalOpen(true);
  };

  const handleDropdownClick = (symbol: string) => {
    if (openDropdown === symbol) {
      setOpenDropdown(null);
    } else {
      setOpenDropdown(symbol);
    }
  };

  const handleCallChange = (symbol: string, call: 'buy' | 'sell' | 'hold') => {
    setStockAdvice({
      ...stockAdvice,
      [symbol]: call,
    });
    setOpenDropdown(null);
  };

  const getAdviceStyle = (advice: 'buy' | 'sell' | 'hold' | undefined) => {
    switch (advice) {
      case 'buy':
        return 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-700';
      case 'sell':
        return 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-700';
      case 'hold':
      default:
        return 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-700';
    }
  };

  // Pagination calculations
  const totalStocks = stocks.length;
  const totalPages = Math.ceil(totalStocks / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalStocks);
  const paginatedStocks = stocks.slice(startIndex, endIndex);

  // Reset to page 1 if current page exceeds total pages
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (value: number) => {
    setItemsPerPage(value);
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('...');
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  return (
    <>
      <div className="flex flex-col gap-4 flex-1">
        <div className="flex-1 bg-white dark:bg-slate-800 rounded-lg border dark:border-slate-700 shadow-sm overflow-hidden">
          <ScrollArea className="h-[calc(100vh-350px)]">
            <div className="min-w-max">
              <table className="w-full border-collapse">
                <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800 border-b dark:border-slate-700">
                  <tr>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      #
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider min-w-[200px]">
                      Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Symbol
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      % Change
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Volume
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      RS
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      MA
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      ARD
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Trend Intensity
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Advice
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {stocks.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-4 py-12 text-center text-slate-500 dark:text-slate-400">
                        <div className="flex flex-col items-center gap-2">
                          <TrendingUp className="h-12 w-12 text-slate-300 dark:text-slate-600" />
                          <p className="text-sm">No stocks match your filters</p>
                          <p className="text-xs text-slate-400">Try adjusting your filter criteria</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedStocks.map((stock, index) => (
                      <tr
                        key={stock.symbol}
                        className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors cursor-pointer group"
                      >
                        {/* Serial Number */}
                        <td className="px-4 py-3 text-center">
                          <span className="text-sm text-slate-500 dark:text-slate-400 font-mono">{startIndex + index + 1}</span>
                        </td>

                        {/* Name */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button className="opacity-0 group-hover:opacity-100 transition-opacity">
                              <Star className="h-4 w-4 text-slate-400 hover:text-yellow-500 hover:fill-yellow-500" />
                            </button>
                            <span className="text-sm text-slate-700 dark:text-slate-300">{stock.name}</span>
                          </div>
                        </td>

                        {/* Symbol */}
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleCandlestickClick(stock)}
                            className="font-semibold text-slate-900 dark:text-white font-mono hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                          >
                            {stock.symbol}
                          </button>
                        </td>

                        {/* % Change */}
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {stock.changePercent >= 0 ? (
                              <ArrowUpRight className="h-3.5 w-3.5 text-green-600" />
                            ) : (
                              <ArrowDownRight className="h-3.5 w-3.5 text-red-600" />
                            )}
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium font-mono ${
                                stock.changePercent >= 0
                                  ? 'bg-green-50 text-green-700'
                                  : 'bg-red-50 text-red-700'
                              }`}
                            >
                              {stock.changePercent >= 0 ? '+' : ''}
                              {formatNumber(stock.changePercent)}%
                            </span>
                          </div>
                        </td>

                        {/* Volume */}
                        <td className="px-4 py-3 text-right">
                          <span className="text-sm font-mono text-slate-700 dark:text-slate-300">
                            {formatVolume(stock.volume)}
                          </span>
                        </td>

                        {/* RS (Relative Strength) */}
                        <td className="px-4 py-3 text-center">
                          <span className={`text-sm font-mono font-semibold ${getRSColor(stock.rs)}`}>
                            {formatNumber(stock.rs, 0)}
                          </span>
                        </td>

                        {/* MA (Moving Average) */}
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleMAClick(stock)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md transition-colors text-xs font-medium"
                          >
                            <LineChartIcon className="h-3.5 w-3.5" />
                            View
                          </button>
                        </td>

                        {/* ARD */}
                        <td className="px-4 py-3 text-right">
                          <span className={`text-sm font-mono ${stock.ard >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {stock.ard >= 0 ? '+' : ''}
                            {formatNumber(stock.ard, 2)}%
                          </span>
                        </td>

                        {/* Trend Intensity */}
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getTrendIntensityColor(
                              stock.trendIntensity
                            )}`}
                          >
                            {formatNumber(stock.trendIntensity, 0)}
                          </span>
                        </td>

                        {/* Advice */}
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleAdviceClick(stock)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold uppercase transition-all hover:shadow-md ${getAdviceStyle(stockAdvice[stock.symbol])}`}
                          >
                            <Lightbulb className="h-3.5 w-3.5" />
                            {stockAdvice[stock.symbol] || 'hold'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </ScrollArea>
        </div>

        {/* Pagination Controls */}
        {totalStocks > 0 && (
          <div className="flex items-center justify-between px-6 py-4 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg">
            {/* Left: Items per page selector */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600 dark:text-slate-400 font-medium">Show per page:</span>
              <div className="flex items-center gap-1">
                {[10, 20, 50, 100].map((size) => (
                  <button
                    key={size}
                    onClick={() => handleItemsPerPageChange(size)}
                    className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                      itemsPerPage === size
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Center: Page info */}
            <div className="text-sm text-slate-600 dark:text-slate-400 font-medium">
              Showing <span className="font-semibold text-slate-900 dark:text-white">{startIndex + 1}</span> to{' '}
              <span className="font-semibold text-slate-900 dark:text-white">{endIndex}</span> of{' '}
              <span className="font-semibold text-slate-900 dark:text-white">{totalStocks}</span> stocks
            </div>

            {/* Right: Page navigation */}
            <div className="flex items-center gap-1">
              {/* First Page */}
              <button
                onClick={() => handlePageChange(1)}
                disabled={currentPage === 1}
                className={`p-2 rounded-md transition-colors ${
                  currentPage === 1
                    ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
                title="First page"
              >
                <ChevronsLeft className="h-4 w-4" />
              </button>

              {/* Previous Page */}
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`p-2 rounded-md transition-colors ${
                  currentPage === 1
                    ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
                title="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {/* Page Numbers */}
              <div className="flex items-center gap-1">
                {getPageNumbers().map((page, index) => (
                  <button
                    key={index}
                    onClick={() => typeof page === 'number' && handlePageChange(page)}
                    disabled={typeof page === 'string'}
                    className={`min-w-[36px] px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                      typeof page === 'number' && page === currentPage
                        ? 'bg-blue-600 text-white shadow-sm'
                        : typeof page === 'string'
                        ? 'text-slate-400 dark:text-slate-600 cursor-default'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              {/* Next Page */}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`p-2 rounded-md transition-colors ${
                  currentPage === totalPages
                    ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
                title="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              {/* Last Page */}
              <button
                onClick={() => handlePageChange(totalPages)}
                disabled={currentPage === totalPages}
                className={`p-2 rounded-md transition-colors ${
                  currentPage === totalPages
                    ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
                title="Last page"
              >
                <ChevronsRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MA Chart Modal */}
      {selectedStock && (
        <MAChartModal
          isOpen={isMAModalOpen}
          onClose={() => setIsMAModalOpen(false)}
          symbol={selectedStock.symbol}
          name={selectedStock.name}
          chartData={selectedStock.maData}
        />
      )}

      {/* Candlestick Chart Modal */}
      {selectedStock && (
        <CandlestickChartModal
          isOpen={isCandlestickModalOpen}
          onClose={() => setIsCandlestickModalOpen(false)}
          symbol={selectedStock.symbol}
          name={selectedStock.name}
        />
      )}

      {/* Advice Chart Modal */}
      {selectedStock && (
        <AdviceChartModal
          isOpen={isAdviceModalOpen}
          onClose={() => setIsAdviceModalOpen(false)}
          symbol={selectedStock.symbol}
          name={selectedStock.name}
          advice={stockAdvice[selectedStock.symbol]}
        />
      )}
    </>
  );
}