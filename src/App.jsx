import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { SmartFitProvider } from './context/SmartFitContext';
import Home from './pages/Home';
import Nutrition from './pages/Nutrition';
import Profile from './pages/Profile';
import Progress from './pages/Progress';
import Workouts from './pages/Workouts';

export default function App() {
  return (
    <SmartFitProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/workouts" element={<Workouts />} />
            <Route path="/nutrition" element={<Nutrition />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </SmartFitProvider>
  );
}
