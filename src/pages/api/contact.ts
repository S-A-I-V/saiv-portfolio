export const prerender = false;

import type { APIRoute } from "astro";
import { Resend } from "resend";

export const POST: APIRoute = async ({ request }) => {
  const headers = { "Content-Type": "application/json" };

  try {
    const data = await request.json();
    const { name, email, message } = data;

    if (!name || !email || !message) {
      return new Response(JSON.stringify({ error: "All fields required" }), {
        status: 400,
        headers,
      });
    }

    const apiKey = import.meta.env.RESEND_API_KEY;
    if (!apiKey) {
      // Dev fallback: log to console when no API key
      console.log("[contact]", { name, email, message });
      return new Response(
        JSON.stringify({ success: true, dev: true }),
        { status: 200, headers },
      );
    }

    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: "SAIV Portfolio <onboarding@resend.dev>",
      to: import.meta.env.CONTACT_EMAIL || "saideepverma.verma@gmail.com",
      subject: `Portfolio contact from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      replyTo: email,
    });

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers },
    );
  } catch (err) {
    console.error("[contact] error:", err);
    return new Response(
      JSON.stringify({ error: "Failed to send message" }),
      { status: 500, headers },
    );
  }
};
