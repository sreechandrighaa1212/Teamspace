import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api, { getApiErrorMessage } from '../api.js'

function Signup() {
  const navigate = useNavigate()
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
      navigate('/team')
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to create your account. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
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

        <section className="rounded-3xl bg-white p-8 shadow-xl shadow-[#5b4677]/10 sm:p-10">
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
                className="w-full rounded-xl border border-[#e7e0f0] bg-white px-4 py-3 text-[#2d2540] outline-none transition focus:border-[#a993e8] focus:ring-4 focus:ring-[#cdbfff]/30"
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
                className="w-full rounded-xl border border-[#e7e0f0] bg-white px-4 py-3 text-[#2d2540] outline-none transition focus:border-[#a993e8] focus:ring-4 focus:ring-[#cdbfff]/30"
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
                className="w-full rounded-xl border border-[#e7e0f0] bg-white px-4 py-3 text-[#2d2540] outline-none transition focus:border-[#a993e8] focus:ring-4 focus:ring-[#cdbfff]/30"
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
              className="w-full rounded-xl bg-[#cdbfff] px-4 py-3 font-semibold text-[#2d2540] transition hover:bg-[#bdaaf8] focus:outline-none focus:ring-4 focus:ring-[#cdbfff]/40 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? 'Creating account…' : 'Sign up'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-[#6e657e]">
            Already have an account?{' '}
            <Link className="font-semibold text-[#59458e] underline decoration-[#cdbfff] underline-offset-4 hover:text-[#2d2540]" to="/login">
              Log in
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}

export default Signup
