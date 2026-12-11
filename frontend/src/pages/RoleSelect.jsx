import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './RoleSelect.css'

const roles = [
  {
    name: 'Admin',
    subtitle: 'Create the team and manage everything',
    value: 'ADMIN',
    color: '#ffc9de',
  },
  {
    name: 'Mentor',
    subtitle: 'Follow progress and guide the team',
    value: 'MENTOR',
    color: '#dcefff',
  },
  {
    name: 'Team member',
    subtitle: 'Work on tasks with your team',
    value: 'MEMBER',
    color: '#d6f5e6',
  },
]

function RoleSelect() {
  const navigate = useNavigate()
  const cardRefs = useRef([])
  const [selectedRole, setSelectedRole] = useState(() => {
    const storedRole = localStorage.getItem('chosenRole')
    return roles.some((role) => role.value === storedRole) ? storedRole : null
  })

  function handleCardKeyDown(event, index) {
    const previousKey = event.key === 'ArrowLeft' || event.key === 'ArrowUp'
    const nextKey = event.key === 'ArrowRight' || event.key === 'ArrowDown'

    if (!previousKey && !nextKey) return

    event.preventDefault()
    const direction = previousKey ? -1 : 1
    const nextIndex = (index + direction + roles.length) % roles.length
    cardRefs.current[nextIndex]?.focus()
  }

  function handleNext() {
    if (!selectedRole) return

    localStorage.setItem('chosenRole', selectedRole)
    navigate('/login')
  }

  return (
    <main className="role-select-page">
      <div aria-hidden="true" className="role-decoration role-decoration-pink" />
      <div aria-hidden="true" className="role-decoration role-decoration-violet" />
      <div aria-hidden="true" className="role-decoration role-decoration-mint" />

      <div className="role-select-card">
        <nav aria-label="Primary" className="role-top-bar">
          <div className="role-logo" aria-label="TeamSpace">
            <span aria-hidden="true" className="role-logo-circle role-logo-circle-violet" />
            <span aria-hidden="true" className="role-logo-circle role-logo-circle-pink" />
            <span className="role-logo-text">TeamSpace</span>
          </div>
          <a className="role-home-link" href="/" aria-current="page">Home</a>
        </nav>

        <header className="role-select-header">
          <h1>Who are you?</h1>
          <p>Choose your role to get started</p>
        </header>

        <section aria-label="Choose your role" className="role-card-grid" role="radiogroup">
          {roles.map((role, index) => (
            <button
              aria-checked={selectedRole === role.value}
              aria-pressed={selectedRole === role.value}
              className="role-card"
              key={role.value}
              onClick={() => setSelectedRole(role.value)}
              onKeyDown={(event) => handleCardKeyDown(event, index)}
              ref={(element) => {
                cardRefs.current[index] = element
              }}
              role="radio"
              style={{ backgroundColor: role.color }}
              tabIndex={selectedRole === role.value || (!selectedRole && index === 0) ? 0 : -1}
              type="button"
            >
              <span className="role-card-name">{role.name}</span>
              <span className="role-card-subtitle">{role.subtitle}</span>
              <span className="role-card-action">
                Continue <span aria-hidden="true">→</span>
              </span>
            </button>
          ))}
        </section>

        <div className="role-step-dots" aria-label="Step 1 of 2">
          <span className="role-step-dot role-step-dot-active" />
          <span className="role-step-dot" />
        </div>

        <button
          className="role-next-button"
          disabled={!selectedRole}
          onClick={handleNext}
          type="button"
        >
          Next
        </button>
      </div>
    </main>
  )
}

export default RoleSelect
