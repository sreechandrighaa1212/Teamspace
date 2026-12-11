import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import api, { getApiErrorMessage } from '../api.js'

function Signup() {
  const navigate = useNavigate()
  const chosenRole = localStorage.getItem('chosenRole')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const { data } = await api.post('/auth/signup', { name, email, password })
      localStorage.setItem('token', data.token)
      localStorage.setItem('name', data.name)
      localStorage.setItem('email', data.email)
      localStorage.setItem('role', data.role)
      navigate('/team')
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to create your account. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (chosenRole !== 'MEMBER') {
    return <Navigate to="/" replace />
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[linear-gradient(160deg,#efe9ff_0%,#ffe3ee_60%,#fff0e0_100%)] px-4 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 size-72 rounded-full bg-[#ffc9de] opacity-70 blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-16 size-80 rounded-full bg-[#bfe3ff] opacity-75 blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute right-[14%] top-[12%] size-40 rounded-full bg-[#d6f5e6] opacity-80 blur-xl" />

      <div className="relative z-10 w-full max-w-md">
        <header className="mb-8 text-center">
          <h1
            className="text-5xl font-extrabold tracking-tight text-[#2d2540]"
            style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800 }}
          >
            TeamSpace
          </h1>
          <p className="mt-3 text-base text-[#6e657e]">Plan, chat and ship together.</p>
        </header>

        <section className="rounded-[28px] bg-white p-8 shadow-[0_18px_48px_rgb(45_37_64/10%)] sm:p-10">
          <h2
            className="mb-7 text-center text-2xl font-semibold text-[#2d2540]"
            style={{ fontFamily: "'Poppins', sans-serif" }}
          >
            Create your account
          </h2>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="mb-2 block text-sm font-medium text-[#2d2540]" htmlFor="name">
                Name
              </label>
              <input
                autoComplete="name"
                className="w-full rounded-xl border border-[#e7e0f0] bg-white px-4 py-3 text-[#2d2540] outline-none transition focus:border-[#7c68dc] focus:ring-[3px] focus:ring-[#7c68dc] focus:ring-offset-2"
                id="name"
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                required
                type="text"
                value={name}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-[#2d2540]" htmlFor="email">
                Email
              </label>
              <input
                autoComplete="email"
                className="w-full rounded-xl border border-[#e7e0f0] bg-white px-4 py-3 text-[#2d2540] outline-none transition focus:border-[#7c68dc] focus:ring-[3px] focus:ring-[#7c68dc] focus:ring-offset-2"
                id="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
                type="email"
                value={email}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-[#2d2540]" htmlFor="password">
                Password
              </label>
              <input
                autoComplete="new-password"
                className="w-full rounded-xl border border-[#e7e0f0] bg-white px-4 py-3 text-[#2d2540] outline-none transition focus:border-[#7c68dc] focus:ring-[3px] focus:ring-[#7c68dc] focus:ring-offset-2"
                id="password"
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </div>
            {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
            <button
              className="w-full rounded-[14px] bg-[linear-gradient(90deg,#d9ccff,#ffc9de)] px-4 py-3 font-bold text-[#2d2540] shadow-[0_8px_20px_rgb(45_37_64/10%)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgb(45_37_64/14%)] focus:outline-none focus:ring-[3px] focus:ring-[#7c68dc] focus:ring-offset-2 disabled:bg-[#ece8f3] disabled:text-[#8a8299] disabled:shadow-none disabled:cursor-not-allowed"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? 'Creating account…' : 'Sign up'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-[#6e657e]">
            Already have an account?{' '}
            <Link className="font-semibold text-[#a3305f] underline decoration-[#e8739a] underline-offset-4 hover:text-[#8e2851] focus:outline-none focus:ring-[3px] focus:ring-[#7c68dc] focus:ring-offset-2" to="/login">
              Log in
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}

export default Signup
