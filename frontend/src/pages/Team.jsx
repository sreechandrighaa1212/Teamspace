import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { getApiErrorMessage } from '../api.js'

function Team() {
  const navigate = useNavigate()
  const [teamName, setTeamName] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [pageState, setPageState] = useState('loading')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true

    async function loadTeam() {
      try {
        await api.get('/teams/me')
        if (active) {
          navigate('/board', { replace: true })
        }
      } catch (requestError) {
        if (!active) return

        if (requestError.response?.status === 404) {
          setPageState('setup')
        } else {
          setError(getApiErrorMessage(requestError, 'Unable to load your team. Please try again.'))
          setPageState('error')
        }
      }
    }

    loadTeam()
    return () => {
      active = false
    }
  }, [navigate])

  async function createTeam(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await api.post('/teams', { name: teamName })
      navigate('/board')
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to create the team. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  async function joinTeam(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await api.post('/teams/join', { inviteCode })
      navigate('/board')
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to join the team. Please check the invite code.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 size-72 rounded-full bg-[#ffc9de] opacity-70 blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-16 size-80 rounded-full bg-[#bfe3ff] opacity-75 blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute right-[14%] top-[12%] size-40 rounded-full bg-[#d6f5e6] opacity-80 blur-xl" />

      <div className="relative z-10 mx-auto w-full max-w-3xl">
        <header className="mb-10 text-center">
          <h1
            className="text-5xl font-extrabold tracking-tight text-[#2d2540]"
            style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800 }}
          >
            TeamSpace
          </h1>
          <p className="mt-3 text-base text-[#6e657e]">Plan, chat and ship together.</p>
        </header>

        {pageState === 'loading' && (
          <p className="text-center text-[#6e657e]" role="status">Finding your team…</p>
        )}

        {pageState === 'error' && (
          <p className="rounded-2xl bg-white p-6 text-center text-red-600 shadow-lg" role="alert">
            {error}
          </p>
        )}

        {pageState === 'setup' && (
          <>
            <h2
              className="mb-7 text-center text-2xl font-semibold text-[#2d2540]"
              style={{ fontFamily: "'Poppins', sans-serif" }}
            >
              Get your team together
            </h2>
            {error && <p className="mb-5 text-center text-sm text-red-600" role="alert">{error}</p>}
            <div className="grid gap-6 md:grid-cols-2">
              <section className="rounded-3xl bg-white p-7 shadow-xl shadow-[#5b4677]/10">
                <h3 className="text-xl font-semibold text-[#2d2540]">Create a team</h3>
                <p className="mt-2 text-sm text-[#6e657e]">Start a new space for your team.</p>
                <form className="mt-6 space-y-4" onSubmit={createTeam}>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#2d2540]" htmlFor="team-name">
                      Team name
                    </label>
                    <input
                      className="w-full rounded-xl border border-[#e7e0f0] px-4 py-3 text-[#2d2540] outline-none focus:border-[#a993e8] focus:ring-4 focus:ring-[#cdbfff]/30"
                      id="team-name"
                      onChange={(event) => setTeamName(event.target.value)}
                      placeholder="e.g. Product team"
                      required
                      value={teamName}
                    />
                  </div>
                  <button
                    className="w-full rounded-xl bg-[#cdbfff] px-4 py-3 font-semibold text-[#2d2540] transition hover:bg-[#bdaaf8] disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={submitting}
                    type="submit"
                  >
                    Create a team
                  </button>
                </form>
              </section>

              <section className="rounded-3xl bg-white p-7 shadow-xl shadow-[#5b4677]/10">
                <h3 className="text-xl font-semibold text-[#2d2540]">Join a team</h3>
                <p className="mt-2 text-sm text-[#6e657e]">Enter the invite code shared with you.</p>
                <form className="mt-6 space-y-4" onSubmit={joinTeam}>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#2d2540]" htmlFor="invite-code">
                      Invite code
                    </label>
                    <input
                      className="w-full rounded-xl border border-[#e7e0f0] px-4 py-3 uppercase text-[#2d2540] outline-none focus:border-[#a993e8] focus:ring-4 focus:ring-[#cdbfff]/30"
                      id="invite-code"
                      onChange={(event) => setInviteCode(event.target.value)}
                      placeholder="ABC123"
                      required
                      value={inviteCode}
                    />
                  </div>
                  <button
                    className="w-full rounded-xl bg-[#cdbfff] px-4 py-3 font-semibold text-[#2d2540] transition hover:bg-[#bdaaf8] disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={submitting}
                    type="submit"
                  >
                    Join a team
                  </button>
                </form>
              </section>
            </div>
          </>
        )}
      </div>
    </main>
  )
}

export default Team
