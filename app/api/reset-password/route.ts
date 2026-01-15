import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {  // POST better than PUT for this
  try {
    const { token, password } = await req.json();

    if (!token || !password || password.length < 6) {
      return Response.json({ error: "Invalid request" }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gt: new Date() }, // not expired
      },
    });

    if (!user) {
      return Response.json({ error: "Invalid or expired token" }, { status: 400 });
    }

    const hashed = await bcrypt.hash(password, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashed,
        resetToken: null,        // clear
        resetTokenExpiry: null,
      },
    });

    return Response.json({ message: "Password reset successful" });
  } catch (error) {
    console.error("Reset password error:", error);
    return Response.json({ error: "Something went wrong" }, { status: 500 });
  }
}