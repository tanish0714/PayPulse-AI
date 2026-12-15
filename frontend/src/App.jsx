import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import CheckoutSimulatorModal from './components/CheckoutSimulatorModal';
import OverviewView from './views/OverviewView';
import LedgerView from './views/LedgerView';
import WebhookChaosView from './views/WebhookChaosView';
import ReconciliationDisputeView from './views/ReconciliationDisputeView';
import {
  fetchDashboardMetrics,
  fetchOrders,
  fetchPayments,
  fetchLedger,
  fetchWebhooks
} from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [lastUpdated, setLastUpdated] = useState(null);

  const [metrics, setMetrics] = useState(null);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [ledgerData, setLedgerData] = useState({ entries: [], summary: {} });
  const [webhookData, setWebhookData] = useState({ events: [], metrics: {} });
  const [preselectedOrderForDispute, setPreselectedOrderForDispute] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const loadAllData = async () => {
    setIsRefreshing(true);
    try {
      const [m, o, p, l, w] = await Promise.all([
        fetchDashboardMetrics().catch(() => null),
        fetchOrders().catch(() => ({ orders: [] })),
        fetchPayments().catch(() => ({ payments: [] })),
        fetchLedger().catch(() => ({ entries: [], summary: {} })),
        fetchWebhooks().catch(() => ({ events: [], metrics: {} }))
      ]);

      if (m) setMetrics(m);
      if (o?.orders) setOrders(o.orders);
      if (p?.payments) setPayments(p.payments);
      if (l) setLedgerData(l);
      if (w) setWebhookData(w);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch (err) {
      console.error('Failed to load initial data:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadAllData();
    const interval = setInterval(loadAllData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectOrderForDispute = (order) => {
    setPreselectedOrderForDispute(order);
    setActiveTab('ai');
  };

  return (
    <div className="min-h-screen bg-architectural text-[var(--text-primary)] flex">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        chaosActive={metrics?.chaos?.enabled}
        isBalanced={metrics?.ledger?.isBalanced ?? true}
        dlqCount={metrics?.queue?.dlqCount || metrics?.webhooks?.dlq || 0}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeTab={activeTab}
          onOpenSimulator={() => setIsSimulatorOpen(true)}
          onRefresh={loadAllData}
          onToggleMobileNav={() => setIsSidebarOpen(true)}
          isRefreshing={isRefreshing}
          isBalanced={metrics?.ledger?.isBalanced ?? true}
          chaosActive={metrics?.chaos?.enabled}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          lastUpdated={lastUpdated}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeTab === 'overview' && (
                <OverviewView
                  metrics={metrics}
                  orders={orders}
                  payments={payments}
                  onOpenSimulator={() => setIsSimulatorOpen(true)}
                  onSelectOrderForDispute={handleSelectOrderForDispute}
                />
              )}

              {activeTab === 'ledger' && <LedgerView ledgerData={ledgerData} />}

              {activeTab === 'webhooks' && (
                <WebhookChaosView
                  webhookData={webhookData}
                  chaosStatus={metrics?.chaos}
                  onRefresh={loadAllData}
                />
              )}

              {activeTab === 'ai' && (
                <ReconciliationDisputeView
                  orders={orders}
                  preselectedOrder={preselectedOrderForDispute}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <CheckoutSimulatorModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        onSuccess={loadAllData}
      />
    </div>
  );
}
