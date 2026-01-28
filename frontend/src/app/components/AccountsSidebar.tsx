import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Wallet, Plus, CheckCircle2, AlertCircle, TrendingUp, DollarSign, ExternalLink } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { BrokerageConnectionModal } from './BrokerageConnectionModal';
import { apiGet } from '../api/client';

interface AccountsSidebarProps {
  isDarkMode?: boolean;
}

interface ConnectedAccount {
  id: string;
  name: string;
  logo: string;
  balance: number;
  dayChange: number;
  dayChangePercent: number;
  status: 'active' | 'syncing' | 'error';
  lastSync: string;
}

export function AccountsSidebar({ isDarkMode }: AccountsSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isBrokerageModalOpen, setIsBrokerageModalOpen] = useState(false);
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);

  useEffect(() => {
    let isMounted = true;
    apiGet<ConnectedAccount[]>('/api/accounts')
      .then((data) => {
        if (isMounted) {
          setConnectedAccounts(data);
        }
      })
      .catch((error) => {
        console.error('Failed to load accounts', error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const totalBalance = connectedAccounts.reduce((sum, account) => sum + account.balance, 0);
  const totalDayChange = connectedAccounts.reduce((sum, account) => sum + account.dayChange, 0);
  const totalDayChangePercent = (totalDayChange / (totalBalance - totalDayChange)) * 100;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle2 className="h-3.5 w-3.5 text-green-500 dark:text-green-400" />;
      case 'syncing':
        return <div className="h-3.5 w-3.5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />;
      case 'error':
        return <AlertCircle className="h-3.5 w-3.5 text-red-500 dark:text-red-400" />;
      default:
        return null;
    }
  };

  return (
    <>
      <aside
        className={`border-l bg-white dark:bg-slate-800 dark:border-slate-700 flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-16' : 'w-80'
        }`}
      >
        {/* Collapsed View */}
        {isCollapsed ? (
          <div className="flex flex-col items-center h-full py-4">
            {/* Expand Button */}
            <button
              onClick={() => setIsCollapsed(false)}
              className="p-3 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors group"
              title="Expand accounts"
            >
              <ChevronLeft className="h-5 w-5 text-slate-600 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
            </button>

            {/* Vertical Text */}
            <div className="flex-1 flex items-center justify-center">
              <div
                className="text-xs font-semibold text-slate-600 dark:text-slate-400 tracking-wider"
                style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
              >
                ACCOUNTS
              </div>
            </div>

            {/* Wallet Icon at bottom */}
            <div className="mt-auto">
              <Wallet className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        ) : (
          <>
            {/* Expanded View */}
            <div className="p-4 border-b dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <h2 className="font-semibold text-slate-900 dark:text-white">Accounts</h2>
              </div>
              <button
                onClick={() => setIsCollapsed(true)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md transition-colors group"
                title="Collapse accounts"
              >
                <ChevronRight className="h-4 w-4 text-slate-600 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
              </button>
            </div>

            {/* Total Portfolio Summary */}
            <div className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-900/50 dark:to-slate-800/50 border-b dark:border-slate-700">
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Total Portfolio Value</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {formatCurrency(totalBalance)}
                </p>
                <div className="flex items-center gap-2">
                  <div className={`flex items-center gap-1 text-sm font-semibold ${
                    totalDayChange >= 0 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    {totalDayChange >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingUp className="h-4 w-4 rotate-180" />}
                    {formatCurrency(Math.abs(totalDayChange))}
                  </div>
                  <span className={`text-sm font-semibold ${
                    totalDayChange >= 0 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    ({totalDayChange >= 0 ? '+' : ''}{totalDayChangePercent.toFixed(2)}%)
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Today's change</p>
              </div>
            </div>

            {/* Connected Accounts List */}
            <ScrollArea className="flex-1">
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                    Connected ({connectedAccounts.length})
                  </h3>
                  <button
                    onClick={() => setIsBrokerageModalOpen(true)}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium flex items-center gap-1"
                  >
                    <Plus className="h-3 w-3" />
                    Add
                  </button>
                </div>

                {connectedAccounts.length === 0 ? (
                  <div className="py-8 text-center">
                    <Wallet className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                      No accounts connected
                    </p>
                    <button
                      onClick={() => setIsBrokerageModalOpen(true)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 mx-auto"
                    >
                      <Plus className="h-4 w-4" />
                      Connect Account
                    </button>
                  </div>
                ) : (
                  connectedAccounts.map((account) => (
                    <div
                      key={account.id}
                      className="p-3 bg-white dark:bg-slate-900/50 border dark:border-slate-700 rounded-lg hover:shadow-md transition-all cursor-pointer group"
                    >
                      {/* Account Header */}
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center text-lg border dark:border-slate-700">
                            {account.logo}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-1.5">
                              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                {account.name}
                              </p>
                              {getStatusIcon(account.status)}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {account.lastSync}
                            </p>
                          </div>
                        </div>
                        <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
                          <ExternalLink className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                        </button>
                      </div>

                      {/* Account Balance */}
                      <div className="space-y-1">
                        <div className="flex items-baseline justify-between">
                          <span className="text-xs text-slate-500 dark:text-slate-400">Balance</span>
                          <span className="text-base font-bold text-slate-900 dark:text-white">
                            {formatCurrency(account.balance)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500 dark:text-slate-400">Today</span>
                          <div className="flex items-center gap-1">
                            <span className={`text-xs font-semibold ${
                              account.dayChange >= 0 
                                ? 'text-green-600 dark:text-green-400' 
                                : 'text-red-600 dark:text-red-400'
                            }`}>
                              {account.dayChange >= 0 ? '+' : ''}{formatCurrency(account.dayChange)}
                            </span>
                            <span className={`text-xs font-medium ${
                              account.dayChange >= 0 
                                ? 'text-green-600 dark:text-green-400' 
                                : 'text-red-600 dark:text-red-400'
                            }`}>
                              ({account.dayChange >= 0 ? '+' : ''}{account.dayChangePercent.toFixed(2)}%)
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>

            {/* Footer - Quick Actions */}
            <div className="p-4 border-t dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
              <button
                onClick={() => setIsBrokerageModalOpen(true)}
                className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <Plus className="h-4 w-4" />
                Connect New Account
              </button>
            </div>
          </>
        )}
      </aside>

      {/* Brokerage Connection Modal */}
      {isBrokerageModalOpen && (
        <BrokerageConnectionModal
          isOpen={isBrokerageModalOpen}
          onClose={() => setIsBrokerageModalOpen(false)}
        />
      )}
    </>
  );
}
