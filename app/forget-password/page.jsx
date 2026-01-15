'use client'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import '../login/auth.css'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')  // fixed: direct useState
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const router = useRouter()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    try {
      const res = await fetch('/api/forgot-password', {  // note: better endpoint name
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await res.json()

      if (res.ok) {
        setMessage('Reset link sent! Check your email.')
        // Optional: router.push('/login') after 3s, but no email in URL
        setTimeout(() => router.push('/login'), 3000)
      } else {
        setError(data.error || 'Something went wrong')
      }
    } catch (err) {
      setError('Network error. Try again.')
    }
  }

  return (
    <form className="auth-card" onSubmit={handleSubmit}>
      <h2>Forgot Password</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {message && <p style={{ color: 'green' }}>{message}</p>}
      <input
        type="email"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <button type="submit">Send Reset Email</button>
    </form>
  )
}