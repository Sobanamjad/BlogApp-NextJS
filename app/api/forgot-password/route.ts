// app/api/forgot-password/route.ts
import { prisma } from "@/lib/prisma";
import nodemailer from "nodemailer";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return Response.json({ error: "Email required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return Response.json({ message: "If email exists, reset link sent" }); // fake success
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpiry: expiry },
    });

    // Ethereal transporter
    const transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false, // true for 465, false for 587
      auth: {
        user: process.env.ETHEREAL_USER,
        pass: process.env.ETHEREAL_PASS,
      },
    });

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${resetToken}`;

    const info = await transporter.sendMail({
      from: '"BlogApp" <no-reply@blogapp.com>',
      to: email,
      subject: "Password Reset Request",
      html: `
        <p>Hi,</p>
        <p>Click this link to reset your password:</p>
        <a href="${resetUrl}">${resetUrl}</a>
        <p>This link expires in 1 hour.</p>
        <p>If you didn't request this, ignore the email.</p>
      `,
    });

    // Yeh line add karo → preview URL terminal mein dikhega
    console.log("Preview URL:", nodemailer.getTestMessageUrl(info));

    return Response.json({ message: "Reset link sent to your email" });
  } catch (error) {
    console.error("Forgot password error:", error);
    return Response.json({ error: "Something went wrong" }, { status: 500 });
  }
}