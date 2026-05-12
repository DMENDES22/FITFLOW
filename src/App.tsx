/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Dumbbell, 
  Library, 
  History as HistoryIcon, 
  Plus, 
  Search, 
  Star, 
  ChevronRight, 
  X, 
  Trash2, 
  Play, 
  CheckCircle2,
  Settings2,
  TrendingUp,
  Clock,
  Weight,
  RotateCcw,
  LineChart as LineChartIcon
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

import { 
  MuscleGroup, 
  Exercise, 
  ConfiguredExercise, 
  WorkoutSession, 
  ExerciseSet,
  SetType,
  UserHistory
} from './types';
import { DEFAULT_EXERCISES, MUSCLE_GROUPS } from './constants';

export default function App() {
  // --- Persistent State ---
  const [activeTab, setActiveTab] = useState<'workout' | 'library' | 'history'>('workout');
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('fitflow_favorites');
    return saved ? JSON.parse(saved) : [];
  });
  const [customExercises, setCustomExercises] = useState<Exercise[]>(() => {
    const saved = localStorage.getItem('fitflow_custom');
    return saved ? JSON.parse(saved) : [];
  });
  const [history, setHistory] = useState<UserHistory>(() => {
    const saved = localStorage.getItem('fitflow_history');
    return saved ? JSON.parse(saved) : { workouts: [], exerciseBestWeights: {} };
  });
  const [currentWorkout, setCurrentWorkout] = useState<WorkoutSession | null>(() => {
    const saved = localStorage.getItem('fitflow_current_workout');
    return saved ? JSON.parse(saved) : null;
  });

  // --- UI State ---
  const [showLibraryModal, setShowLibraryModal] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState<Exercise | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'Todos'>('Todos');
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);

  // --- Audio Utility ---
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      console.warn("Audio Context error", e);
    }
  };

  // --- Persistence Effects ---
  useEffect(() => localStorage.setItem('fitflow_favorites', JSON.stringify(favorites)), [favorites]);
  useEffect(() => localStorage.setItem('fitflow_custom', JSON.stringify(customExercises)), [customExercises]);
  useEffect(() => localStorage.setItem('fitflow_history', JSON.stringify(history)), [history]);
  useEffect(() => {
    if (currentWorkout) {
      localStorage.setItem('fitflow_current_workout', JSON.stringify(currentWorkout));
    } else {
      localStorage.removeItem('fitflow_current_workout');
    }
  }, [currentWorkout]);

  // --- derived data ---
  const allExercises = useMemo(() => [ ...DEFAULT_EXERCISES, ...customExercises ], [customExercises]);
  
  const sortedLibrary = useMemo(() => {
    return [...allExercises]
      .filter(ex => {
        const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = muscleFilter === 'Todos' || ex.muscleGroup === muscleFilter;
        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => {
        const aFav = favorites.includes(a.id) ? 1 : 0;
        const bFav = favorites.includes(b.id) ? 1 : 0;
        if (aFav !== bFav) return bFav - aFav;
        
        const aLast = a.lastUsed || 0;
        const bLast = b.lastUsed || 0;
        if (aLast !== bLast) return bLast - aLast;
        
        return a.name.localeCompare(b.name);
      });
  }, [allExercises, favorites, searchQuery, muscleFilter]);

  // --- Actions ---
  const toggleFavorite = (id: string) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };

  const startWorkout = () => {
    setCurrentWorkout({
      id: crypto.randomUUID(),
      name: `Treino ${new Date().toLocaleDateString('pt-BR')}`,
      date: Date.now(),
      exercises: [],
      completed: false
    });
  };

  const addExerciseToWorkout = (exercise: Exercise, sets: ExerciseSet[]) => {
    if (!currentWorkout) return;
    
    const configured: ConfiguredExercise = {
      ...exercise,
      sets,
      lastUsed: Date.now()
    };

    setCurrentWorkout(prev => prev ? ({
      ...prev,
      exercises: [...prev.exercises, configured]
    }) : null);

    // Update last used in library
    if (exercise.isCustom) {
      setCustomExercises(prev => prev.map(ex => ex.id === exercise.id ? { ...ex, lastUsed: Date.now() } : ex));
    }

    setShowConfigModal(null);
    setShowLibraryModal(false);
  };

  const finalizeWorkout = () => {
    if (!currentWorkout || currentWorkout.exercises.length === 0) return;
    
    const completedWorkout = { ...currentWorkout, completed: true };
    const newBestWeights = { ...history.exerciseBestWeights };
    
    completedWorkout.exercises.forEach(ex => {
      const maxWeight = Math.max(...ex.sets.map(s => s.weight));
      if (!newBestWeights[ex.id] || maxWeight > newBestWeights[ex.id]) {
        newBestWeights[ex.id] = maxWeight;
      }
    });

    setHistory(prev => ({
      workouts: [completedWorkout, ...prev.workouts],
      exerciseBestWeights: newBestWeights
    }));
    setCurrentWorkout(null);
  };

  return (
    <div className="h-screen w-full bg-black text-yellow-400 font-sans overflow-hidden flex flex-col">
      {/* Header */}
      <header className="bg-black border-b border-zinc-800 shrink-0 z-20 px-4 py-4">
        <div className="max-w-md mx-auto flex justify-between items-center">
          <h1 className="text-xl font-black tracking-tighter text-yellow-400 flex items-center gap-2 italic uppercase">
            <Dumbbell className="w-6 h-6" /> FitFlow
          </h1>
          {currentWorkout && currentWorkout.exercises.length > 0 && (
            <button 
              onClick={finalizeWorkout}
              className="bg-yellow-400 text-black px-4 py-2 rounded-xl text-sm font-black hover:bg-yellow-300 transition-colors shadow-lg active:scale-95 uppercase italic"
              id="finalize-workout-btn"
            >
              Finalizar
            </button>
          )}
        </div>
      </header>

      {/* Main Content - Scrollable area */}
      <main className="flex-1 scroll-content no-scrollbar overscroll-contain">
        <div className="max-w-md mx-auto px-4 py-6">
          <AnimatePresence mode="wait">
          {activeTab === 'workout' && (
            <motion.div 
              key="workout"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {!currentWorkout ? (
                <div className="bg-zinc-900 rounded-[2.5rem] p-8 border border-zinc-800 text-center space-y-4 shadow-2xl">
                  <div className="bg-yellow-400/10 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto rotate-3">
                    <Play className="w-8 h-8 text-yellow-400 ml-1" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black italic uppercase tracking-tight">Pronto para treinar?</h2>
                    <p className="text-zinc-500 text-sm font-medium">Inicie uma nova sessão agora.</p>
                  </div>
                  <button 
                    onClick={startWorkout}
                    className="w-full bg-yellow-400 text-black py-5 rounded-2xl font-black text-xl hover:bg-yellow-300 transition-all shadow-xl active:scale-95 italic uppercase tracking-tight"
                    id="start-workout-btn"
                  >
                    Começar Treino
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <div>
                      <h2 className="text-2xl font-black text-yellow-400 italic uppercase tracking-tighter">{currentWorkout.name}</h2>
                      <div className="flex items-center gap-2 text-zinc-500 text-sm mt-1">
                        <Clock className="w-4 h-4" /> 
                        {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {currentWorkout.exercises.map((ex, idx) => (
                      <div key={`${ex.id}-${idx}`} className="bg-zinc-900 p-5 rounded-[2rem] border border-zinc-800 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-black text-lg text-white italic uppercase">{ex.name}</h3>
                            <span className="text-[10px] font-black italic uppercase tracking-wider px-2 py-0.5 bg-yellow-400 text-black rounded-md">{ex.muscleGroup}</span>
                          </div>
                          <button 
                            onClick={() => setCurrentWorkout(prev => prev ? ({ ...prev, exercises: prev.exercises.filter((_, i) => i !== idx) }) : null)}
                            className="text-zinc-600 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="space-y-2">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="text-zinc-500 text-left border-b border-zinc-800 italic uppercase font-black">
                                <th className="pb-2">SÉRIE</th>
                                <th className="pb-2">PK/KG</th>
                                <th className="pb-2">REPS</th>
                                <th className="pb-2 text-right">TIPO</th>
                              </tr>
                            </thead>
                            <tbody>
                              {ex.sets.map((set, sIdx) => (
                                <tr key={set.id} className="border-b border-zinc-800/50 last:border-0 font-bold text-white">
                                  <td className="py-3 text-yellow-400">{sIdx + 1}</td>
                                  <td className="py-3">{set.weight}kg</td>
                                  <td className="py-3">{set.reps}</td>
                                  <td className="py-3 text-right">
                                    <span className="px-1.5 py-0.5 bg-zinc-800 text-zinc-400 rounded text-[9px] font-black uppercase italic tracking-wider">{set.type}</span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button 
                    onClick={() => setShowLibraryModal(true)}
                    className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-zinc-800 text-zinc-500 py-5 rounded-2xl font-black hover:border-yellow-400/50 hover:text-yellow-400 transition-all uppercase italic text-sm tracking-widest"
                    id="add-exercise-btn"
                  >
                    <Plus className="w-5 h-5" /> Adicionar Exercício
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'library' && (
            <motion.div 
              key="library"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <h2 className="text-2xl font-black text-yellow-400 italic uppercase tracking-tighter">Biblioteca</h2>
              <LibraryView 
                exercises={sortedLibrary} 
                favorites={favorites} 
                toggleFavorite={toggleFavorite}
                onSelect={(ex) => {
                  if (currentWorkout) {
                    setShowConfigModal(ex);
                  }
                }}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                muscleFilter={muscleFilter}
                setMuscleFilter={setMuscleFilter}
                onAddCustom={(ex) => setCustomExercises(prev => [...prev, ex])}
              />
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-black text-yellow-400 italic uppercase tracking-tighter">Histórico</h2>
              
              {history.workouts.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pt-2">
                    <h3 className="text-[10px] font-black text-zinc-600 uppercase tracking-widest italic flex items-center gap-2">
                      <LineChartIcon className="w-3 h-3" /> Gráfico de Progressão
                    </h3>
                    <select 
                      value={selectedExerciseId || ''} 
                      onChange={(e) => setSelectedExerciseId(e.target.value)}
                      className="bg-black border border-zinc-800 text-yellow-400 text-[10px] font-black italic uppercase rounded-lg px-3 py-1.5 outline-none focus:ring-1 focus:ring-yellow-400 min-w-[140px]"
                    >
                      <option value="">Selecione um Exercício</option>
                      {Array.from(new Set(history.workouts.flatMap(w => w.exercises.map(ex => ex.id))))
                        .map(id => {
                          const name = allExercises.find(ex => ex.id === id)?.name || 'Desconhecido';
                          return <option key={id} value={id}>{name}</option>
                        })
                      }
                    </select>
                  </div>
                  
                  {selectedExerciseId ? (
                    <ProgressionChart history={history} exerciseId={selectedExerciseId} />
                  ) : (
                    <div className="h-48 bg-zinc-900/30 rounded-3xl border border-zinc-800 border-dashed flex flex-col items-center justify-center gap-2 text-zinc-700">
                      <TrendingUp className="w-8 h-8 opacity-20" />
                      <p className="text-[9px] font-black uppercase italic">Selecione um exercício para ver o gráfico</p>
                    </div>
                  )}
                </div>
              )}

              {history.workouts.length === 0 ? (
                <div className="text-center py-12 text-zinc-700">
                  <HistoryIcon className="w-12 h-12 mx-auto mb-4 opacity-10" />
                  <p className="font-bold italic uppercase">Nenhum treino registrado ainda.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {history.workouts.map(workout => {
                    const volume = workout.exercises.reduce((acc, ex) => 
                      acc + ex.sets.reduce((sAcc, s) => sAcc + (s.weight * s.reps), 0), 0
                    );
                    
                    return (
                      <div key={workout.id} className="bg-zinc-900 p-5 rounded-[2rem] border border-zinc-800 shadow-sm space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-black text-white italic uppercase">{workout.name}</h3>
                            <div className="flex items-center gap-3 mt-1">
                              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">{new Date(workout.date).toLocaleDateString('pt-BR', { dateStyle: 'long' })}</p>
                              <div className="flex items-center gap-1 bg-yellow-400/10 px-2 py-0.5 rounded text-[10px] font-black italic text-yellow-400">
                                <TrendingUp className="w-3 h-3" /> {volume} KG TOTAIS
                              </div>
                            </div>
                          </div>
                          <CheckCircle2 className="w-5 h-5 text-yellow-400" />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {workout.exercises.map((ex, exIdx) => (
                            <span key={`${ex.id}-${exIdx}`} className="text-[9px] font-black uppercase italic bg-zinc-800 text-zinc-400 px-2 py-1 rounded-md border border-zinc-700">
                              {ex.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </main>

      {/* Tabs Navigation */}
      <nav className="shrink-0 bg-black border-t border-zinc-800 px-8 py-3.5 flex justify-between items-center z-30 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] safe-area-inset-bottom">
        <NavButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={<HistoryIcon className="w-6 h-6" />} label="Logs" />
        <NavButton active={activeTab === 'workout'} onClick={() => setActiveTab('workout')} icon={<Dumbbell className="w-6 h-6" />} label="Treinar" />
        <NavButton active={activeTab === 'library'} onClick={() => setActiveTab('library')} icon={<Library className="w-6 h-6" />} label="Bio" />
      </nav>

      {/* Modals Container */}
      <AnimatePresence>
        {showLibraryModal && (
          <Modal key="modal-library" onClose={() => setShowLibraryModal(false)} title="Biblioteca">
             <LibraryView 
                exercises={sortedLibrary} 
                favorites={favorites} 
                toggleFavorite={toggleFavorite}
                onSelect={(ex: any) => setShowConfigModal(ex)}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                muscleFilter={muscleFilter}
                setMuscleFilter={setMuscleFilter}
                onAddCustom={(ex: any) => setCustomExercises(prev => [...prev, ex])}
              />
          </Modal>
        )}

        {showConfigModal && (
          <Modal key="modal-config" onClose={() => setShowConfigModal(null)} title="Configurar Exercício">
            <ExerciseConfigModal 
              exercise={showConfigModal} 
              onSave={addExerciseToWorkout}
              history={history}
              playBeep={playBeep}
            />
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Subcomponents ---

function ProgressionChart({ history, exerciseId }: { history: UserHistory, exerciseId: string }) {
  const data = useMemo(() => {
    return history.workouts
      .filter(w => w.exercises.some(ex => ex.id === exerciseId))
      .map(w => {
        const ex = w.exercises.find(e => e.id === exerciseId)!;
        const maxWeight = Math.max(...ex.sets.map(s => s.weight));
        return {
          date: new Date(w.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
          weight: maxWeight,
          fullDate: w.date
        };
      })
      .reverse(); // Newest first in history, but oldest first for chart
  }, [history, exerciseId]);

  if (data.length === 0) return null;

  return (
    <div className="h-56 w-full bg-zinc-900 rounded-[2rem] p-4 border border-zinc-800 shadow-inner">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} opacity={0.5} />
          <XAxis 
            dataKey="date" 
            stroke="#52525b" 
            fontSize={9} 
            tickLine={false} 
            axisLine={false}
            tick={{ fill: '#71717a', fontStyle: 'italic', fontWeight: 'bold' }}
            dy={10}
          />
          <YAxis 
            stroke="#52525b" 
            fontSize={9} 
            tickLine={false} 
            axisLine={false}
            tick={{ fill: '#71717a', fontStyle: 'italic', fontWeight: 'bold' }}
            unit="kg"
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '16px', padding: '8px 12px' }}
            itemStyle={{ color: '#fbbf24', fontSize: '11px', fontWeight: '900', fontStyle: 'italic', textTransform: 'uppercase' }}
            labelStyle={{ color: '#71717a', fontSize: '10px', fontWeight: 'bold', marginBottom: '4px' }}
            cursor={{ stroke: '#fbbf24', strokeWidth: 1, strokeDasharray: '4 4' }}
          />
          <Line 
            type="monotone" 
            dataKey="weight" 
            stroke="#fbbf24" 
            strokeWidth={3} 
            dot={{ fill: '#fbbf24', strokeWidth: 0, r: 3 }} 
            activeDot={{ r: 5, stroke: '#000', strokeWidth: 2 }}
            animationDuration={1500}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function Timer({ duration, onReset, playBeep }: { duration: number, onReset: (v: number) => void, playBeep: () => void }) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    setTimeLeft(duration);
  }, [duration]);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      playBeep();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, playBeep]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center bg-black border border-zinc-800 rounded-2xl p-3 gap-3">
      <div className="text-3xl font-black text-yellow-400 italic tracking-tighter tabular-nums">
        {formatTime(timeLeft)}
      </div>
      <div className="flex gap-1.5 w-full">
        <button
          onClick={() => setIsActive(!isActive)}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-black italic uppercase text-[10px] transition-all ${
            isActive 
            ? 'bg-zinc-800 text-yellow-400' 
            : 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/20'
          }`}
        >
          {isActive ? <><X className="w-3.5 h-3.5" /> Parar</> : <><Play className="w-3.5 h-3.5" /> Iniciar</>}
        </button>
        <button
          onClick={() => {
            setIsActive(false);
            setTimeLeft(duration);
          }}
          className="px-3 py-2.5 bg-zinc-900 text-zinc-500 rounded-xl hover:text-yellow-400 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-4 gap-1.5 w-full mt-1">
        {[30, 60, 90, 120].map(val => (
          <button
            key={val}
            onClick={() => {
              onReset(val);
              setIsActive(false);
            }}
            className={`py-2 rounded-xl text-[10px] font-black italic transition-all ${
              duration === val 
              ? 'bg-yellow-400 text-black' 
              : 'bg-zinc-950 text-zinc-600 border border-zinc-800'
            }`}
          >
            {val}s
          </button>
        ))}
      </div>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-yellow-400 scale-110' : 'text-zinc-600 hover:text-zinc-500'}`}
    >
      {icon}
      <span className="text-[9px] font-black italic uppercase tracking-widest">{label}</span>
      {active && <motion.div layoutId="nav-pill" className="w-4 h-1 rounded-full bg-yellow-400 mt-0.5" />}
    </button>
  );
}

function Modal({ children, onClose, title }: { children: React.ReactNode, onClose: () => void, title: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md"
    >
      <motion.div 
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: 'spring', damping: 30, stiffness: 400 }}
        className="bg-zinc-950 w-full max-w-md h-[95vh] sm:h-auto sm:max-h-[90vh] rounded-t-[3rem] sm:rounded-[3rem] border-t sm:border border-zinc-800 flex flex-col shadow-2xl overflow-hidden"
      >
        <div className="flex justify-between items-center px-8 py-6 border-b border-zinc-900">
          <h2 className="text-xl font-black italic uppercase text-yellow-400 tracking-tighter">{title}</h2>
          <button onClick={onClose} className="p-2 bg-zinc-900 text-zinc-500 hover:text-yellow-400 rounded-2xl transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 no-scrollbar overscroll-contain">
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}

function LibraryView({ 
  exercises, 
  favorites, 
  toggleFavorite, 
  onSelect,
  searchQuery,
  setSearchQuery,
  muscleFilter,
  setMuscleFilter,
  onAddCustom,
  playBeep
}: any) {
  const [showAddCustom, setShowAddCustom] = useState(false);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-600" />
          <input 
            type="text" 
            placeholder="Buscar exercícios..."
            className="w-full bg-zinc-900 border-zinc-800 text-white rounded-2xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-yellow-400 transition-all font-bold italic placeholder:text-zinc-700"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide no-scrollbar">
          {['Todos', ...MUSCLE_GROUPS].map(group => (
            <button
              key={group}
              onClick={() => setMuscleFilter(group)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-[10px] font-black uppercase italic tracking-wider transition-all ${
                muscleFilter === group 
                ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/10' 
                : 'bg-zinc-900 border border-zinc-800 text-zinc-500 hover:border-zinc-700'
              }`}
            >
              {group}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {exercises.map((ex: Exercise) => (
          <div 
            key={ex.id}
            className="group flex items-center justify-between p-4 bg-zinc-900 border border-zinc-800 rounded-2xl hover:border-yellow-400/50 transition-all cursor-pointer active:scale-[0.98]"
            onClick={() => onSelect(ex)}
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-500 group-hover:bg-yellow-400 group-hover:text-black transition-colors ring-1 ring-zinc-700">
                <Dumbbell className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-black text-white italic uppercase leading-tight tracking-tight">{ex.name}</h4>
                <p className="text-[9px] font-black uppercase tracking-widest text-zinc-600">{ex.muscleGroup}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite(ex.id);
                }}
                className={`p-2 rounded-xl transition-colors ${favorites.includes(ex.id) ? 'bg-yellow-400/10 text-yellow-500' : 'text-zinc-700 hover:text-zinc-500'}`}
              >
                <Star className={`w-5 h-5 ${favorites.includes(ex.id) ? 'fill-current' : ''}`} />
              </button>
              <ChevronRight className="w-5 h-5 text-zinc-700" />
            </div>
          </div>
        ))}
        {exercises.length === 0 && (
           <div className="text-center py-8 text-zinc-700">
             <Search className="w-8 h-8 mx-auto mb-2 opacity-10" />
             <p className="text-xs italic uppercase font-black">Nenhum resultado</p>
           </div>
        )}
      </div>

      <div className="pt-2">
        {!showAddCustom ? (
          <button 
            onClick={() => setShowAddCustom(true)}
            className="w-full py-4 border-2 border-dashed border-zinc-800 rounded-2xl text-zinc-600 font-black italic uppercase tracking-widest hover:border-yellow-400/30 hover:text-yellow-400 transition-all text-[11px]"
          >
            + Criar Personalizado
          </button>
        ) : (
          <AddCustomForm 
            onSave={(ex: any) => {
              onAddCustom(ex);
              setShowAddCustom(false);
            }} 
            onCancel={() => setShowAddCustom(false)} 
          />
        )}
      </div>
    </div>
  );
}

function AddCustomForm({ onSave, onCancel }: any) {
  const [name, setName] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup>(MUSCLE_GROUPS[0]);
  const [type, setType] = useState<'força' | 'cardio'>('força');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    onSave({
      id: crypto.randomUUID(),
      name,
      muscleGroup: muscle,
      type,
      isCustom: true
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-zinc-900 p-6 rounded-[2.5rem] border border-yellow-400/20 space-y-6 shadow-2xl">
      <div>
        <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 italic">NOME DO EXERCÍCIO</label>
        <input 
          type="text" 
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Supino Articulado"
          className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl p-4 focus:ring-2 focus:ring-yellow-400 italic font-bold placeholder:text-zinc-800"
          autoFocus
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 italic">MUSCULAR</label>
          <select 
            value={muscle}
            onChange={(e) => setMuscle(e.target.value as MuscleGroup)}
            className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-yellow-400 italic"
          >
            {MUSCLE_GROUPS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 italic">TIPO</label>
          <select 
            value={type}
            onChange={(e) => setType(e.target.value as any)}
            className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-yellow-400 italic"
          >
            <option value="força">Força</option>
            <option value="cardio">Cardio</option>
          </select>
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="flex-1 py-4 bg-zinc-800 text-zinc-400 rounded-2xl font-black italic uppercase text-xs hover:bg-zinc-700 transition-colors">Cancelar</button>
        <button type="submit" className="flex-1 py-4 bg-yellow-400 text-black rounded-2xl font-black italic uppercase text-xs hover:bg-yellow-300 shadow-lg shadow-yellow-400/10 transition-colors">Salvar</button>
      </div>
    </form>
  );
}

function ExerciseConfigModal({ exercise, onSave, history, playBeep }: { exercise: Exercise, onSave: (ex: Exercise, sets: ExerciseSet[]) => void, history: UserHistory, playBeep: () => void }) {
  const lastBest = history.exerciseBestWeights[exercise.id] || 0;
  
  // Find last time this exercise was performed
  const lastSession = history.workouts.find(w => 
    w.exercises.some(ex => ex.id === exercise.id)
  );
  const lastExerciseData = lastSession?.exercises.find(ex => ex.id === exercise.id);

  const [sets, setSets] = useState<ExerciseSet[]>(() => {
    if (lastExerciseData && lastExerciseData.sets.length > 0) {
      return lastExerciseData.sets.map(s => ({ ...s, id: crypto.randomUUID(), completed: false }));
    }
    return [{ id: crypto.randomUUID(), reps: 10, weight: lastBest, rest: 60, type: 'Normal' as any, completed: false }];
  });

  const addSet = () => {
    const lastSet = sets[sets.length - 1];
    setSets([...sets, { 
      ...lastSet, 
      id: crypto.randomUUID(),
      completed: false 
    }]);
  };

  const removeSet = (id: string) => {
    if (sets.length > 1) {
      setSets(sets.filter(s => s.id !== id));
    }
  };

  const updateSet = (id: string, updates: Partial<ExerciseSet>) => {
    setSets(sets.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
           <h3 className="text-2xl font-black text-yellow-400 italic uppercase tracking-tighter leading-none">{exercise.name}</h3>
           <span className="inline-block mt-2 text-[9px] font-black italic uppercase px-2 py-0.5 bg-zinc-800 text-zinc-500 rounded-md tracking-widest">{exercise.muscleGroup}</span>
        </div>
        <div className="flex flex-col gap-2 shrink-0">
          {lastBest > 0 && (
            <div className="text-right">
               <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest italic">PERSONAL BEST</p>
               <p className="text-lg font-black text-white italic">{lastBest}kg</p>
            </div>
          )}
          {lastExerciseData && (
            <div className="text-right">
               <p className="text-[8px] font-black text-yellow-400/50 uppercase tracking-widest italic">ÚLTIMO TREINO</p>
               <div className="flex gap-1 justify-end">
                 {lastExerciseData.sets.slice(0, 3).map((s, i) => (
                   <span key={`last-set-${s.id}-${i}`} className="text-[9px] font-bold text-zinc-400">{s.weight}kg</span>
                 ))}
               </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {sets.map((set, idx) => (
          <motion.div 
            layout
            key={set.id} 
            className="bg-zinc-900 p-4 rounded-3xl border border-zinc-800 flex flex-col gap-4 relative shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="w-9 h-9 rounded-xl bg-black flex items-center justify-center font-black text-yellow-400 border border-zinc-800 italic text-[10px]">
                SET {idx + 1}
              </span>
              <div className="flex gap-1.5">
                {(['A', 'P', 'V'] as SetType[]).map(type => (
                  <button
                    key={type}
                    onClick={() => updateSet(set.id, { type })}
                    className={`w-8 h-8 rounded-lg text-[9px] font-black flex items-center justify-center transition-all italic ${
                      set.type === type 
                      ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/20' 
                      : 'bg-black text-zinc-600 border border-zinc-800 hover:border-zinc-600'
                    }`}
                  >
                    {type}
                  </button>
                ))}
                {sets.length > 1 && (
                  <button onClick={() => removeSet(set.id)} className="w-8 h-8 rounded-lg bg-red-950/30 text-red-500 flex items-center justify-center hover:bg-red-950 transition-colors border border-red-900/30">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
               <div className="space-y-1.5">
                 <label className="block text-[9px] font-black text-zinc-600 uppercase tracking-widest italic leading-none">CARGA (KG)</label>
                 <div className="flex items-center gap-1.5">
                    <button 
                      onClick={() => updateSet(set.id, { weight: Math.max(0, set.weight - 1) })}
                      className="w-9 h-9 shrink-0 rounded-lg bg-zinc-800 text-white flex items-center justify-center font-black text-sm active:scale-90 transition-transform"
                    >-</button>
                    <input 
                      type="number" 
                      value={set.weight}
                      onChange={(e) => updateSet(set.id, { weight: Number(e.target.value) })}
                      className="w-full min-w-0 text-center bg-black border border-zinc-800 rounded-lg py-1.5 font-black text-lg text-yellow-400 focus:ring-1 focus:ring-yellow-400 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button 
                      onClick={() => updateSet(set.id, { weight: set.weight + 1 })}
                      className="w-9 h-9 shrink-0 rounded-lg bg-zinc-800 text-white flex items-center justify-center font-black text-sm active:scale-90 transition-transform"
                    >+</button>
                 </div>
               </div>
               <div className="space-y-1.5">
                 <label className="block text-[9px] font-black text-zinc-600 uppercase tracking-widest italic leading-none">REPETIÇÕES</label>
                 <div className="flex items-center gap-1.5">
                    <button 
                      onClick={() => updateSet(set.id, { reps: Math.max(0, set.reps - 1) })}
                      className="w-9 h-9 shrink-0 rounded-lg bg-zinc-800 text-white flex items-center justify-center font-black text-sm active:scale-90 transition-transform"
                    >-</button>
                    <input 
                      type="number" 
                      value={set.reps}
                      onChange={(e) => updateSet(set.id, { reps: Number(e.target.value) })}
                      className="w-full min-w-0 text-center bg-black border border-zinc-800 rounded-lg py-1.5 font-black text-lg text-yellow-400 focus:ring-1 focus:ring-yellow-400 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button 
                      onClick={() => updateSet(set.id, { reps: set.reps + 1 })}
                      className="w-9 h-9 shrink-0 rounded-lg bg-zinc-800 text-white flex items-center justify-center font-black text-sm active:scale-90 transition-transform"
                    >+</button>
                 </div>
               </div>
            </div>

            <div className="space-y-2.5">
               <label className="block text-[9px] font-black text-zinc-600 uppercase tracking-widest italic flex items-center gap-2 leading-none">
                 <Clock className="w-3 h-3" /> CRONÔMETRO DE DESCANSO
               </label>
               <Timer 
                 duration={set.rest} 
                 onReset={(val) => updateSet(set.id, { rest: val })} 
                 playBeep={playBeep}
               />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col gap-4 pb-4">
        <button 
          onClick={addSet}
          className="w-full flex items-center justify-center gap-2 text-zinc-500 font-black italic uppercase tracking-widest p-5 hover:bg-zinc-900 transition-colors rounded-3xl border-2 border-dashed border-zinc-800 group"
        >
          <Plus className="w-5 h-5 group-hover:text-yellow-400" /> Adicionar Série
        </button>
        <button 
          onClick={() => onSave(exercise, sets)}
          className="w-full bg-yellow-400 text-black py-6 rounded-[2rem] font-black text-xl italic uppercase tracking-tighter hover:bg-yellow-300 shadow-2xl shadow-yellow-400/10 transition-all active:scale-95"
        >
          Confirmar Exercício
        </button>
      </div>
    </div>
  );
}

