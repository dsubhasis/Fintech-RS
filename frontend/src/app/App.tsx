import { useState, useMemo, useEffect } from 'react';
import { Header } from './components/Header';
import { FilterSidebar } from './components/FilterSidebar';
import { AccountsSidebar } from './components/AccountsSidebar';
import { AnalysisTab } from './components/AnalysisTab';
import { WatchlistTab } from './components/WatchlistTab';
import { PortfolioTab } from './components/PortfolioTab';
import { AlertsTab } from './components/AlertsTab';
import { AIChat } from './components/AIChat';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './components/ui/tabs';
import type { StockFilters } from './components/FilterSidebar';
import type { Stock } from './components/StockTable';
import { apiGet } from './api/client';

export default function App() {
  const [activeTab, setActiveTab] = useState('watchlist');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [allStocks, setAllStocks] = useState<Stock[]>([]);
  const [stocksError, setStocksError] = useState<string | null>(null);
  const [filters, setFilters] = useState<StockFilters>({
    priceOperator: '>',
    priceValue: '',
    priceMin: '',
    priceMax: '',
    marketCapOperator: '>',
    marketCapValue: '',
    marketCapMin: '',
    marketCapMax: '',
    volumeRuleEnabled: false,
  });

  useEffect(() => {
    let isMounted = true;
    apiGet<Stock[]>('/api/stocks')
      .then((data) => {
        if (isMounted) {
          setAllStocks(data);
          setStocksError(null);
        }
      })
      .catch((error) => {
        if (isMounted) {
          setStocksError(error instanceof Error ? error.message : 'Failed to load stocks');
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredStocks = useMemo(() => {
    return allStocks.filter((stock) => {
      // Price filter
      if (filters.priceValue) {
        const value = parseFloat(filters.priceValue);
        if (!isNaN(value)) {
          switch (filters.priceOperator) {
            case '>':
              if (stock.price <= value) return false;
              break;
            case '<':
              if (stock.price >= value) return false;
              break;
            case '=':
              if (Math.abs(stock.price - value) > 0.01) return false;
              break;
          }
        }
      }

      if (filters.priceOperator === 'RANGE') {
        const min = parseFloat(filters.priceMin);
        const max = parseFloat(filters.priceMax);
        if (!isNaN(min) && stock.price < min) return false;
        if (!isNaN(max) && stock.price > max) return false;
      }

      // Market Cap filter (in billions)
      if (filters.marketCapValue) {
        const value = parseFloat(filters.marketCapValue) * 1e9;
        if (!isNaN(value)) {
          switch (filters.marketCapOperator) {
            case '>':
              if (stock.marketCap <= value) return false;
              break;
            case '<':
              if (stock.marketCap >= value) return false;
              break;
            case '=':
              if (Math.abs(stock.marketCap - value) > 1e8) return false;
              break;
          }
        }
      }

      if (filters.marketCapOperator === 'RANGE') {
        const min = parseFloat(filters.marketCapMin) * 1e9;
        const max = parseFloat(filters.marketCapMax) * 1e9;
        if (!isNaN(min) && stock.marketCap < min) return false;
        if (!isNaN(max) && stock.marketCap > max) return false;
      }

      // Volume rule filter
      if (filters.volumeRuleEnabled) {
        if (stock.avgVolume20d <= stock.avgVolume3d) return false;
      }

      return true;
    });
  }, [allStocks, filters]);

  return (
    <div className={`h-screen flex flex-col ${isDarkMode ? 'dark bg-slate-900' : 'bg-slate-50'}`}>
      <Header isDarkMode={isDarkMode} onToggleDarkMode={() => setIsDarkMode(!isDarkMode)} />
      <div className="flex-1 flex overflow-hidden">
        <FilterSidebar onFiltersChange={setFilters} isDarkMode={isDarkMode} />
        <main className="flex-1 p-6 overflow-hidden">
          <div className="h-full flex flex-col gap-4">
            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <div className="flex items-center justify-between">
                <TabsList>
                  <TabsTrigger value="watchlist">Watchlist</TabsTrigger>
                  <TabsTrigger value="analysis">Analysis</TabsTrigger>
                  <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
                  <TabsTrigger value="alerts">Alerts</TabsTrigger>
                </TabsList>
              </div>

              {/* Watchlist Tab */}
              <TabsContent value="watchlist" className="flex-1 flex flex-col mt-4">
                {stocksError ? (
                  <div className="flex-1 flex items-center justify-center text-sm text-red-500">
                    {stocksError}
                  </div>
                ) : (
                  <WatchlistTab stocks={filteredStocks} />
                )}
              </TabsContent>

              {/* Analysis Tab */}
              <TabsContent value="analysis" className="flex-1 flex flex-col gap-4 mt-4">
                <AnalysisTab />
              </TabsContent>

              {/* Portfolio Tab */}
              <TabsContent value="portfolio" className="flex-1 flex flex-col mt-4">
                <PortfolioTab />
              </TabsContent>

              {/* Alerts Tab */}
              <TabsContent value="alerts" className="flex-1 flex flex-col mt-4">
                <AlertsTab />
              </TabsContent>
            </Tabs>
          </div>
        </main>
        <AccountsSidebar isDarkMode={isDarkMode} />
      </div>
      
      {/* AI Chat Widget */}
      <AIChat />
    </div>
  );
}