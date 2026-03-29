'use client';

import { useEffect, useState, use } from 'react';
import { api } from '@/lib/api';
import { io } from 'socket.io-client';
import { Plus, MessageSquare, Clock, ArrowRight, X, Loader2, Send } from 'lucide-react';
import { useAuthStore } from '@/lib/store';

interface Task {
  id: number;
  title: string;
  description: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  assignee: { name: string } | null;
}

interface Comment {
  id: number;
  content: string;
  author: { name: string };
  createdAt: string;
}

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const projectId = parseInt(resolvedParams.id);
  const [project, setProject] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', status: 'TODO' });
  const [creatingTask, setCreatingTask] = useState(false);

  // Selected Task
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');

  const fetchProjectAndTasks = async () => {
    try {
      const [projRes, tasksRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/tasks?projectId=${projectId}`)
      ]);
      setProject(projRes.data);
      setTasks(tasksRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async (taskId: number) => {
    try {
      const { data } = await api.get(`/comments?taskId=${taskId}`);
      setComments(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProjectAndTasks();

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';
    const socket = io(socketUrl);
    
    socket.on('taskUpdated', (data) => {
      setTasks((prev) => prev.map((t) => t.id === data.taskId ? { ...t, status: data.status } : t));
      if (selectedTask?.id === data.taskId) {
        setSelectedTask((prev) => prev ? { ...prev, status: data.status } : null);
      }
    });

    socket.on('newComment', (data) => {
      if (selectedTask?.id === data.taskId) {
        fetchComments(data.taskId);
      }
    });

    return () => { socket.disconnect(); };
  }, [projectId, selectedTask?.id]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingTask(true);
    try {
      await api.post('/tasks', { ...newTask, projectId });
      setNewTask({ title: '', description: '', status: 'TODO' });
      setShowTaskModal(false);
      fetchProjectAndTasks();
    } catch (err) {
      console.error(err);
    } finally {
      setCreatingTask(false);
    }
  };

  const updateTaskStatus = async (taskId: number, newStatus: string) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedTask) return;
    try {
      await api.post('/comments', { content: newComment, taskId: selectedTask.id });
      setNewComment('');
      fetchComments(selectedTask.id);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin text-blue-500 w-8 h-8"/></div>;
  if (!project) return <div>Project not found</div>;

  const columns = [
    { id: 'TODO', title: 'To Do', color: 'border-slate-500' },
    { id: 'IN_PROGRESS', title: 'In Progress', color: 'border-blue-500' },
    { id: 'DONE', title: 'Done', color: 'border-green-500' }
  ];

  return (
    <div className="p-6 lg:p-10 h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{project.name}</h1>
          <p className="text-slate-400 max-w-2xl">{project.description}</p>
        </div>
        <button 
          onClick={() => setShowTaskModal(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg shadow-blue-500/20"
        >
          <Plus className="w-5 h-5"/> New Task
        </button>
      </div>

      <div className="flex-1 flex gap-6 overflow-x-auto pb-4">
        {columns.map(col => (
          <div key={col.id} className="min-w-[320px] w-full max-w-sm flex flex-col">
            <div className={`flex items-center justify-between mb-4 border-b-2 ${col.color} pb-2`}>
              <h3 className="font-semibold uppercase tracking-wider text-sm">{col.title}</h3>
              <span className="bg-slate-800 text-slate-300 text-xs px-2 py-1 rounded-full w-6 h-6 flex items-center justify-center">
                {tasks.filter(t => t.status === col.id).length}
              </span>
            </div>
            
            <div className="flex-1 space-y-4 overflow-y-auto pr-1">
              {tasks.filter(t => t.status === col.id).map(task => (
                <div 
                  key={task.id} 
                  onClick={() => { setSelectedTask(task); fetchComments(task.id); }}
                  className="glass-card p-4 cursor-pointer hover:border-blue-500/30 hover:-translate-y-1 transition-all"
                >
                  <h4 className="font-semibold mb-2">{task.title}</h4>
                  <p className="text-sm text-slate-400 line-clamp-2 mb-4">{task.description}</p>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                       <div className="w-5 h-5 rounded-full bg-slate-700 flex items-center justify-center text-[10px] text-white">
                         {task.assignee?.name?.[0] || '?'}
                       </div>
                       {task.assignee?.name || 'Unassigned'}
                    </span>
                    
                    <select 
                      value={task.status} 
                      onChange={(e) => { e.stopPropagation(); updateTaskStatus(task.id, e.target.value); }}
                      className="bg-slate-800/80 border border-slate-700 rounded px-2 py-1 outline-none focus:border-blue-500"
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="DONE">Done</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* New Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={() => setShowTaskModal(false)}></div>
          <div className="glass-card relative w-full max-w-lg p-8 animate-slide-up z-10 border border-slate-700/50">
            <h2 className="text-2xl font-bold mb-6">Create New Task</h2>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Title</label>
                <input required className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
                <textarea className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 min-h-[100px]" value={newTask.description} onChange={e => setNewTask({...newTask, description: e.target.value})} />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowTaskModal(false)} className="px-5 py-2 hover:bg-slate-800 rounded-xl">Cancel</button>
                <button type="submit" disabled={creatingTask} className="bg-blue-600 hover:bg-blue-500 px-5 py-2 flex items-center gap-2 rounded-xl text-white">
                  {creatingTask ? <Loader2 className="w-5 h-5 animate-spin"/> : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Details & Comments Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={() => { setSelectedTask(null); setComments([]); }}></div>
          <div className="glass-card relative w-full flex flex-col max-w-2xl h-[80vh] bg-slate-900/90 animate-slide-up z-10 border border-slate-700/50 overflow-hidden">
            <div className="p-6 border-b border-white/10 flex justify-between items-start">
              <div className="flex-1 pr-4">
                <h2 className="text-2xl font-bold mb-2">{selectedTask.title}</h2>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-blue-400 font-medium bg-blue-500/10 px-3 py-1 rounded-full">{selectedTask.status.replace('_', ' ')}</span>
                </div>
              </div>
              <button onClick={() => { setSelectedTask(null); setComments([]); }} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              <div>
                <h3 className="font-semibold text-slate-300 mb-3 flex items-center gap-2"><Clock className="w-4 h-4"/> Description</h3>
                <p className="text-slate-400 leading-relaxed bg-slate-800/30 p-4 rounded-xl border border-white/5">{selectedTask.description || 'No description provided.'}</p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-300 mb-4 flex items-center gap-2"><MessageSquare className="w-4 h-4"/> Discussion</h3>
                <div className="space-y-4">
                  {comments.length === 0 ? (
                    <p className="text-slate-500 text-sm italic">No comments yet. Start the conversation!</p>
                  ) : (
                    comments.map(comment => (
                      <div key={comment.id} className="flex gap-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex-shrink-0 flex items-center justify-center text-white font-bold shadow-lg">
                          {comment.author.name[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1 bg-slate-800/60 p-4 rounded-2xl rounded-tl-sm border border-slate-700/50">
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-semibold text-sm">{comment.author.name}</span>
                            <span className="text-xs text-slate-500">{new Date(comment.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-slate-300 text-sm leading-relaxed">{comment.content}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-white/10 bg-slate-900/50">
              <form onSubmit={handleSendComment} className="flex gap-3">
                <input 
                  type="text" 
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  placeholder="Write a comment..." 
                  className="flex-1 bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-white shadow-inner"
                />
                <button 
                  type="submit" 
                  disabled={!newComment.trim()}
                  className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed w-12 h-12 rounded-xl flex items-center justify-center text-white transition-all shadow-[0_0_15px_rgba(37,99,235,0.4)]"
                >
                  <Send className="w-5 h-5 ml-1" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
