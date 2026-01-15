import { prisma } from '@lib/prisma';

import { Client } from 'pg'

// Delete query
export async function DELETE(request, { params }) {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
    })

    try {
        await client.connect()

        const resolvedParams = await params
        const { id } = resolvedParams
        const postId = parseInt(id)

        if (isNaN(postId)) {
            await client.end()
            return Response.json({ error: 'Invalid post ID' }, { status: 400 })
        }

        // Get user ID from headers
        const userId = parseInt(request.headers.get('x-user-id'))
        if (!userId || isNaN(userId)) {
            await client.end()
            return Response.json({ error: 'Authentication required' }, { status: 401 })
        }

        // Check if post exists and belongs to the user
        const checkQuery = 'SELECT id, "authorId" FROM "Post" WHERE id = $1'
        const checkResult = await client.query(checkQuery, [postId])

        if (checkResult.rows.length === 0) {
            await client.end()
            return Response.json({ error: 'Post not found' }, { status: 404 })
        }

        const post = checkResult.rows[0]

        // Check if the user owns this post
        if (post.authorId !== userId) {
            await client.end()
            return Response.json({ error: 'You can only delete your own posts' }, { status: 403 })
        }

        // Delete post
        const deleteQuery = 'DELETE FROM "Post" WHERE id = $1'
        await client.query(deleteQuery, [postId])

        await client.end()
        return Response.json({ message: 'Post deleted successfully' })

    } catch (error) {
        console.error('Error deleting post:', error)
        try {
            await client.end()
        } catch (e) {
            // Ignore connection close errors
        }
        return Response.json({ error: 'Failed to delete post' }, { status: 500 })
    }
}

// Update Query
export async function PUT(req, { params }) {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
    })

    try {
        await client.connect()

        const resolvedParams = await params
        const { id } = resolvedParams
        const postId = parseInt(id)

        if (isNaN(postId)) {
            await client.end()
            return Response.json({ error: 'Invalid post ID' }, { status: 400 })
        }

        // Get user ID from headers
        const userId = parseInt(req.headers.get('x-user-id'))
        if (!userId || isNaN(userId)) {
            await client.end()
            return Response.json({ error: 'Authentication required' }, { status: 401 })
        }

        const { title, content } = await req.json()

        if (!title && !content) {
            await client.end()
            return Response.json({ error: 'At least title or content must be provided' }, { status: 400 })
        }

        // Check if post exists and belongs to the user
        const checkQuery = 'SELECT id, "authorId" FROM "Post" WHERE id = $1'
        const checkResult = await client.query(checkQuery, [postId])

        if (checkResult.rows.length === 0) {
            await client.end()
            return Response.json({ error: 'Post not found' }, { status: 404 })
        }

        const post = checkResult.rows[0]

        // Check if the user owns this post
        if (post.authorId !== userId) {
            await client.end()
            return Response.json({ error: 'You can only update your own posts' }, { status: 403 })
        }

        // Build update query dynamically
        const updates = []
        const values = []
        let paramCount = 1

        if (title !== undefined) {
            updates.push(`title = $${paramCount}`)
            values.push(title)
            paramCount++
        }

        if (content !== undefined) {
            updates.push(`content = $${paramCount}`)
            values.push(content)
            paramCount++
        }

        values.push(postId) // Add ID at the end

        const updateQuery = `
            UPDATE "Post"
            SET ${updates.join(', ')}
            WHERE id = $${paramCount}
            RETURNING id, title, content, "authorId", "createdAt"
        `

        const result = await client.query(updateQuery, values)
        const updatedPost = result.rows[0]

        // Get author information
        const authorQuery = 'SELECT id, name, email FROM "User" WHERE id = $1'
        const authorResult = await client.query(authorQuery, [updatedPost.authorId])

        if (authorResult.rows.length > 0) {
            updatedPost.author = {
                id: authorResult.rows[0].id,
                name: authorResult.rows[0].name,
                email: authorResult.rows[0].email
            }
        }

        await client.end()
        return Response.json(updatedPost)

    } catch (error) {
        console.error('Error updating post:', error)
        try {
            await client.end()
        } catch (e) {
            // Ignore connection close errors
        }
        return Response.json({ error: 'Failed to update post' }, { status: 500 })
    }
}