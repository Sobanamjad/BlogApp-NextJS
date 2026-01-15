import { prisma } from '@/lib/prisma'
import { Client } from 'pg'
import bcrypt from 'bcryptjs'

export async function POST(req) {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
    })

    try {
        await client.connect()

        const { email, password } = await req.json()

        if (!email || !password) {
            await client.end()
            return Response.json({ error: 'Email and password are required' }, { status: 400 })
        }

        // Get user by email
        const userQuery = 'SELECT id, name, email, password FROM "User" WHERE email = $1'
        const userResult = await client.query(userQuery, [email])

        if (userResult.rows.length === 0) {
            await client.end()
            return Response.json({ error: 'Invalid credentials' }, { status: 401 })
        }

        const user = userResult.rows[0]

        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            await client.end()
            return Response.json({ error: 'Invalid credentials' }, { status: 401 })
        }

        await client.end()

        return Response.json({
            message: 'Login successful',
            user: { id: user.id, name: user.name, email: user.email }
        })

    } catch (error) {
        console.error('Login error:', error)
        try {
            await client.end()
        } catch (e) {
            // Ignore connection close errors
        }
        return Response.json({ error: 'Internal server error' }, { status: 500 })
    }
}