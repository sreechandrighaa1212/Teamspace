import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { getApiErrorMessage } from '../api.js'

function Team() {
  const navigate = useNavigate()
  const role = localStorage.getItem('role')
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

  function logOut() {
    localStorage.clear()
    navigate('/', { replace: true })
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[linear-gradient(160deg,#efe9ff_0%,#ffe3ee_60%,#fff0e0_100%)] px-4 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 size-72 rounded-full bg-[#ffc9de] opacity-70 blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-16 size-80 rounded-full bg-[#bfe3ff] opacity-75 blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute right-[14%] top-[12%] size-40 rounded-full bg-[#d6f5e6] opacity-80 blur-xl" />

      <div className="relative z-10 mx-auto w-full max-w-3xl">
        <button
          className="absolute right-0 top-0 rounded-xl border border-[#d8cfee] bg-white/80 px-4 py-2 text-sm font-semibold text-[#59458e] shadow-sm transition hover:bg-white focus:outline-none focus:ring-4 focus:ring-[#cdbfff]/40"
          onClick={logOut}
          type="button"
        >
          Log out
        </button>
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
          <section className="rounded-[28px] bg-white p-7 shadow-[0_18px_48px_rgb(45_37_64/10%)] sm:p-10">
            <h2
              className="mb-7 text-center text-2xl font-semibold text-[#2d2540]"
              style={{ fontFamily: "'Poppins', sans-serif" }}
            >
              Get your team together
            </h2>
            {error && <p className="mb-5 text-center text-sm text-red-600" role="alert">{error}</p>}
            <div className={`grid gap-6 ${role === 'ADMIN' ? 'md:grid-cols-2' : 'mx-auto max-w-md'}`}>
              {role === 'ADMIN' && (
                <section className="rounded-3xl bg-[#f6f0ff] p-7 shadow-sm">
                  <h3 className="text-xl font-semibold text-[#2d2540]">Create a team</h3>
                  <p className="mt-2 text-sm text-[#6e657e]">Start a new space for your team.</p>
                  <form className="mt-6 space-y-4" onSubmit={createTeam}>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-[#2d2540]" htmlFor="team-name">
                        Team name
                      </label>
                      <input
                        className="w-full rounded-xl border border-[#e7e0f0] bg-white px-4 py-3 text-[#2d2540] outline-none focus:border-[#7c68dc] focus:ring-[3px] focus:ring-[#7c68dc] focus:ring-offset-2"
                        id="team-name"
                        onChange={(event) => setTeamName(event.target.value)}
                        placeholder="e.g. Product team"
                        required
                        value={teamName}
                      />
                    </div>
                    <button
                      className="w-full rounded-[14px] bg-[linear-gradient(90deg,#d9ccff,#ffc9de)] px-4 py-3 font-bold text-[#2d2540] shadow-[0_8px_20px_rgb(45_37_64/10%)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgb(45_37_64/14%)] focus:outline-none focus:ring-[3px] focus:ring-[#7c68dc] focus:ring-offset-2 disabled:bg-[#ece8f3] disabled:text-[#8a8299] disabled:shadow-none disabled:cursor-not-allowed"
                      disabled={submitting}
                      type="submit"
                    >
                      Create a team
                    </button>
                  </form>
                </section>
              )}

              <section className="rounded-3xl bg-[#f6f0ff] p-7 shadow-sm">
                <h3 className="text-xl font-semibold text-[#2d2540]">Join a team</h3>
                <p className="mt-2 text-sm text-[#6e657e]">Enter the invite code shared with you.</p>
                <form className="mt-6 space-y-4" onSubmit={joinTeam}>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#2d2540]" htmlFor="invite-code">
                      Invite code
                    </label>
                    <input
                      className="w-full rounded-xl border border-[#e7e0f0] bg-white px-4 py-3 uppercase text-[#2d2540] outline-none focus:border-[#7c68dc] focus:ring-[3px] focus:ring-[#7c68dc] focus:ring-offset-2"
                      id="invite-code"
                      onChange={(event) => setInviteCode(event.target.value)}
                      placeholder="ABC123"
                      required
                      value={inviteCode}
                    />
                  </div>
                  <button
                    className="w-full rounded-[14px] bg-[linear-gradient(90deg,#d9ccff,#ffc9de)] px-4 py-3 font-bold text-[#2d2540] shadow-[0_8px_20px_rgb(45_37_64/10%)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgb(45_37_64/14%)] focus:outline-none focus:ring-[3px] focus:ring-[#7c68dc] focus:ring-offset-2 disabled:bg-[#ece8f3] disabled:text-[#8a8299] disabled:shadow-none disabled:cursor-not-allowed"
                    disabled={submitting}
                    type="submit"
                  >
                    Join a team
                  </button>
                </form>
              </section>
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

export default Team
