'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  Plus, X, Clock, Flag, Layout, CheckCircle2, 
  AlertCircle, ArrowRight, GitCommit, GitPullRequest, FileCode,
  Zap, Settings, Music, DollarSign, User, ChevronRight
} from 'lucide-react';

interface Task {
  id: number;
  title: string;
  description?: string;
  priority: number;
  rail: string;
  definition_of_done?: string;
  next_action?: string;
  timebox_minutes: number;
  status: string;
  created_at: string;
  updated_at: string;
  needs_approval: boolean;
  tags?: string;
}

interface Activity {
  id: number;
  task_id?: number;
  task_title?: string;
  action: string;
  summary?: string;
  artifacts?: string;
  created_at: string;
}

const RAILS = ['Revenue', 'Systems', 'Music', 'Personal'] as const;
const STATUSES = ['Backlog', 'To Do', 'In Progress', 'Done'] as const;
const PRIORITIES = [
  { value: 0, label: 'P0', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
  { value: 1, label: 'P1', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
  { value: 2, label: 'P2', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  { value: 3, label: 'P3', color: 'bg-gray-500/20 text-gray-400 border-gray-500/30' },
];

const RAIL_ICONS: Record<string, typeof DollarSign> = {
  Revenue: DollarSign,
  Systems: Settings,
  Music: Music,
  Personal: User,
};

const TIMEBOX_OPTIONS = [15, 30, 60, 120];

function TaskCard({ task, onUpdate, onDelete }: { 
  task: Task; 
  onUpdate: (id: number, updates: Partial<Task>) => void;
  onDelete: (id: number) => void;
}) {
  const priority = PRIORITIES[task.priority];
  const RailIcon = RAIL_ICONS[task.rail] || Layout;
  const hasDod = task.definition_of_done && task.definition_of_done.length > 0;
  const hasNextAction = task.next_action && task.next_action.length > 0;

  const handleStatusChange = (newStatus: string) => {
    if (newStatus === 'Done') {
      const artifacts = prompt('Enter artifacts (PR URL, commit hash, or files changed):');
      onUpdate(task.id, { status: newStatus, artifacts: artifacts || undefined });
    } else if (newStatus === 'In Progress') {
      onUpdate(task.id, { status: newStatus });
    } else if (newStatus === 'Blocked') {
      const note = prompt('Reason for blocking:');
      onUpdate(task.id, { status: newStatus, needs_approval: true });
    } else {
      onUpdate(task.id, { status: newStatus });
    }
  };

  return (
    <div className="bg-surface border border-border rounded-lg p-3 hover:border-primary/50 transition-all duration-200 group">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-medium text-sm text-text line-clamp-2">{task.title}</h3>
        <button 
          onClick={() => onDelete(task.id)}
          className="opacity-0 group-hover:opacity-100 text-textMuted hover:text-danger transition-opacity"
        >
          <X size={14} />
        </button>
      </div>
      
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        <span className={`text-xs px-1.5 py-0.5 rounded border ${priority.color}`}>
          {priority.label}
        </span>
        <span className="text-xs px-1.5 py-0.5 rounded bg-surfaceHover border border-border flex items-center gap-1">
          <RailIcon size={10} />
          {task.rail}
        </span>
        <span className="text-xs px-1.5 py-0.5 rounded bg-surfaceHover border border-border flex items-center gap-1">
          <Clock size={10} />
          {task.timebox_minutes}m
        </span>
      </div>

      {hasDod && (
        <div className="text-xs text-textMuted mb-1 flex items-center gap-1">
          <CheckCircle2 size={10} />
          <span className="truncate">DoD: {task.definition_of_done}</span>
        </div>
      )}

      {hasNextAction && (
        <div className="text-xs text-textMuted mb-2 flex items-center gap-1">
          <ArrowRight size={10} />
          <span className="truncate">Next: {task.next_action}</span>
        </div>
      )}

      {task.tags && (
        <div className="flex gap-1 mb-2 flex-wrap">
          {JSON.parse(task.tags).map((tag: string) => (
            <span key={tag} className="text-xs px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
              {tag}
            </span>
          ))}
        </div>
      )}

      {task.needs_approval && (
        <div className="text-xs text-warning flex items-center gap-1 mb-2">
          <AlertCircle size={10} />
          Needs approval
        </div>
      )}

      <select
        value={task.status}
        onChange={(e) => handleStatusChange(e.target.value)}
        className="w-full text-xs bg-background border border-border rounded px-2 py-1 mt-2 focus:outline-none focus:border-primary transition-colors"
      >
        {STATUSES.map(status => (
          <option key={status} value={status}>{status}</option>
        ))}
      </select>
    </div>
  );
}

function ActivityItem({ activity }: { activity: Activity }) {
  const getActionIcon = () => {
    switch (activity.action) {
      case 'completed': return <CheckCircle2 size={14} className="text-success" />;
      case 'started': return <Zap size={14} className="text-primary" />;
      case 'blocked': return <AlertCircle size={14} className="text-warning" />;
      default: return <Plus size={14} className="text-textMuted" />;
    }
  };

  const getActionColor = () => {
    switch (activity.action) {
      case 'completed': return 'text-success';
      case 'started': return 'text-primary';
      case 'blocked': return 'text-warning';
      default: return 'text-textMuted';
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const artifacts = activity.artifacts ? JSON.parse(activity.artifacts) : null;

  return (
    <div className="flex gap-3 py-2">
      <div className="mt-0.5">{getActionIcon()}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-text">
          <span className={`font-medium ${getActionColor()}`}>
            {activity.action.charAt(0).toUpperCase() + activity.action.slice(1)}
          </span>
          {' - '}
          {activity.summary || activity.task_title || 'Unknown task'}
        </p>
        
        {artifacts && (
          <div className="mt-1 flex flex-wrap gap-2 text-xs text-textMuted">
            {artifacts.pr && (
              <a href={artifacts.pr} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary transition-colors">
                <GitPullRequest size={12} />
                PR
              </a>
            )}
            {artifacts.commit && (
              <span className="flex items-center gap-1">
                <GitCommit size={12} />
                {artifacts.commit.substring(0, 7)}
              </span>
            )}
            {artifacts.files && (
              <span className="flex items-center gap-1">
                <FileCode size={12} />
                {artifacts.files.length} files
              </span>
            )}
          </div>
        )}
        
        <p className="text-xs text-textMuted mt-1">{formatTime(activity.created_at)}</p>
      </div>
    </div>
  );
}

function NewTaskModal({ 
  isOpen, 
  onClose, 
  onSubmit 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onSubmit: (task: Partial<Task>) => void;
}) {
  const [formData, setFormData] = useState<Partial<Task>>({
    title: '',
    description: '',
    priority: 2,
    rail: 'Systems',
    definition_of_done: '',
    next_action: '',
    timebox_minutes: 30,
    status: 'Backlog',
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-surface border border-border rounded-lg w-full max-w-md p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">New Task</h2>
          <button onClick={onClose} className="text-textMuted hover:text-text">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm text-textMuted mb-1">Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="Task title"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm text-textMuted mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="Task description"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-textMuted mb-1">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                className="w-full bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
              >
                {PRIORITIES.map((p, i) => (
                  <option key={i} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-textMuted mb-1">Rail</label>
              <select
                value={formData.rail}
                onChange={(e) => setFormData({ ...formData, rail: e.target.value })}
                className="w-full bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
              >
                {RAILS.map(rail => (
                  <option key={rail} value={rail}>{rail}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-textMuted mb-1">Timebox (min)</label>
              <select
                value={formData.timebox_minutes}
                onChange={(e) => setFormData({ ...formData, timebox_minutes: parseInt(e.target.value) })}
                className="w-full bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
              >
                {TIMEBOX_OPTIONS.map(m => (
                  <option key={m} value={m}>{m} min</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-textMuted mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
              >
                {STATUSES.slice(0, 3).map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm text-textMuted mb-1">Definition of Done</label>
            <input
              type="text"
              value={formData.definition_of_done}
              onChange={(e) => setFormData({ ...formData, definition_of_done: e.target.value })}
              className="w-full bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="What does done look like?"
            />
          </div>

          <div>
            <label className="block text-sm text-textMuted mb-1">Next Action</label>
            <input
              type="text"
              value={formData.next_action}
              onChange={(e) => setFormData({ ...formData, next_action: e.target.value })}
              className="w-full bg-background border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="What should you do next?"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-textMuted hover:text-text transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (formData.title) {
                onSubmit(formData);
                setFormData({
                  title: '',
                  description: '',
                  priority: 2,
                  rail: 'Systems',
                  definition_of_done: '',
                  next_action: '',
                  timebox_minutes: 30,
                  status: 'Backlog',
                });
              }
            }}
            disabled={!formData.title}
            className="px-4 py-2 bg-primary hover:bg-primaryHover text-white text-sm rounded transition-colors disabled:opacity-50"
          >
            Create Task
          </button>
        </div>
      </div>
    </div>
  );
}

function BatchIntakeModal({
  isOpen,
  onClose,
  onSubmit
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (tasks: Array<Partial<Task>>) => void;
}) {
  const [text, setText] = useState('');

  if (!isOpen) return null;

  const parseTasks = () => {
    const lines = text.split('\n').filter(line => line.trim());
    return lines.map(line => {
      const parts = line.split('|').map(s => s.trim());
      return {
        title: parts[0],
        priority: parts[1] ? parseInt(parts[1]) : 2,
        rail: parts[2] || 'Systems',
        timebox_minutes: parts[3] ? parseInt(parts[3]) : 30,
        status: 'Backlog' as const,
      };
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-surface border border-border rounded-lg w-full max-w-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Batch Intake</h2>
          <button onClick={onClose} className="text-textMuted hover:text-text">
            <X size={20} />
          </button>
        </div>

        <p className="text-sm text-textMuted mb-2">
          Paste tasks, one per line. Format: <code className="text-primary">Title | Priority(0-3) | Rail | Timebox</code>
        </p>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full h-48 bg-background border border-border rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-primary scrollbar-thin"
          placeholder="Fix login bug | 0 | Systems | 30&#10;Add dark mode | 2 | Personal | 60&#10;Review PRs | 1 | Revenue | 45"
        />

        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-textMuted hover:text-text transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              const tasks = parseTasks();
              if (tasks.length > 0) {
                onSubmit(tasks);
                setText('');
              }
            }}
            disabled={!text.trim()}
            className="px-4 py-2 bg-primary hover:bg-primaryHover text-white text-sm rounded transition-colors disabled:opacity-50"
          >
            Import {parseTasks().length} Task{parseTasks().length !== 1 ? 's' : ''}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [inProgressCount, setInProgressCount] = useState(0);
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);
  const [isBatchOpen, setIsBatchOpen] = useState(false);
  const [isOverLimit, setIsOverLimit] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [tasksRes, activityRes] = await Promise.all([
        fetch('/api/tasks'),
        fetch('/api/activity'),
      ]);
      
      if (tasksRes.ok) {
        const data = await tasksRes.json();
        setTasks(data);
      }
      
      if (activityRes.ok) {
        const data = await activityRes.json();
        setActivity(data.activity);
        setInProgressCount(data.inProgressCount);
        setIsOverLimit(data.isOverLimit);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'n' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setIsNewTaskOpen(true);
      }
      if (e.key === 'Escape') {
        setIsNewTaskOpen(false);
        setIsBatchOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const createTask = async (taskData: Partial<Task>) => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
      });
      
      if (res.ok) {
        fetchData();
        setIsNewTaskOpen(false);
      }
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const updateTask = async (id: number, updates: Partial<Task>) => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...updates }),
      });
      
      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const deleteTask = async (id: number) => {
    if (!confirm('Delete this task?')) return;
    
    try {
      const res = await fetch(`/api/tasks?id=${id}`, {
        method: 'DELETE',
      });
      
      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const createBatchTasks = async (tasksData: Array<Partial<Task>>) => {
    try {
      const res = await fetch('/api/tasks/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: tasksData }),
      });
      
      if (res.ok) {
        fetchData();
        setIsBatchOpen(false);
      }
    } catch (error) {
      console.error('Failed to create batch tasks:', error);
    }
  };

  const getTasksByStatus = (status: string) => {
    return tasks.filter(t => t.status === status);
  };

  return (
    <div className="min-h-screen flex">
      {/* Main Board */}
      <div className="flex-1 p-4 overflow-auto">
        <header className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">Mission Control</h1>
            <p className="text-sm text-textMuted">Project management for Zeus</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsBatchOpen(true)}
              className="px-3 py-2 bg-surfaceHover border border-border rounded text-sm hover:border-primary transition-colors"
            >
              Batch Intake
            </button>
            <button
              onClick={() => setIsNewTaskOpen(true)}
              className="px-3 py-2 bg-primary hover:bg-primaryHover text-white rounded text-sm flex items-center gap-2 transition-colors"
            >
              <Plus size={16} />
              New Task
            </button>
          </div>
        </header>

        {/* WIP Warning */}
        {isOverLimit && (
          <div className="mb-4 p-3 bg-danger/10 border border-danger/30 rounded-lg flex items-center gap-2">
            <AlertCircle size={18} className="text-danger" />
            <span className="text-sm text-danger">
              WIP limit exceeded! ({inProgressCount}/3 in progress)
            </span>
          </div>
        )}

        {/* Kanban Board */}
        <div className="grid grid-cols-4 gap-3 min-h-[calc(100vh-150px)]">
          {STATUSES.map(status => (
            <div key={status} className="flex flex-col">
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="text-sm font-medium text-textMuted">{status}</span>
                <span className="text-xs text-textMuted bg-surfaceHover px-2 py-0.5 rounded">
                  {getTasksByStatus(status).length}
                </span>
              </div>
              <div className="flex-1 bg-surface/50 border border-border/50 rounded-lg p-2 space-y-2 scrollbar-thin overflow-y-auto min-h-[200px]">
                {getTasksByStatus(status).map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onUpdate={updateTask}
                    onDelete={deleteTask}
                  />
                ))}
                {getTasksByStatus(status).length === 0 && (
                  <div className="text-center py-8 text-textMuted text-sm">
                    No tasks
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Activity Sidebar */}
      <div className="w-80 border-l border-border p-4 overflow-y-auto scrollbar-thin">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Zap size={18} className="text-primary" />
          Activity
        </h2>
        <div className="space-y-1">
          {activity.map(item => (
            <ActivityItem key={item.id} activity={item} />
          ))}
          {activity.length === 0 && (
            <p className="text-sm text-textMuted">No recent activity</p>
          )}
        </div>
      </div>

      {/* Modals */}
      <NewTaskModal
        isOpen={isNewTaskOpen}
        onClose={() => setIsNewTaskOpen(false)}
        onSubmit={createTask}
      />
      <BatchIntakeModal
        isOpen={isBatchOpen}
        onClose={() => setIsBatchOpen(false)}
        onSubmit={createBatchTasks}
      />
    </div>
  );
}
