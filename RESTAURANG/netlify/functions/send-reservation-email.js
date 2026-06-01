/* Netlify Function (email via AWS SES)
   Route: /.netlify/functions/send-reservation-email

   IMPORTANT:
   - This file is valid JS (CommonJS-style module exports).
   - Your Netlify Function runtime will compile it.

   Setup:
   - Netlify env var: SOURCE_EMAIL=jboy35748@gmail.com
   - AWS creds + region configured for SES access.
*/

const { SESClient, SendEmailCommand } = require("@aws-sdk/client-ses");

const ses = new SESClient({});

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "<")
    .replaceAll(">", ">")
    .replaceAll('"', """)
    .replaceAll("'", "&#039;");
}

exports.handler = async (event) => {
  try {
    const raw = event.body || "{}";
    const body = typeof raw === "string" ? JSON.parse(raw) : raw;

    const to = body?.to;
    const businessEmail = body?.business?.email;
    const businessPhone = body?.business?.phone;
    const r = body?.reservation || {};

    const name = r?.name;
    const phone = r?.phone;
    const date = r?.date;
    const time = r?.time;

    if (!to) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: "Missing 'to'" })
      };
    }

    const subject = `Reservation received — ${name || "Nkemdirim"}`;

    const text =
      `Hello ${to},\n\n` +
      `We received your reservation request.\n\n` +
      `Name: ${name}\n` +
      `Phone: ${phone}\n` +
      `Date: ${date}\n` +
      `Time: ${time}\n\n` +
      `Restaurant: Nkemdirim\n` +
      `Phone: ${businessPhone || ""}\n` +
      `Email: ${businessEmail || ""}\n\n` +
      `Thank you!`;

    const html =
      `<p>Hello,</p>` +
      `<p>We received your reservation request.</p>` +
      `<ul>` +
      `<li><b>Name:</b> ${escapeHtml(name)}</li>` +
      `<li><b>Phone:</b> ${escapeHtml(phone)}</li>` +
      `<li><b>Date:</b> ${escapeHtml(date)}</li>` +
      `<li><b>Time:</b> ${escapeHtml(time)}</li>` +
      `</ul>` +
      `<p>Restaurant: <b>Nkemdirim</b><br/>Phone: ${escapeHtml(
        businessPhone || ""
      )}<br/>Email: ${escapeHtml(businessEmail || "")}</p>` +
      `<p>Thank you!</p>`;

    const source =
      process.env.SOURCE_EMAIL || businessEmail || "jboy35748@gmail.com";

    const cmd = new SendEmailCommand({
      Destination: { ToAddresses: [to] },
      Source: source,
      Message: {
        Subject: { Data: subject },
        Body: {
          Text: { Data: text },
          Html: { Data: html }
        }
      }
    });

    await ses.send(cmd);

    return {
      statusCode: 200,
      body: JSON.stringify({ ok: true })
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ ok: false, error: String(err?.message || err) })
    };
  }
};

