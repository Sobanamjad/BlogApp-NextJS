import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(req) {
    const { name, email, password } = await req.json()

    if (!name || !email || !password || password.length < 6) {
        return Response.json({ error: 'Invalid input or password too short' }, { status: 400 })
    }

    const existingUser = await prisma.user.findUnique({
        where: { email }
    })

    if (existingUser) {
        return Response.json({ error: 'User already exists' }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const newUser = await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword,
        }
    })

    return Response.json({ message: 'User Registered Successfully', user: newUser })
}