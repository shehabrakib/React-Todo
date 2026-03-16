import { useState, useEffect } from 'react'
import './App.css'

type Task = {
  id: number
  text: string
  priority: 'low' | 'medium' | 'high'
  completed: boolean
}
type Filter = 'all' | 'pending' | 'completed';
type Priority = 'low' | 'medium' | 'high';

const saved = localStorage.getItem('my-tasks')


function App() {
  const [tasks, setTasks] = useState<Task[]>(saved ? JSON.parse(saved) : []);
  const [inputText, setInputText] = useState('');
  const [priority, setPriority] = useState<Priority>('low');
  const [filter, setFilter] = useState<Filter>('all');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState('')

  useEffect(() => {
    localStorage.setItem('my-tasks', JSON.stringify(tasks))
  }, [tasks])

  const handleAddTask = () => {
    if (inputText.trim() === '') return;

    const newTask: Task = {
      id: Date.now(),
      text: inputText,
      priority,
      completed: false
    };

    setTasks([...tasks, newTask]);
    setInputText('');
  };

  const handleToggleComplete = (id: number) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const handleDelete = (id: number) => {
    setTasks(tasks.filter(task => task.id !== id));
  }
  const handleStartEdit = (task: Task) => {
    setEditingId(task.id)
    setEditingText(task.text)
  }

  const handleSaveEdit = (e: React.KeyboardEvent<HTMLInputElement>, id: number) => {
    if (e.key === 'Enter') {
      if (editingText.trim() === '') return
      setTasks(tasks.map((task) =>
        task.id === id ? { ...task, text: editingText.trim() } : task
      ))
      setEditingId(null)
      setEditingText('')
    }
  }

  const visibleTasks = tasks.filter((task) => {
    if (filter === 'pending') return !task.completed
    if (filter === 'completed') return task.completed
    return true
  })
  const remaining = tasks.filter((t) => !t.completed).length

  let congratsVisible = false;
  if (tasks.length > 0 && remaining === 0) {
    congratsVisible = true;
  }


  return (
    <div className="app-wrapper">
      <div className="todo-container">

        <div className="header">
          <h1>My Tasks</h1>
          <p className="subtitle">{visibleTasks.length} tasks remaining</p>
        </div>

     
        <div className="input-area">
          <input
            type="text"
            placeholder="Add a new task..."
            className="task-input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
          />
          <select
            className="priority-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
          >
            <option value="low">🟢 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🔴 High</option>
          </select>
        </div>

        
        <div className="filter-tabs">
          <button className={`tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
          <button className={`tab ${filter === 'pending' ? 'active' : ''}`} onClick={() => setFilter('pending')}>Pending</button>
          <button className={`tab ${filter === 'completed' ? 'active' : ''}`} onClick={() => setFilter('completed')}>Completed</button>
        </div>

        
        <ul className="task-list">
          {visibleTasks.map((task) => (
            <li key={task.id} className={`task-item priority-${task.priority} ${task.completed ? 'completed' : ''}`}>
              {editingId === task.id ? (
                //here I will edit
                <>
                  <input
                    type="text"
                    className="edit-input"
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    onKeyDown={(e) => handleSaveEdit(e, task.id)}
                    autoFocus
                  />
                  <div className="task-actions" style={{ opacity: 1 }}>
                    <button onClick={() => setEditingId(null)}>❌</button>
                  </div>
                </>
              ) : (
                <>
                  <input
                    type="checkbox"
                    className="task-checkbox"
                    checked={task.completed}
                    onChange={() => handleToggleComplete(task.id)}
                  />
                  <span className="task-text">{task.text}</span>
                  <span className={`priority-badge ${task.priority}`}>{task.priority}</span>
                  <div className="task-actions">
                    <button onClick={() => handleStartEdit(task)}>✏️</button>
                    <button onClick={() => handleDelete(task.id)}>🗑️</button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>


        <div className={`congrats-message ${congratsVisible ? 'visible' : ''}`}>
          🎉 All tasks completed! Great job!
        </div>

      </div>
    </div>
  )
}

export default App
