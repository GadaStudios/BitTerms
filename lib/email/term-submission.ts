import type { Resend } from "resend";

/** Fields the studio reviewer needs, all HTML-escaped. */
type TermSubmissionMailInput = {
  name: string;
  definition: string;
  technicalDefinition: string;
  author: string;
  language: string;
  studioUrl: string;
  illustration: boolean;
  receivedAt: string;
};

export const TERM_SUBMISSION_FROM = process.env.RESEND_FROM ?? "onboarding@resend.dev";
export const TERM_SUBMISSION_TO = process.env.SUBMISSION_NOTIFY_EMAIL ?? "thelastofinusa@gmail.com";

/** Escapes text for safe placement inside an email body (HTML context). */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function termSubmissionHtml(input: TermSubmissionMailInput): string {
  const { name, definition, technicalDefinition, author, language, studioUrl, illustration, receivedAt } = input;

  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <title>New Term Submission - BitTerms</title>
  <style>
    @media only screen and (max-width: 600px) {
      .container { width: 100% !important; padding: 10px !important; }
      .content-box { padding: 15px !important; }
    }
    body, table, td, p, h1, h2, h3, a {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif !important;
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f6f9fc; font-family: 'Inter', Helvetica, Arial, sans-serif; color: #333;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%">
    <tr>
      <td align="center" style="padding: 40px 0;">
        <table class="container" border="0" cellpadding="0" cellspacing="0" width="600" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <tr>
            <td style="background-color: #f7931b; padding: 30px; text-align: left;">
              <img src="https://bitterms.com/svg/logo-white.svg" alt="BitTerms" style="width: 100%; max-width: 150px; height: auto; display: block;">
            </td>
          </tr>
          <tr>
            <td class="content-box" style="padding: 40px; padding-top: 20px; text-align: left;">
              <p style="font-size: 16px; line-height: 24px; margin-bottom: 25px; text-align: left; font-weight: 400;">
                New Term Submission<br />
                A new entry has been submitted, and it is awaiting your approval.
              </p>
              <div style="background-color: #fff9f2; border-left: 4px solid #f7931b; padding: 20px; margin-bottom: 30px; text-align: left;">
                <span style="text-transform: uppercase; font-size: 12px; font-weight: 700; color: #f7931b; letter-spacing: 0.05em;">Term Name</span>
                <h2 style="margin: 5px 0 0 0; color: #111827; font-size: 22px; font-weight: 600;">${escapeHtml(name)}</h2>
              </div>
              <div style="margin-bottom: 25px; text-align: left;">
                <h3 style="font-size: 14px; color: #f7931b; margin-bottom: 8px; font-weight: 600;">💡 Simple Definition</h3>
                <p style="font-size: 15px; font-style: italic; color: #4b5563; margin: 0; padding-left: 10px; border-left: 2px solid #e5e7eb; text-align: left;">${escapeHtml(definition)}</p>
              </div>
              <div style="margin-bottom: 30px; text-align: left;">
                <h3 style="font-size: 14px; color: #f7931b; margin-bottom: 8px; font-weight: 600;">🛠️ Technical Definition</h3>
                <p style="font-size: 15px; color: #4b5563; margin: 0; padding-left: 10px; border-left: 2px solid #e5e7eb; text-align: left;">${escapeHtml(technicalDefinition)}</p>
              </div>
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="border-top: 1px solid #edf2f7; padding-top: 20px; margin-bottom: 30px;">
                <tr>
                  <td align="left">
                    <p style="font-size: 13px; color: #718096; margin: 5px 0;"><strong>Datetime:</strong> ${escapeHtml(receivedAt)}</p>
                    <p style="font-size: 13px; color: #718096; margin: 5px 0;"><strong>Submitted By:</strong> ${escapeHtml(author) || "Anonymous"}</p>
                    <p style="font-size: 13px; color: #718096; margin: 5px 0;"><strong>Language:</strong> ${escapeHtml(language)}</p>
                    <p style="font-size: 13px; color: #718096; margin: 5px 0;"><strong>Illustration:</strong> ${illustration ? "Available ✅" : "Not Available ❌"}</p>
                  </td>
                </tr>
              </table>
              <div style="text-align: left;">
                <a href="${studioUrl}" target="_blank" style="display:inline-block;padding:13px 20px;background-color:#f7931b;color:#ffffff;text-decoration:none;font-size:14px;border-radius:300px">
                  Review on BitTerms Studio
                </a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 40px 40px 40px; text-align: left;">
              <p style="font-size: 12px; color: #9ca3af; margin: 0; font-weight: 400;">
                This is an automated notification from the <strong>BitTerms</strong> Knowledge Management System.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export type SendTermSubmissionEmail = (
  resend: Resend,
  input: TermSubmissionMailInput,
) => Promise<{ success: boolean; error?: string }>;

export async function sendTermSubmissionEmail(
  resend: Resend,
  input: TermSubmissionMailInput,
): Promise<{ success: boolean; error?: string }> {
  try {
    await resend.emails.send({
      from: TERM_SUBMISSION_FROM,
      to: TERM_SUBMISSION_TO,
      subject: `New Term Submission to BitTerms – ${escapeHtml(input.name)}`,
      html: termSubmissionHtml(input),
    });
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to send email",
    };
  }
}
