import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { SmartFitProvider } from './context/SmartFitContext';
import CalorieCalculator from './pages/CalorieCalculator';
import FoodComparison from './pages/FoodComparison';
import FoodDatabase from './pages/FoodDatabase';
import Home from './pages/Home';
import MealPlanner from './pages/MealPlanner';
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
            <Route path="/calorie-calculator" element={<CalorieCalculator />} />
            <Route path="/food-database" element={<FoodDatabase />} />
            <Route path="/food-comparison" element={<FoodComparison />} />
            <Route path="/meal-planner" element={<MealPlanner />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </SmartFitProvider>
  
  );
}
