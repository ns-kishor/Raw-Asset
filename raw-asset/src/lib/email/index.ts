import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { env } from "../env";
import type { EmailMessage, EmailProvider } from "./types";

class ConsoleEmailProvider implements EmailProvider {
  readonly name = "console";

  async send(message: EmailMessage): Promise<{ messageId?: string; preview?: string }> {
    const dir = path.join(process.cwd(), ".data", "outbox");
    await fs.mkdir(dir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const fileName = `${stamp}-${message.kind}.html`;
    const filePath = path.join(dir, fileName);
    await fs.writeFile(filePath, message.html, "utf8");

    await fs.appendFile(
      path.join(dir, "index.jsonl"),
      `${JSON.stringify({
        at: new Date().toISOString(),
        to: message.to,
        subject: message.subject,
        kind: message.kind,
        file: fileName,
      })}\n`,
      "utf8",
    );

    console.log(`[email:${message.kind}] → ${message.to} · ${message.subject} · ${filePath}`);
    return { messageId: `console-${Date.now()}`, preview: `/email-preview/${encodeURIComponent(fileName)}` };
  }
}

class HttpEmailProvider implements EmailProvider {
  readonly name = "http";

  async send(message: EmailMessage): Promise<{ messageId?: string }> {
    if (!env.emailHttpEndpoint) throw new Error("EMAIL_HTTP_ENDPOINT is not configured.");
    const res = await fetch(env.emailHttpEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(env.emailApiKey ? { Authorization: `Bearer ${env.emailApiKey}` } : {}),
      },
      body: JSON.stringify({
        from: env.emailFrom,
        to: message.to,
        subject: message.subject,
        html: message.html,
        text: message.text,
        kind: message.kind,
        metadata: message.meta ?? {},
      }),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Email provider returned ${res.status}`);
    const data = (await res.json().catch(() => ({}))) as { id?: string };
    return { messageId: data.id };
  }
}

let cachedProvider: EmailProvider | null = null;

export function getEmailProvider(): EmailProvider {
  if (cachedProvider) return cachedProvider;
  switch (env.emailProvider) {
    case "http":
      cachedProvider = new HttpEmailProvider();
      break;
    case "console":
    default:
      cachedProvider = new ConsoleEmailProvider();
      break;
  }
  return cachedProvider;
}

export async function sendEmail(message: EmailMessage): Promise<{ messageId?: string; preview?: string }> {
  try {
    return await getEmailProvider().send(message);
  } catch (error) {
    console.error("Email delivery failed:", error);
    return {};
  }
}

export function textFromHtmlSafe(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<br\s*\/?>/g, "\n")
    .replace(/<\/p>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
