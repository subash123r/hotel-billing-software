import { useState } from 'react';
import { AppProvider } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Billing from './components/Billing';
import MenuManagement from './components/MenuManagement';
import BillHistory from './components/BillHistory';

const TITLES = {
  dashboard: 'Dashboard',
  billing: 'New Bill',
  menu: 'Menu Items',
  history: 'Bill History',
};

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const go = (id) => {
    setPage(id);
    setSidebarOpen(false);
  };

  return (
    <AppProvider>
      <div className="flex min-h-screen">
        <Sidebar page={page} onNavigate={go} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Navbar title={TITLES[page]} onMenuClick={() => setSidebarOpen(true)} />
          <main className="flex-1 p-4 sm:p-6">
            <div className="mx-auto max-w-7xl">
              {page === 'dashboard' && <Dashboard onNavigate={go} />}
              {page === 'billing' && <Billing onNavigate={go} />}
              {page === 'menu' && <MenuManagement />}
              {page === 'history' && <BillHistory />}
            </div>
          </main>
        </div>
      </div>
    </AppProvider>
  );
}
