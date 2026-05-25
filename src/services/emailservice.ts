import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendWelcomeEmail(email: string, firstName: string) {
  try {
    const response = await resend.emails.send({
      from: "onboarding@resend.dev",
      to: email,
      subject: "Welcome to Movie App!",
      html: `
        <h1>Welcome, ${firstName}!</h1>
        <p>Your account has been created successfully.</p>
        <p>Start exploring and rating movies!</p>
      `,
    });
    console.log("✅ Welcome email sent to:", email);
    return response;
  } catch (error) {
    console.error("❌ Email send failed:", error);
    throw error;
  }
}