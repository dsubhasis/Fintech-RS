import { useState, useEffect } from 'react';
import { Newspaper, BookOpen, ListChecks, TrendingUp, Building2, Download, ExternalLink, Link2 } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { CandlestickChartModal } from './CandlestickChartModal';
import { BrokerageConnectionModal } from './BrokerageConnectionModal';
import { apiGet } from '../api/client';

export function AnalysisTab() {
  const [selectedSymbol, setSelectedSymbol] = useState<{ symbol: string; name: string } | null>(null);
  const [isChartModalOpen, setIsChartModalOpen] = useState(false);
  const [isBrokerageModalOpen, setIsBrokerageModalOpen] = useState(false);
  const [newsItems, setNewsItems] = useState<Array<{ id: number; title: string; source: string; time: string; sentiment: string }>>([]);
  const [orderBook, setOrderBook] = useState<Array<{ price: number; buyQty: number; sellQty: number; type: string }>>([]);
  const [orders, setOrders] = useState<Array<{ id: string; symbol: string; type: string; qty: number; price: number; status: string; time: string }>>([]);
  const [promoterHolding, setPromoterHolding] = useState<Array<{ company: string; quarter: string; current: number; previous: number; change: number }>>([]);
  const [institutionalHolding, setInstitutionalHolding] = useState<Array<{ company: string; institution: string; current: number; previous: number; change: number }>>([]);

  const handleSymbolClick = (symbol: string, name: string) => {
    setSelectedSymbol({ symbol, name });
    setIsChartModalOpen(true);
  };

  useEffect(() => {
    let isMounted = true;
    const loadAnalysisData = async () => {
      try {
        const [news, book, ordersData, promoter, institutional] = await Promise.all([
          apiGet<typeof newsItems>('/api/analysis/news'),
          apiGet<typeof orderBook>('/api/analysis/order-book'),
          apiGet<typeof orders>('/api/analysis/orders'),
          apiGet<typeof promoterHolding>('/api/analysis/promoter-holdings'),
          apiGet<typeof institutionalHolding>('/api/analysis/institutional-holdings'),
        ]);
        if (isMounted) {
          setNewsItems(news);
          setOrderBook(book);
          setOrders(ordersData);
          setPromoterHolding(promoter);
          setInstitutionalHolding(institutional);
        }
      } catch (error) {
        console.error('Failed to load analysis data', error);
      }
    };

    loadAnalysisData();
    return () => {
      isMounted = false;
    };
  }, []);

  const getCompanyName = (symbol: string) => {
    switch (symbol) {
      case 'AAPL':
        return 'Apple Inc.';
      case 'MSFT':
        return 'Microsoft Corporation';
      case 'GOOGL':
        return 'Alphabet Inc.';
      case 'NVDA':
        return 'NVIDIA Corporation';
      case 'TSLA':
        return 'Tesla Inc.';
      case 'META':
        return 'Meta Platforms Inc.';
      default:
        return symbol;
    }
  };

  return (
    <ScrollArea className="h-[calc(100vh-180px)]">
      {/* Connect Brokerage Banner */}
      <div className="mb-6 p-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Link2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-white font-semibold text-lg">Connect Your Brokerage Accounts</h3>
              <p className="text-white/90 text-sm">Link Robinhood, JP Morgan, Fidelity and more for real-time portfolio sync</p>
            </div>
          </div>
          <button
            onClick={() => setIsBrokerageModalOpen(true)}
            className="px-6 py-3 bg-white hover:bg-slate-100 text-blue-600 font-semibold rounded-lg transition-colors shadow-lg flex items-center gap-2 group"
          >
            <Link2 className="h-5 w-5 group-hover:rotate-45 transition-transform" />
            Connect Accounts
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6">
        {/* News Display */}
        <div className="bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Newspaper className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h3 className="font-semibold text-slate-900 dark:text-white">Market News</h3>
            </div>
            <button className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">
              View All
            </button>
          </div>
          <div className="space-y-3">
            {newsItems.map((news) => (
              <div key={news.id} className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-slate-900 dark:text-white mb-1">{news.title}</h4>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium">{news.source}</span>
                      <span>•</span>
                      <span>{news.time}</span>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-slate-400 flex-shrink-0" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Book */}
        <div className="bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h3 className="font-semibold text-slate-900 dark:text-white">Order Book</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 ml-auto">Live</span>
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          </div>
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 border-b dark:border-slate-600 pb-2">
              <div className="text-left">Price</div>
              <div className="text-right">Buy Qty</div>
              <div className="text-right">Sell Qty</div>
            </div>
            {orderBook.map((order, index) => (
              <div 
                key={index} 
                className={`grid grid-cols-3 gap-2 text-sm font-mono py-1.5 px-2 rounded ${
                  order.type === 'buy' ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'
                }`}
              >
                <div className={order.type === 'buy' ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}>
                  ${order.price.toFixed(2)}
                </div>
                <div className="text-right text-slate-700 dark:text-slate-300">
                  {order.buyQty > 0 ? order.buyQty.toLocaleString() : '-'}
                </div>
                <div className="text-right text-slate-700 dark:text-slate-300">
                  {order.sellQty > 0 ? order.sellQty.toLocaleString() : '-'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Status */}
        <div className="bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <ListChecks className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h3 className="font-semibold text-slate-900 dark:text-white">Order Status</h3>
          </div>
          <div className="space-y-2">
            <div className="grid grid-cols-6 gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 border-b dark:border-slate-600 pb-2">
              <div>Order ID</div>
              <div>Symbol</div>
              <div>Type</div>
              <div className="text-right">Qty</div>
              <div>Status</div>
              <div className="text-right">Time</div>
            </div>
            {orders.map((order) => (
              <div key={order.id} className="grid grid-cols-6 gap-2 text-sm py-2 px-2 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded transition-colors">
                <div className="font-mono text-slate-600 dark:text-slate-400">{order.id}</div>
                <button
                  onClick={() => handleSymbolClick(order.symbol, getCompanyName(order.symbol))}
                  className="font-semibold font-mono text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer text-left"
                >
                  {order.symbol}
                </button>
                <div>
                  <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                    order.type === 'BUY' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                  }`}>
                    {order.type}
                  </span>
                </div>
                <div className="text-right font-mono dark:text-slate-300">{order.qty}</div>
                <div>
                  <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                    order.status === 'Executed' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' : 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400'
                  }`}>
                    {order.status}
                  </span>
                </div>
                <div className="text-right text-xs text-slate-500 dark:text-slate-400">{order.time}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Change in Promoter Holding */}
        <div className="bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h3 className="font-semibold text-slate-900 dark:text-white">Promoter Holding Changes</h3>
          </div>
          <div className="space-y-2">
            <div className="grid grid-cols-5 gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 border-b dark:border-slate-600 pb-2">
              <div>Company</div>
              <div>Quarter</div>
              <div className="text-right">Current %</div>
              <div className="text-right">Previous %</div>
              <div className="text-right">Change</div>
            </div>
            {promoterHolding.map((holding, index) => (
              <div key={index} className="grid grid-cols-5 gap-2 text-sm py-2 px-2 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded transition-colors">
                <button
                  onClick={() => handleSymbolClick(holding.company, getCompanyName(holding.company))}
                  className="font-semibold font-mono text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer text-left"
                >
                  {holding.company}
                </button>
                <div className="text-slate-600 dark:text-slate-400">{holding.quarter}</div>
                <div className="text-right font-mono dark:text-slate-300">{holding.current}%</div>
                <div className="text-right font-mono text-slate-500 dark:text-slate-400">{holding.previous}%</div>
                <div className={`text-right font-mono font-semibold ${
                  holding.change >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                }`}>
                  {holding.change >= 0 ? '+' : ''}{holding.change}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Institutional Holding Change */}
        <div className="bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h3 className="font-semibold text-slate-900 dark:text-white">Institutional Holding Changes</h3>
          </div>
          <div className="space-y-2">
            <div className="grid grid-cols-5 gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 border-b dark:border-slate-600 pb-2">
              <div>Company</div>
              <div>Institution</div>
              <div className="text-right">Current %</div>
              <div className="text-right">Previous %</div>
              <div className="text-right">Change</div>
            </div>
            {institutionalHolding.map((holding, index) => (
              <div key={index} className="grid grid-cols-5 gap-2 text-sm py-2 px-2 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded">
                <div className="font-semibold font-mono dark:text-white">{holding.company}</div>
                <div className="text-slate-600 dark:text-slate-400">{holding.institution}</div>
                <div className="text-right font-mono dark:text-slate-300">{holding.current}%</div>
                <div className="text-right font-mono text-slate-500 dark:text-slate-400">{holding.previous}%</div>
                <div className={`text-right font-mono font-semibold ${
                  holding.change >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                }`}>
                  {holding.change >= 0 ? '+' : ''}{holding.change}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Export Related Data */}
        <div className="bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <Download className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h3 className="font-semibold text-slate-900 dark:text-white">Export Data</h3>
          </div>
          <div className="space-y-3">
            <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-slate-900 dark:text-white">Market Data Export</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Download complete market analysis data</p>
                </div>
                <button className="px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white text-xs font-medium rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors">
                  CSV
                </button>
              </div>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-slate-900 dark:text-white">Portfolio Report</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Export your portfolio holdings and P&L</p>
                </div>
                <button className="px-4 py-2 bg-green-600 dark:bg-green-500 text-white text-xs font-medium rounded-lg hover:bg-green-700 dark:hover:bg-green-600 transition-colors">
                  Excel
                </button>
              </div>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-slate-900 dark:text-white">Holdings Analysis</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Promoter & institutional holding data</p>
                </div>
                <button className="px-4 py-2 bg-purple-600 dark:bg-purple-500 text-white text-xs font-medium rounded-lg hover:bg-purple-700 dark:hover:bg-purple-600 transition-colors">
                  PDF
                </button>
              </div>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-slate-900 dark:text-white">Order Book History</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Complete order execution history</p>
                </div>
                <button className="px-4 py-2 bg-orange-600 dark:bg-orange-500 text-white text-xs font-medium rounded-lg hover:bg-orange-700 dark:hover:bg-orange-600 transition-colors">
                  JSON
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {isChartModalOpen && selectedSymbol && (
        <CandlestickChartModal
          isOpen={isChartModalOpen}
          symbol={selectedSymbol.symbol}
          name={selectedSymbol.name}
          onClose={() => setIsChartModalOpen(false)}
        />
      )}
      {isBrokerageModalOpen && (
        <BrokerageConnectionModal
          isOpen={isBrokerageModalOpen}
          onClose={() => setIsBrokerageModalOpen(false)}
        />
      )}
    </ScrollArea>
  );
}