import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { getApiErrorMessage } from '../api.js'
import './Board.css'

const columns = [
  { status: 'TODO', title: 'To Do', color: '#ffe6d6' },
  { status: 'IN_PROGRESS', title: 'In Progress', color: '#dcefff' },
  { status: 'REVIEW', title: 'Review', color: '#e9e0ff' },
  { status: 'DONE', title: 'Done', color: '#d6f5e6' },
]

const priorities = {
  HIGH: { label: 'High', color: '#ffc9de' },
  MEDIUM: { label: 'Medium', color: '#fff0b3' },
  LOW: { label: 'Low', color: '#d6f5e6' },
}

const roleLabels = {
  ADMIN: 'Admin',
  MENTOR: 'Mentor',
  MEMBER: 'Team member',
}

function Board() {
  const navigate = useNavigate()
  const role = localStorage.getItem('role')
  const name = localStorage.getItem('name')
  const [team, setTeam] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('MEDIUM')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [pendingTaskId, setPendingTaskId] = useState(null)
  const [chatMessages, setChatMessages] = useState([])
  const [chatText, setChatText] = useState('')
  const [chatError, setChatError] = useState('')
  const [chatLoaded, setChatLoaded] = useState(false)
  const [isSendingMessage, setIsSendingMessage] = useState(false)
  const [isMentorModalOpen, setIsMentorModalOpen] = useState(false)
  const [mentorName, setMentorName] = useState('')
  const [mentorEmail, setMentorEmail] = useState('')
  const [mentorPassword, setMentorPassword] = useState('')
  const [mentorError, setMentorError] = useState('')
  const [mentorSuccess, setMentorSuccess] = useState('')
  const [isAddingMentor, setIsAddingMentor] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    let active = true
    let isRefreshingTasks = false

    async function loadBoard() {
      try {
        const [teamResponse, tasksResponse] = await Promise.all([
          api.get('/teams/me'),
          api.get('/tasks'),
        ])
        if (active) {
          setTeam(teamResponse.data)
          setTasks(tasksResponse.data)
        }
      } catch (requestError) {
        if (active) {
          setError(getApiErrorMessage(requestError, 'Unable to load your board. Please try again.'))
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    async function pollTasks() {
      if (isRefreshingTasks) return
      isRefreshingTasks = true
      try {
        const { data } = await api.get('/tasks')
        if (active) setTasks(data)
      } catch (requestError) {
        if (active) {
          setError(getApiErrorMessage(requestError, 'Unable to refresh tasks. Please try again.'))
        }
      } finally {
        isRefreshingTasks = false
      }
    }

    loadBoard()
    const intervalId = window.setInterval(pollTasks, 5000)
    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [])

  useEffect(() => {
    let active = true
    let isRefreshingMessages = false

    async function loadMessages() {
      if (isRefreshingMessages) return
      isRefreshingMessages = true
      try {
        const { data } = await api.get('/messages')
        if (active) {
          setChatMessages(data)
          setChatError('')
        }
      } catch (requestError) {
        if (active) {
          setChatError(getApiErrorMessage(requestError, 'Unable to load team chat. Please try again.'))
        }
      } finally {
        isRefreshingMessages = false
        if (active) setChatLoaded(true)
      }
    }

    loadMessages()
    const intervalId = window.setInterval(loadMessages, 4000)
    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  async function refreshTasks() {
    const { data } = await api.get('/tasks')
    setTasks(data)
  }

  function logout() {
    localStorage.clear()
    navigate('/', { replace: true })
  }

  async function moveTask(task, direction) {
    const currentIndex = columns.findIndex((column) => column.status === task.status)
    const nextColumn = columns[currentIndex + direction]
    if (!nextColumn) return

    setError('')
    setPendingTaskId(task.id)
    try {
      await api.patch(`/tasks/${task.id}/status`, { status: nextColumn.status })
      await refreshTasks()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to update the task status. Please try again.'))
    } finally {
      setPendingTaskId(null)
    }
  }

  async function deleteTask(taskId) {
    setError('')
    setPendingTaskId(taskId)
    try {
      await api.delete(`/tasks/${taskId}`)
      await refreshTasks()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to delete the task. Please try again.'))
    } finally {
      setPendingTaskId(null)
    }
  }

  async function createTask(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      await api.post('/tasks', { title, description, priority })
      await refreshTasks()
      setTitle('')
      setDescription('')
      setPriority('MEDIUM')
      setIsModalOpen(false)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to create the task. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  async function addMentor(event) {
    event.preventDefault()
    setMentorError('')
    setMentorSuccess('')
    setIsAddingMentor(true)
    try {
      await api.post('/mentors', {
        name: mentorName,
        email: mentorEmail,
        password: mentorPassword,
      })
      setMentorName('')
      setMentorEmail('')
      setMentorPassword('')
      setIsMentorModalOpen(false)
      setMentorSuccess('Mentor added')
    } catch (requestError) {
      setMentorError(getApiErrorMessage(requestError, 'Unable to add the mentor. Please try again.'))
    } finally {
      setIsAddingMentor(false)
    }
  }

  async function sendChatMessage(event) {
    event.preventDefault()
    const text = chatText.trim()
    if (!text || isSendingMessage) return

    setChatError('')
    setIsSendingMessage(true)
    try {
      await api.post('/messages', { text })
      setChatText('')
      try {
        const { data } = await api.get('/messages')
        setChatMessages(data)
      } catch (requestError) {
        setChatError(
          `Message sent, but unable to refresh chat. ${getApiErrorMessage(requestError, 'Please try again.')}`,
        )
      }
    } catch (requestError) {
      setChatError(getApiErrorMessage(requestError, 'Unable to send your message. Please try again.'))
    } finally {
      setIsSendingMessage(false)
    }
  }

  return (
    <main className="board-root bg-[#f6f0ff] text-[#2d2540]">
        <aside className="sidebar shadow-lg shadow-[#5b4677]/10">
          <div>
            <h1
              className="text-3xl font-extrabold tracking-tight"
              style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800 }}
            >
              TeamSpace
            </h1>
            <div className="team-details">
              <p className="text-xs font-medium text-[#766c87]">Signed in as {name || 'User'}</p>
              <span className="mt-2 inline-block rounded-full bg-[#dcefff] px-3 py-1 text-xs font-semibold text-[#59458e]">
                {roleLabels[role] || role}
              </span>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#93899f]">Your team</p>
              <p className="mt-2 break-words text-lg font-semibold">{team?.name || 'Loading team…'}</p>
              {team?.inviteCode && (
                <div className="mt-4 rounded-2xl bg-[#f6f0ff] p-4">
                  <p className="text-xs font-medium text-[#766c87]">Invite code</p>
                  <p className="mt-1 break-all font-semibold tracking-wider">{team.inviteCode}</p>
                </div>
              )}
            </div>
          </div>
          {role === 'ADMIN' && (
            <button
              className="add-mentor-button rounded-xl bg-[#d6f5e6] text-sm font-semibold text-[#2d2540] transition hover:bg-[#c2edda] focus:outline-none focus:ring-4 focus:ring-[#d6f5e6]"
              onClick={() => {
                setMentorError('')
                setMentorSuccess('')
                setIsMentorModalOpen(true)
              }}
              type="button"
            >
              + Add mentor
            </button>
          )}
          {mentorSuccess && (
            <p className="mentor-success rounded-xl bg-[#d6f5e6] text-sm font-medium text-[#2d2540]" role="status">
              {mentorSuccess}
            </p>
          )}
          <button
            className="logout rounded-xl border border-[#e7e0f0] text-left text-sm font-semibold text-[#6e657e] transition hover:bg-[#f6f0ff]"
            onClick={logout}
            type="button"
          >
            Log out
          </button>
        </aside>

        <section className="main">
          <header className="header">
            <div>
              <p className="text-sm font-medium text-[#857a96]">{team?.name || 'Team board'}</p>
              <h2 className="mt-1 text-2xl font-bold" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Task board
              </h2>
            </div>
            {role !== 'MENTOR' && (
              <button
                className="rounded-xl bg-[#cdbfff] px-5 py-3 font-semibold transition hover:bg-[#bdaaf8] focus:outline-none focus:ring-4 focus:ring-[#cdbfff]/40"
                onClick={() => {
                  setError('')
                  setIsModalOpen(true)
                }}
                type="button"
              >
                + New task
              </button>
            )}
          </header>

          {error && (
            <p className="rounded-2xl bg-white px-4 py-3 text-sm text-red-600 shadow-sm" role="alert">
              {error}
            </p>
          )}

          {loading ? (
            <p className="rounded-2xl bg-white p-6 text-center text-[#6e657e]" role="status">Loading your board…</p>
          ) : (
            <div className="columns">
              {columns.map((column, columnIndex) => {
                const columnTasks = tasks.filter((task) => task.status === column.status)
                return (
                  <section
                    aria-label={column.title}
                    className="column"
                    key={column.status}
                    style={{ backgroundColor: column.color }}
                  >
                    <div className="col-title">
                      <h3>{column.title}</h3>
                      <span className="rounded-full bg-white/70 px-2.5 py-1 text-xs font-semibold">
                        {columnTasks.length}
                      </span>
                    </div>
                    <div className="task-list">
                      {columnTasks.map((task) => {
                        const taskPriority = priorities[task.priority] || priorities.MEDIUM
                        const isPending = pendingTaskId === task.id
                        return (
                          <article className="card shadow-sm" key={task.id}>
                            <div className="card-heading">
                              <h4 className="break-words font-semibold leading-snug">{task.title}</h4>
                              <span
                                className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                                style={{ backgroundColor: taskPriority.color }}
                              >
                                {taskPriority.label}
                              </span>
                            </div>
                            {task.assigneeName && (
                              <p className="mt-3 text-xs text-[#766c87]">Assigned to {task.assigneeName}</p>
                            )}
                            {role !== 'MENTOR' && (
                              <div className="card-actions">
                                {role === 'ADMIN' && (
                                  <div className="card-move-actions">
                                    <button
                                      aria-label={`Move ${task.title} to previous column`}
                                      className="rounded-lg px-2 py-1 text-sm text-[#766c87] transition hover:bg-[#f6f0ff] disabled:cursor-not-allowed disabled:opacity-40"
                                      disabled={columnIndex === 0 || isPending}
                                      onClick={() => moveTask(task, -1)}
                                      type="button"
                                    >
                                      ←
                                    </button>
                                    <button
                                      aria-label={`Move ${task.title} to next column`}
                                      className="rounded-lg px-2 py-1 text-sm text-[#766c87] transition hover:bg-[#f6f0ff] disabled:cursor-not-allowed disabled:opacity-40"
                                      disabled={columnIndex === columns.length - 1 || isPending}
                                      onClick={() => moveTask(task, 1)}
                                      type="button"
                                    >
                                      →
                                    </button>
                                  </div>
                                )}
                                {role === 'ADMIN' && (
                                  <button
                                    className="rounded-lg px-2 py-1 text-xs font-medium text-[#a75c78] transition hover:bg-[#fff1f6] disabled:cursor-not-allowed disabled:opacity-50"
                                    disabled={isPending}
                                    onClick={() => deleteTask(task.id)}
                                    type="button"
                                  >
                                    Delete
                                  </button>
                                )}
                              </div>
                            )}
                          </article>
                        )
                      })}
                      {columnTasks.length === 0 && (
                        <p className="empty-column rounded-2xl bg-white/60 px-3 py-5 text-center text-xs text-[#766c87]">
                          No tasks here yet
                        </p>
                      )}
                    </div>
                  </section>
                )
              })}
            </div>
          )}
        </section>

        <aside className="chat shadow-lg shadow-[#5b4677]/10">
          <h2 className="chat-title text-lg font-semibold" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Team chat
          </h2>
          {chatError && <p className="chat-error text-xs text-red-600" role="alert">{chatError}</p>}
          <div aria-live="polite" className="chat-messages">
            {!chatLoaded ? (
              <p className="text-xs text-[#766c87]" role="status">Loading messages…</p>
            ) : chatMessages.length === 0 ? (
              <p className="text-xs text-[#766c87]">No messages yet</p>
            ) : (
              chatMessages.map((message) => {
                const isOwnMessage = message.senderEmail === localStorage.getItem('email')
                return (
                  <article
                    className={`chat-message ${isOwnMessage ? 'chat-message-own' : 'chat-message-other'}`}
                    key={message.id}
                  >
                    <p className="chat-sender">{message.senderName}</p>
                    <p className="chat-message-text">{message.text}</p>
                  </article>
                )
              })
            )}
            <div ref={chatEndRef} />
          </div>
          <form className="chat-form" onSubmit={sendChatMessage}>
            <input
              aria-label="Message"
              className="chat-input"
              maxLength={1000}
              onChange={(event) => setChatText(event.target.value)}
              placeholder="Write a message…"
              value={chatText}
            />
            <button className="chat-send" disabled={isSendingMessage || !chatText.trim()} type="submit">
              {isSendingMessage ? '…' : 'Send'}
            </button>
          </form>
        </aside>

      {isModalOpen && (
        <div
          className="modal-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget && !isSubmitting) setIsModalOpen(false)
          }}
        >
          <section
            aria-labelledby="new-task-title"
            aria-modal="true"
            className="modal-dialog rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
            role="dialog"
          >
            <div className="modal-header">
              <h2 className="text-2xl font-bold" id="new-task-title" style={{ fontFamily: "'Poppins', sans-serif" }}>
                New task
              </h2>
              <button
                aria-label="Close dialog"
                className="rounded-lg px-3 py-1 text-xl text-[#766c87] hover:bg-[#f6f0ff]"
                disabled={isSubmitting}
                onClick={() => setIsModalOpen(false)}
                type="button"
              >
                ×
              </button>
            </div>
            {error && <p className="mb-4 text-sm text-red-600" role="alert">{error}</p>}
            <form className="task-form" onSubmit={createTask}>
              <div className="task-field">
                <label className="mb-2 block text-sm font-medium" htmlFor="task-title">Title</label>
                <input
                  autoFocus
                  className="w-full rounded-xl border border-[#e7e0f0] px-4 py-3 outline-none focus:border-[#a993e8] focus:ring-4 focus:ring-[#cdbfff]/30"
                  id="task-title"
                  onChange={(event) => setTitle(event.target.value)}
                  required
                  value={title}
                />
              </div>
              <div className="task-field">
                <label className="mb-2 block text-sm font-medium" htmlFor="task-description">Description</label>
                <textarea
                  className="w-full resize-y rounded-xl border border-[#e7e0f0] px-4 py-3 outline-none focus:border-[#a993e8] focus:ring-4 focus:ring-[#cdbfff]/30"
                  id="task-description"
                  onChange={(event) => setDescription(event.target.value)}
                  rows="3"
                  value={description}
                />
              </div>
              <div className="task-field">
                <label className="mb-2 block text-sm font-medium" htmlFor="task-priority">Priority</label>
                <select
                  className="w-full rounded-xl border border-[#e7e0f0] bg-white px-4 py-3 outline-none focus:border-[#a993e8] focus:ring-4 focus:ring-[#cdbfff]/30"
                  id="task-priority"
                  onChange={(event) => setPriority(event.target.value)}
                  value={priority}
                >
                  {Object.entries(priorities).map(([value, option]) => (
                    <option key={value} value={value}>{option.label}</option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button
                  className="rounded-xl px-4 py-3 font-medium text-[#6e657e] hover:bg-[#f6f0ff] disabled:opacity-60"
                  disabled={isSubmitting}
                  onClick={() => setIsModalOpen(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="rounded-xl bg-[#cdbfff] px-5 py-3 font-semibold transition hover:bg-[#bdaaf8] disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isSubmitting}
                  type="submit"
                >
                  {isSubmitting ? 'Creating…' : 'Create task'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {isMentorModalOpen && (
        <div
          className="modal-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget && !isAddingMentor) setIsMentorModalOpen(false)
          }}
        >
          <section
            aria-labelledby="add-mentor-title"
            aria-modal="true"
            className="modal-dialog rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
            role="dialog"
          >
            <div className="modal-header">
              <h2 className="text-2xl font-bold" id="add-mentor-title" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Add mentor
              </h2>
              <button
                aria-label="Close dialog"
                className="rounded-lg px-3 py-1 text-xl text-[#766c87] hover:bg-[#f6f0ff]"
                disabled={isAddingMentor}
                onClick={() => setIsMentorModalOpen(false)}
                type="button"
              >
                ×
              </button>
            </div>
            {mentorError && <p className="mb-4 text-sm text-red-600" role="alert">{mentorError}</p>}
            <form className="task-form" onSubmit={addMentor}>
              <div className="task-field">
                <label className="mb-2 block text-sm font-medium" htmlFor="mentor-name">Name</label>
                <input
                  autoFocus
                  className="w-full rounded-xl border border-[#e7e0f0] px-4 py-3 outline-none focus:border-[#a993e8] focus:ring-4 focus:ring-[#cdbfff]/30"
                  id="mentor-name"
                  onChange={(event) => setMentorName(event.target.value)}
                  required
                  value={mentorName}
                />
              </div>
              <div className="task-field">
                <label className="mb-2 block text-sm font-medium" htmlFor="mentor-email">Email</label>
                <input
                  autoComplete="email"
                  className="w-full rounded-xl border border-[#e7e0f0] px-4 py-3 outline-none focus:border-[#a993e8] focus:ring-4 focus:ring-[#cdbfff]/30"
                  id="mentor-email"
                  onChange={(event) => setMentorEmail(event.target.value)}
                  required
                  type="email"
                  value={mentorEmail}
                />
              </div>
              <div className="task-field">
                <label className="mb-2 block text-sm font-medium" htmlFor="mentor-password">Password</label>
                <input
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[#e7e0f0] px-4 py-3 outline-none focus:border-[#a993e8] focus:ring-4 focus:ring-[#cdbfff]/30"
                  id="mentor-password"
                  minLength={8}
                  onChange={(event) => setMentorPassword(event.target.value)}
                  required
                  type="password"
                  value={mentorPassword}
                />
              </div>
              <div className="modal-actions">
                <button
                  className="rounded-xl px-4 py-3 font-medium text-[#6e657e] hover:bg-[#f6f0ff] disabled:opacity-60"
                  disabled={isAddingMentor}
                  onClick={() => setIsMentorModalOpen(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="rounded-xl bg-[#d6f5e6] px-5 py-3 font-semibold transition hover:bg-[#c2edda] disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isAddingMentor}
                  type="submit"
                >
                  {isAddingMentor ? 'Adding…' : 'Add mentor'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  )
}

export default Board
