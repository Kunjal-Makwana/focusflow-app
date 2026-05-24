import { useState, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Check,
  Trash2,
  Timer,
  ListTodo,
  User,
  Zap,
} from 'lucide-react';

type Tab = 'timer' | 'tasks' | 'profile';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

const FOCUS_DURATION = 25 * 60;
const BREAK_DURATION = 5 * 60;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function TimerTab() {
  const [timeLeft, setTimeLeft] = useState(FOCUS_DURATION);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);

  const reset = useCallback(() => {
    setIsRunning(false);
    setIsBreak(false);
    setTimeLeft(FOCUS_DURATION);
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    if (timeLeft === 0) {
      setIsRunning(false);
      if (!isBreak) {
        setSessionsCompleted((c) => c + 1);
        setIsBreak(true);
        setTimeLeft(BREAK_DURATION);
      } else {
        setIsBreak(false);
        setTimeLeft(FOCUS_DURATION);
      }
      return;
    }
    const id = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [isRunning, timeLeft, isBreak]);

  const total = isBreak ? BREAK_DURATION : FOCUS_DURATION;
  const progress = ((total - timeLeft) / total) * 100;
  const circumference = 2 * Math.PI * 90;

  return (
    <div className="flex flex-col items-center gap-8 py-8">
      <div className="text-center">
        <span
          className={`text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full ${
            isBreak
              ? 'bg-emerald-500/20 text-emerald-400'
              : 'bg-indigo-500/20 text-indigo-400'
          }`}
        >
          {isBreak ? 'Break' : 'Focus'}
        </span>
      </div>

      <div className="relative w-56 h-56">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="8"
          />
          <circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke={isBreak ? '#10b981' : '#6366f1'}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - (circumference * progress) / 100}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-mono font-bold text-white">
            {formatTime(timeLeft)}
          </span>
          <span className="text-xs text-gray-400 mt-1">
            {sessionsCompleted} sessions today
          </span>
        </div>
      </div>

      <div className="flex gap-4">
        <button
          onClick={() => setIsRunning((r) => !r)}
          className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-white transition-all ${
            isBreak
              ? 'bg-emerald-600 hover:bg-emerald-500'
              : 'bg-indigo-600 hover:bg-indigo-500'
          }`}
        >
          {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {isRunning ? 'Pause' : 'Start'}
        </button>
        <button
          onClick={reset}
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
        <div className="bg-white/5 rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold text-white">{sessionsCompleted}</div>
          <div className="text-xs text-gray-400">Sessions</div>
        </div>
        <div className="bg-white/5 rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold text-white">
            {Math.round((sessionsCompleted * FOCUS_DURATION) / 60)}m
          </div>
          <div className="text-xs text-gray-400">Focus time</div>
        </div>
      </div>
    </div>
  );
}

function TasksTab() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('focusflow-tasks') ?? '[]');
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState('');

  useEffect(() => {
    localStorage.setItem('focusflow-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    const text = input.trim();
    if (!text) return;
    setTasks((ts) => [
      ...ts,
      { id: crypto.randomUUID(), text, completed: false, createdAt: Date.now() },
    ]);
    setInput('');
  };

  const toggleTask = (id: string) =>
    setTasks((ts) =>
      ts.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );

  const deleteTask = (id: string) =>
    setTasks((ts) => ts.filter((t) => t.id !== id));

  const pending = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);

  return (
    <div className="flex flex-col gap-4 py-4">
      <div className="flex gap-2">
        <input
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 text-sm"
          placeholder="Add a task..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTask()}
        />
        <button
          onClick={addTask}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-3 rounded-xl transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {tasks.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <ListTodo className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No tasks yet. Add one above.</p>
        </div>
      )}

      {pending.length > 0 && (
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-2 px-1">
            To do ({pending.length})
          </p>
          <ul className="flex flex-col gap-2">
            {pending.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onDelete={deleteTask}
              />
            ))}
          </ul>
        </div>
      )}

      {done.length > 0 && (
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-2 px-1">
            Completed ({done.length})
          </p>
          <ul className="flex flex-col gap-2">
            {done.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onDelete={deleteTask}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function TaskRow({
  task,
  onToggle,
  onDelete,
}: {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <li className="flex items-center gap-3 bg-white/5 hover:bg-white/10 rounded-xl px-4 py-3 group transition-colors">
      <button
        onClick={() => onToggle(task.id)}
        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
          task.completed
            ? 'bg-emerald-500 border-emerald-500'
            : 'border-gray-500 hover:border-indigo-400'
        }`}
      >
        {task.completed && <Check className="w-3 h-3 text-white" />}
      </button>
      <span
        className={`flex-1 text-sm ${
          task.completed ? 'line-through text-gray-500' : 'text-gray-200'
        }`}
      >
        {task.text}
      </span>
      <button
        onClick={() => onDelete(task.id)}
        className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 transition-all"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </li>
  );
}

function ProfileTab() {
  return (
    <div className="flex flex-col items-center gap-6 py-8">
      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
        <User className="w-12 h-12 text-white" />
      </div>
      <div className="text-center">
        <h2 className="text-xl font-bold text-white">Focus Champion</h2>
        <p className="text-sm text-gray-400 mt-1">Building deep work habits</p>
      </div>

      <div className="grid grid-cols-3 gap-3 w-full">
        {[
          { label: 'Streak', value: '0d', icon: Zap },
          { label: 'Sessions', value: '0', icon: Timer },
          { label: 'Tasks', value: '0', icon: Check },
        ].map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="bg-white/5 rounded-2xl p-4 flex flex-col items-center gap-1"
          >
            <Icon className="w-5 h-5 text-indigo-400" />
            <div className="text-xl font-bold text-white">{value}</div>
            <div className="text-xs text-gray-400">{label}</div>
          </div>
        ))}
      </div>

      <div className="w-full bg-white/5 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-gray-300 mb-3">Settings</h3>
        <div className="flex flex-col gap-3">
          {['Focus duration: 25 min', 'Break duration: 5 min', 'Notifications: On'].map(
            (item) => (
              <div
                key={item}
                className="flex justify-between items-center text-sm text-gray-400 py-2 border-b border-white/5 last:border-0"
              >
                <span>{item}</span>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>('timer');

  const tabs: { id: Tab; label: string; icon: typeof Timer }[] = [
    { id: 'timer', label: 'Timer', icon: Timer },
    { id: 'tasks', label: 'Tasks', icon: ListTodo },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-start">
      <div className="w-full max-w-md flex flex-col min-h-screen">
        <header className="px-6 pt-10 pb-4">
          <div className="flex items-center gap-2">
            <Zap className="w-6 h-6 text-indigo-400" />
            <span className="text-xl font-bold tracking-tight">FocusFlow</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">Deep work, simplified.</p>
        </header>

        <main className="flex-1 px-6 overflow-y-auto">
          {tab === 'timer' && <TimerTab />}
          {tab === 'tasks' && <TasksTab />}
          {tab === 'profile' && <ProfileTab />}
        </main>

        <nav className="px-4 pb-6 pt-2">
          <div className="flex bg-white/5 rounded-2xl p-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-xl text-xs font-medium transition-all ${
                  tab === id
                    ? 'bg-indigo-600 text-white shadow-lg'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                {label}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
