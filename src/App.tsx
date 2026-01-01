import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { AchievementsPage } from './pages/Achievements';
import { DataPage } from './pages/Data';
import { LogDetailPage } from './pages/LogDetail';
import { LogsPage } from './pages/Logs';
import { ReviewPage } from './pages/Review';
import { SettingsPage } from './pages/Settings';
import { TodayPage } from './pages/Today';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppShell />}>
          <Route index element={<Navigate to="/today" replace />} />
          <Route path="today" element={<TodayPage />} />
          <Route path="logs" element={<LogsPage />} />
          <Route path="logs/:date" element={<LogDetailPage />} />
          <Route path="review" element={<ReviewPage />} />
          <Route path="achievements" element={<AchievementsPage />} />
          <Route path="data" element={<DataPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
