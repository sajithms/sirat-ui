import { useEffect, useMemo } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { createTheme } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import rtlPlugin from 'stylis-plugin-rtl';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import { prefixer } from 'stylis';
import { store, persistor } from '@/app/store';
import { useAppSelector } from '@/app/hooks';
import { theme, rtlTheme } from '@/app/theme';
import '@/app/i18n';

// Pages
import LoginPage from '@/features/auth/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import CasesListPage from '@/features/cases/CasesListPage';
import CaseSubmitPage from '@/features/cases/CaseSubmitPage';
import CaseReviewPage from '@/features/cases/CaseReviewPage';
import RulesListPage from '@/features/rules/RulesListPage';
import ScoringPage from '@/features/scoring/ScoringPage';
import BTINSearchPage from '@/features/btin/BTINSearchPage';
import AnalyticsPage from '@/features/analytics/AnalyticsPage';
import BanksListPage from '@/features/banks/BanksListPage';
import AuditLogsPage from '@/features/audit/AuditLogsPage';
import MasterDataPage from '@/features/masters/MasterDataPage';

import ProtectedRoute from '@/features/auth/ProtectedRoute';
import AppLayout from '@/common/components/AppLayout';

const queryClient = new QueryClient();

const cacheRtl = createCache({
  key: 'muirtl',
  stylisPlugins: [prefixer, rtlPlugin],
});

const cacheLtr = createCache({
  key: 'muiltr',
});

function AppContent() {
  const language = useAppSelector((state) => state.ui.language);
  const isRtl = language === 'ar';

  const currentTheme = useMemo(() => {
    return isRtl ? rtlTheme : theme;
  }, [isRtl]);

  useEffect(() => {
    document.dir = isRtl ? 'rtl' : 'ltr';
  }, [isRtl]);

  return (
    <CacheProvider value={isRtl ? cacheRtl : cacheLtr}>
      <ThemeProvider theme={currentTheme}>
        <CssBaseline />
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              
              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/banks" element={<BanksListPage />} />
                  <Route path="/cases" element={<CasesListPage />} />
                  <Route path="/cases/submit" element={<CaseSubmitPage />} />
                  <Route path="/cases/review" element={<CaseReviewPage />} />
                  <Route path="/rules" element={<RulesListPage />} />
                  <Route path="/scoring" element={<ScoringPage />} />
                  <Route path="/btin" element={<BTINSearchPage />} />
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/audit" element={<AuditLogsPage />} />
                  <Route path="/masters" element={<MasterDataPage />} />
                </Route>
              </Route>
              
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </QueryClientProvider>
      </ThemeProvider>
    </CacheProvider>
  );
}

const App = () => {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AppContent />
      </PersistGate>
    </Provider>
  );
};

export default App;
