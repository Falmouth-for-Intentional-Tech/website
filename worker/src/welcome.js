/**
 * Welcome email sent through Resend (https://resend.com) after someone signs up.
 *
 * Edit the wording in welcomeEmail() below, then redeploy the Worker (npx wrangler deploy).
 * {first} in the text is the person's first name from the sign-up form.
 *
 * Environment:
 *   RESEND_API_KEY    secret  (npx wrangler secret put RESEND_API_KEY). No key = no welcome email.
 *   WELCOME_FROM      var     e.g. "Falmouth for Intentional Tech <hello@falmouthfit.org>"
 *   WELCOME_REPLY_TO  var     optional, where replies go, e.g. "hello@falmouthfit.org"
 */

const RESEND_URL = 'https://api.resend.com/emails';
const SITE = 'https://falmouthfit.org';

export function welcomeEmail(first) {
  const subject = 'Welcome to Falmouth for Intentional Tech';

  const text = `Hi ${first},

We're so happy you're here!

We're Falmouth for Intentional Tech (${SITE}), a chapter of Turning Life On (https://www.turninglifeon.org), a Massachusetts-based coalition of parent-led groups. We're working to help families build healthier relationships with technology in our community and schools.

Our local group is just getting started. Right now, we're focused on growing our Falmouth community, connecting parents and families who care about this issue, and deciding together what our first local efforts should look like.

What to expect from us:
- Occasional emails about meetings, events and news. These come through Four Norms, the free website we use to keep our list, so keep an eye out for them.
- A heads-up when there's a letter to sign or a meeting where showing up would help.

The best thing you can do right now is help us grow. If you know other Falmouth parents, caregivers, educators, or community members who might be interested, please forward this email or send them to ${SITE}/join/. The more people we bring together, the more we can accomplish locally.

Questions or ideas? Just reply to this email. It comes straight to us.

Thanks for being part of it!

Falmouth for Intentional Tech
${SITE}
`;

  const name = escapeHtml(first);
  const link = (href, label) => `<a href="${href}" style="color:#c4141c">${label}</a>`;
  const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.55;color:#2c3e57;max-width:560px">
<p>Hi ${name},</p>
<p>We're so happy you're here!</p>
<p>We're ${link(SITE + '/', 'Falmouth for Intentional Tech')}, a chapter of ${link('https://www.turninglifeon.org/', 'Turning Life On')}, a Massachusetts-based coalition of parent-led groups. We're working to help families build healthier relationships with technology in our community and schools.</p>
<p>Our local group is just getting started. Right now, we're focused on growing our Falmouth community, connecting parents and families who care about this issue, and deciding together what our first local efforts should look like.</p>
<p><strong>What to expect from us:</strong></p>
<ul>
<li>Occasional emails about meetings, events and news. These come through Four Norms, the free website we use to keep our list, so keep an eye out for them.</li>
<li>A heads-up when there's a letter to sign or a meeting where showing up would help.</li>
</ul>
<p>The best thing you can do right now is help us grow. If you know other Falmouth parents, caregivers, educators, or community members who might be interested, please forward this email or send them to ${link(SITE + '/join/', 'falmouthfit.org/join')}. The more people we bring together, the more we can accomplish locally.</p>
<p>Questions or ideas? Just reply to this email. It comes straight to us.</p>
<p>Thanks for being part of it!</p>
<p>Falmouth for Intentional Tech<br>${link(SITE + '/', 'falmouthfit.org')}</p>
</div>`;

  return { subject, text, html };
}

/**
 * Sends the welcome email. Never throws: a failed welcome email must not affect the sign-up.
 * Logs only Resend's status, never the name or email.
 */
export async function sendWelcome(env, { first, email }) {
  if (!env.RESEND_API_KEY || !env.WELCOME_FROM) return;
  try {
    const { subject, text, html } = welcomeEmail(first);
    const msg = { from: env.WELCOME_FROM, to: [email], subject, text, html };
    if (env.WELCOME_REPLY_TO) msg.reply_to = env.WELCOME_REPLY_TO;
    const res = await fetch(RESEND_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(msg),
    });
    if (res.ok) {
      console.log('Welcome email sent', res.status);
    } else {
      // Resend's error message helps diagnose setup problems; strip any email addresses from it.
      const body = (await res.text()).replace(/[^\s"'<>(),]+@[^\s"'<>(),]+/g, '[email]');
      console.error('Welcome email failed', res.status, body.slice(0, 300));
    }
  } catch (err) {
    console.error('Welcome email error', String(err));
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
