import { useEffect, useMemo, useState } from 'react';
import {
  INITIAL_MEALS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROFILE,
  INITIAL_WEIGHT_HISTORY,
  INITIAL_WORKOUTS,
} from '../data/mockData';
import { SmartFitContext } from './useSmartFit';

const STORAGE_KEY = 'smartfit_app_state_v1';

const getDefaultState = () => ({
  theme: 'dark',
  profile: INITIAL_PROFILE,
  workouts: INITIAL_WORKOUTS,
  meals: INITIAL_MEALS,
  waterMl: 1750,
  extraBurnedCalories: 0,
  extraWorkoutMinutes: 0,
  weightHistory: INITIAL_WEIGHT_HISTORY,
  notifications: INITIAL_NOTIFICATIONS,
  streakDays: 7,
});

function getTelegramUserName() {
  try {
    const user = window.Telegram?.WebApp?.initDataUnsafe?.user;
    if (!user) return null;
    const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
    return fullName || user.username || null;
  } catch {
    return null;
  }
}

function loadStoredState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const defaults = getDefaultState();
      const tgName = getTelegramUserName();
      return tgName
        ? { ...defaults, profile: { ...defaults.profile, name: tgName } }
        : defaults;
    }
    const parsed = JSON.parse(raw);
    const defaults = getDefaultState();
    return {
      ...defaults,
      ...parsed,
      profile: {
        ...defaults.profile,
        ...(parsed.profile || {}),
        notifications: {
          ...defaults.profile.notifications,
          ...(parsed.profile?.notifications || {}),
        },
      },
    };
  } catch {
    return getDefaultState();
  }
}

export function SmartFitProvider({ children }) {
  const [state, setState] = useState(loadStoredState);
  const [toast, setToast] = useState(null);
  const [globalSearch, setGlobalSearch] = useState('');

  // Persistent timer state across pages
  const [timer, setTimer] = useState({
    label: 'HIIT Interval',
    totalSeconds: 15 * 60,
    secondsLeft: 15 * 60,
    isRunning: false,
    completedSessions: 0,
  });

  // Persist main state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Apply theme attribute to document root and sync Telegram Mini App chrome
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    try {
      const tg = window.Telegram?.WebApp;
      if (tg) {
        const bg = state.theme === 'dark' ? '#101713' : '#f3f6f4';
        tg.setHeaderColor?.(bg);
        tg.setBackgroundColor?.(bg);
      }
    } catch {
      // Ignore on unsupported Telegram client versions
    }
  }, [state.theme]);

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  };

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  // Timer tick effect
  useEffect(() => {
    if (!timer.isRunning) return undefined;
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (!prev.isRunning) return prev;
        if (prev.secondsLeft <= 1) {
          const mins = Math.max(1, Math.round(prev.totalSeconds / 60));
          const kcal = Math.round(mins * 9.5);
          setState((s) => ({
            ...s,
            extraBurnedCalories: s.extraBurnedCalories + kcal,
            extraWorkoutMinutes: s.extraWorkoutMinutes + mins,
          }));
          showToast(`Taymer yakunlandi! +${mins} daq va +${kcal} kkal qo'shildi.`);
          return {
            ...prev,
            secondsLeft: 0,
            isRunning: false,
            completedSessions: prev.completedSessions + 1,
          };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timer.isRunning]);

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  // Water actions
  const addWater = (amountMl) => {
    setState((prev) => {
      const next = Math.max(0, Math.min(6000, prev.waterMl + amountMl));
      return { ...prev, waterMl: next };
    });
    if (amountMl > 0) {
      showToast(`+${amountMl} ml suv qo'shildi`);
    }
  };

  const resetWater = () => {
    setState((prev) => ({ ...prev, waterMl: 0 }));
    showToast("Suv hisoblagichi nollandi", 'info');
  };

  // Workout actions
  const toggleWorkoutComplete = (workoutId) => {
    let message = '';
    setState((prev) => {
      const updated = prev.workouts.map((w) => {
        if (w.id !== workoutId) return w;
        const nextCompleted = !w.completed;
        message = nextCompleted
          ? `"${w.title}" bajarildi deb belgilandi (+${w.calories} kkal)`
          : `"${w.title}" bajarilmagan holatga qaytarildi`;
        return { ...w, completed: nextCompleted, inTodayPlan: true };
      });
      return { ...prev, workouts: updated };
    });
    if (message) showToast(message);
  };

  const toggleWorkoutInPlan = (workoutId) => {
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.map((w) =>
        w.id === workoutId ? { ...w, inTodayPlan: !w.inTodayPlan } : w
      ),
    }));
    showToast('Bugungi reja yangilandi');
  };

  const addWorkout = (workoutData) => {
    const newWorkout = {
      id: `w-${Date.now()}`,
      title: workoutData.title.trim(),
      category: workoutData.category,
      duration: Number(workoutData.duration) || 20,
      calories: Number(workoutData.calories) || 180,
      difficulty: workoutData.difficulty || "O'rta",
      muscles: workoutData.muscles?.trim() || 'Butun tana',
      sets: workoutData.sets?.trim() || '3 set × 12 takror',
      description:
        workoutData.description?.trim() ||
        "Foydalanuvchi tomonidan qo'shilgan shaxsiy mashg'ulot dasturi.",
      completed: false,
      inTodayPlan: true,
      isCustom: true,
    };
    setState((prev) => ({
      ...prev,
      workouts: [newWorkout, ...prev.workouts],
    }));
    showToast(`"${newWorkout.title}" mashqi qo'shildi`);
    return newWorkout;
  };

  const deleteWorkout = (workoutId) => {
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((w) => w.id !== workoutId),
    }));
    showToast("Mashq o'chirildi", 'info');
  };

  // Timer controls
  const startTimerWithPreset = (minutes, label = "Mashg'ulot taymeri", autoStart = true) => {
    const secs = Math.max(60, Math.round(minutes * 60));
    setTimer((prev) => ({
      ...prev,
      label,
      totalSeconds: secs,
      secondsLeft: secs,
      isRunning: autoStart,
    }));
    showToast(`Taymer sozlandi: ${label} (${minutes} daqiqa)`);
  };

  const toggleTimerRunning = () => {
    setTimer((prev) => {
      if (prev.secondsLeft === 0) {
        return { ...prev, secondsLeft: prev.totalSeconds, isRunning: true };
      }
      return { ...prev, isRunning: !prev.isRunning };
    });
  };

  const resetTimer = () => {
    setTimer((prev) => ({
      ...prev,
      secondsLeft: prev.totalSeconds,
      isRunning: false,
    }));
  };

  const adjustTimerSeconds = (deltaSeconds) => {
    setTimer((prev) => {
      const nextLeft = Math.max(30, prev.secondsLeft + deltaSeconds);
      const nextTotal = Math.max(nextLeft, prev.totalSeconds);
      return {
        ...prev,
        secondsLeft: nextLeft,
        totalSeconds: nextTotal,
      };
    });
  };

  const logTimerSessionNow = () => {
    const elapsedSeconds = Math.max(60, timer.totalSeconds - timer.secondsLeft);
    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    const kcal = Math.round(mins * 9);
    setState((prev) => ({
      ...prev,
      extraBurnedCalories: prev.extraBurnedCalories + kcal,
      extraWorkoutMinutes: prev.extraWorkoutMinutes + mins,
    }));
    setTimer((prev) => ({
      ...prev,
      isRunning: false,
      secondsLeft: prev.totalSeconds,
      completedSessions: prev.completedSessions + 1,
    }));
    showToast(`Sessiya saqlandi: +${mins} daq, +${kcal} kkal`);
  };

  // Meal actions
  const addMeal = (mealData) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const newMeal = {
      id: `m-${Date.now()}`,
      name: mealData.name.trim(),
      category: mealData.category || 'Tushlik',
      calories: Number(mealData.calories) || 0,
      protein: Number(mealData.protein) || 0,
      carbs: Number(mealData.carbs) || 0,
      fat: Number(mealData.fat) || 0,
      time: mealData.time || timeStr,
    };
    setState((prev) => ({
      ...prev,
      meals: [newMeal, ...prev.meals],
    }));
    showToast(`"${newMeal.name}" qo'shildi (+${newMeal.calories} kkal)`);
  };

  const deleteMeal = (mealId) => {
    setState((prev) => ({
      ...prev,
      meals: prev.meals.filter((m) => m.id !== mealId),
    }));
    showToast("Ovqat yozuvi o'chirildi", 'info');
  };

  const clearMeals = () => {
    setState((prev) => ({ ...prev, meals: [] }));
    showToast("Bugungi ovqatlar ro'yxati tozalandi", 'info');
  };

  // Profile & Weight actions
  const updateProfile = (patch) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
        notifications: {
          ...prev.profile.notifications,
          ...(patch.notifications || {}),
        },
      },
    }));
    showToast('Profil va maqsadlar saqlandi');
  };

  const logWeight = (weightKg) => {
    const num = Number(weightKg);
    if (!num || num < 30 || num > 250) return;
    const today = new Date();
    const months = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
    const label = `${String(today.getDate()).padStart(2, '0')} ${months[today.getMonth()]}`;

    setState((prev) => {
      const existingIdx = prev.weightHistory.findIndex((item) => item.label === label);
      let nextHistory;
      if (existingIdx >= 0) {
        nextHistory = prev.weightHistory.map((item, idx) =>
          idx === existingIdx ? { ...item, weight: num } : item
        );
      } else {
        nextHistory = [...prev.weightHistory.slice(-9), { label, weight: num }];
      }
      return {
        ...prev,
        profile: { ...prev.profile, weightKg: num },
        weightHistory: nextHistory,
      };
    });
    showToast(`Bugungi vazn (${num} kg) saqlandi`);
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const resetAllDemoData = () => {
    const fresh = getDefaultState();
    setState(fresh);
    setTimer({
      label: 'HIIT Interval',
      totalSeconds: 15 * 60,
      secondsLeft: 15 * 60,
      isRunning: false,
      completedSessions: 0,
    });
    showToast('Barcha demo ma’lumotlar tiklandi', 'info');
  };

  // Derived daily statistics
  const stats = useMemo(() => {
    const completedWorkouts = state.workouts.filter((w) => w.completed);
    const todayPlanWorkouts = state.workouts.filter((w) => w.inTodayPlan);
    const burnedFromWorkouts = completedWorkouts.reduce((sum, w) => sum + w.calories, 0);
    const minutesFromWorkouts = completedWorkouts.reduce((sum, w) => sum + w.duration, 0);

    const totalBurnedCalories = burnedFromWorkouts + state.extraBurnedCalories;
    const totalWorkoutMinutes = minutesFromWorkouts + state.extraWorkoutMinutes;

    const totalIntakeCalories = state.meals.reduce((sum, m) => sum + m.calories, 0);
    const totalProtein = state.meals.reduce((sum, m) => sum + m.protein, 0);
    const totalCarbs = state.meals.reduce((sum, m) => sum + m.carbs, 0);
    const totalFat = state.meals.reduce((sum, m) => sum + m.fat, 0);

    const waterPercent = Math.min(
      100,
      Math.round((state.waterMl / Math.max(1, state.profile.dailyWaterGoalMl)) * 100)
    );
    const burnPercent = Math.min(
      100,
      Math.round((totalBurnedCalories / Math.max(1, state.profile.dailyBurnGoal)) * 100)
    );
    const caloriePercent = Math.min(
      100,
      Math.round((totalIntakeCalories / Math.max(1, state.profile.dailyCalorieGoal)) * 100)
    );

    const unreadNotifications = state.notifications.filter((n) => !n.read).length;

    return {
      completedWorkoutsCount: completedWorkouts.length,
      totalWorkoutsCount: state.workouts.length,
      todayPlanWorkouts,
      totalBurnedCalories,
      totalWorkoutMinutes,
      totalIntakeCalories,
      totalProtein,
      totalCarbs,
      totalFat,
      waterPercent,
      burnPercent,
      caloriePercent,
      unreadNotifications,
    };
  }, [state]);

  const value = {
    state,
    stats,
    timer,
    toast,
    globalSearch,
    setGlobalSearch,
    showToast,
    toggleTheme,
    addWater,
    resetWater,
    toggleWorkoutComplete,
    toggleWorkoutInPlan,
    addWorkout,
    deleteWorkout,
    startTimerWithPreset,
    toggleTimerRunning,
    resetTimer,
    adjustTimerSeconds,
    logTimerSessionNow,
    addMeal,
    deleteMeal,
    clearMeals,
    updateProfile,
    logWeight,
    markAllNotificationsRead,
    resetAllDemoData,
  };

  return <SmartFitContext.Provider value={value}>{children}</SmartFitContext.Provider>;
}
