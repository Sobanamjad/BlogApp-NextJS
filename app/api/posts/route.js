import { prisma } from '@lib/prisma'
import { Client } from 'pg'

export async function GET() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
    })

    try {
        await client.connect()

        const query = `
            SELECT p.*, u.name as "authorName", u.email as "authorEmail"
            FROM "Post" p
            JOIN "User" u ON p."authorId" = u.id
            ORDER BY p."createdAt" DESC
        `

        const result = await client.query(query)

        const posts = result.rows.map(row => ({
            id: row.id,
            title: row.title,
            content: row.content,
            createdAt: row.createdAt,
            authorId: row.authorId,
            author: {
                id: row.authorId,
                name: row.authorName,
                email: row.authorEmail
            }
        }))

        await client.end()
        return Response.json(posts)

    } catch (error) {
        console.error('Error fetching posts:', error)
        try {
            await client.end()
        } catch (e) {
            // Ignore connection close errors
        }
        return Response.json({ error: 'Failed to fetch posts' }, { status: 500 })
    }
}
