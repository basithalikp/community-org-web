import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ErrorScreen, LoadingScreen } from './components/StatusScreen';
import { SiteDataProvider, useSiteData } from './context/SiteDataContext';
import { AboutPage } from './pages/AboutPage';
import { EventsPage } from './pages/EventsPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { TeamPage } from './pages/TeamPage';

function AppRoutes() {
  const { data, loading, error, retry } = useSiteData();

  if (loading && !data) {
    return <LoadingScreen />;
  }

  if (error || !data) {
    return (
      <ErrorScreen
        message={error || 'Unable to load site configuration.'}
        onRetry={retry}
      />
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteDataProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </SiteDataProvider>
    </MotionConfig>
  );
}
