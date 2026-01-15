import { prisma } from '@lib/prisma';
import { Client } from 'pg'

export async function POST(req) {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
    })

    try {
        await client.connect()

        const { title, content, userId } = await req.json()

        if (!title || !content || !userId) {
            await client.end()
            return Response.json({ error: 'All fields are required' }, { status: 400 })
        }

        // Verify user exists
        const userQuery = 'SELECT id, name, email FROM "User" WHERE id = $1'
        const userResult = await client.query(userQuery, [userId])

        if (userResult.rows.length === 0) {
            await client.end()
            return Response.json({ error: 'User not found' }, { status: 404 })
        }

        // Create post
        const insertQuery = `
            INSERT INTO "Post" (title, content, "authorId", "createdAt")
            VALUES ($1, $2, $3, NOW())
            RETURNING id, title, content, "authorId", "createdAt"
        `
        const postResult = await client.query(insertQuery, [title, content, userId])
        const post = postResult.rows[0]

        // Add author information
        const user = userResult.rows[0]
        post.author = {
            id: user.id,
            name: user.name,
            email: user.email
        }

        await client.end()
        return Response.json(post)

    } catch (error) {
        console.error('Error creating post:', error)
        try {
            await client.end()
        } catch (e) {
            // Ignore connection close errors
        }
        return Response.json({ error: 'Failed to create post' }, { status: 500 })
    }
}

