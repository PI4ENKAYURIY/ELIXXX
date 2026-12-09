import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import BoardPage from './pages/BoardPage';
import DashboardPage from './pages/DashboardPage';
import DataPage from './pages/DataPage';
import LineupsPage from './pages/LineupsPage';
import RosterPage from './pages/RosterPage';
import TacticDetailPage from './pages/TacticDetailPage';
import TacticsPage from './pages/TacticsPage';
import TrainingPage from './pages/TrainingPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="board" element={<BoardPage />} />
        <Route path="board/:id" element={<BoardPage />} />
        <Route path="tactics" element={<TacticsPage />} />
        <Route path="tactics/:id" element={<TacticDetailPage />} />
        <Route path="lineups" element={<LineupsPage />} />
        <Route path="training" element={<TrainingPage />} />
        <Route path="roster" element={<RosterPage />} />
        <Route path="data" element={<DataPage />} />
        <Route path="*" element={<div className="p-10 text-zinc-500">Сторінку не знайдено</div>} />
      </Route>
    </Routes>
  );
}
