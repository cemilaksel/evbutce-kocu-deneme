import React, { useState } from 'react';
import { A3View } from './features/a3/A3View';
import { AssistantView } from './features/assistant/AssistantView';
import { BudgetView } from './features/budget/BudgetView';
import { DashboardView } from './features/dashboard/DashboardView';
import { SettingsView } from './features/settings/SettingsView';
import { TransactionsView } from './features/transactions/TransactionsView';
import { t } from './i18n/t';
import { AppTab, BottomNav } from './shared/ui/BottomNav';
import { Drawer } from './shared/ui/Drawer';
import { MobileFabs } from './shared/ui/MobileFabs';
import { QuickAddModal } from './shared/ui/QuickAddModal';
import { Sheet } from './shared/ui/Sheet';
import { TabBar } from './shared/ui/TabBar';
import { Toast } from './shared/ui/Toast';
import { TopBar } from './shared/ui/TopBar';
import { BudgetProvider, useBudget } from './state/BudgetProvider';

const AppShell: React.FC = () => {
  const { data, selectedMonth, isSeedMode, toast, setSelectedMonth, clearToast } = useBudget();
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [tabletCoachOpen, setTabletCoachOpen] = useState(false);
  const [mobileCoachOpen, setMobileCoachOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        householdName={data.household.name}
        selectedMonth={selectedMonth}
        isSeedMode={isSeedMode}
        onChangeMonth={setSelectedMonth}
        onOpenTabletCoach={() => setTabletCoachOpen(true)}
      />
      <div className="flex-1 flex min-w-0">
        <aside className="hidden lg:block w-[360px] shrink-0 sticky top-16 h-[calc(100vh-4rem)] border-r border-slate-200 bg-white no-print">
          <AssistantView />
        </aside>
        <main className="flex-1 min-w-0 max-w-5xl mx-auto w-full px-4 sm:px-6 py-5 pb-32 md:pb-10">
          <TabBar activeTab={activeTab} onSelect={setActiveTab} onOpenQuickAdd={() => setQuickAddOpen(true)} />
          {activeTab === 'dashboard' && (
            <DashboardView onOpenQuickAdd={() => setQuickAddOpen(true)} onGoToSettings={() => setActiveTab('settings')} />
          )}
          {activeTab === 'transactions' && <TransactionsView />}
          {activeTab === 'budget' && <BudgetView />}
          {activeTab === 'a3' && <A3View />}
          {activeTab === 'settings' && <SettingsView />}
        </main>
      </div>

      <Drawer open={tabletCoachOpen} title={t('assistant.title')} onClose={() => setTabletCoachOpen(false)}>
        <AssistantView />
      </Drawer>
      <Sheet open={mobileCoachOpen} title={t('assistant.title')} onClose={() => setMobileCoachOpen(false)}>
        <AssistantView />
      </Sheet>
      <MobileFabs onOpenAssistant={() => setMobileCoachOpen(true)} onOpenQuickAdd={() => setQuickAddOpen(true)} />
      <BottomNav activeTab={activeTab} onSelect={setActiveTab} />
      <QuickAddModal open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
      <Toast toast={toast} onDismiss={clearToast} />
    </div>
  );
};

export default function App() {
  return (
    <BudgetProvider>
      <AppShell />
    </BudgetProvider>
  );
}
