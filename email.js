
import fetch from 'node-fetch'

const RESEND_API = 'https://api.resend.com/emails'
const FROM = process.env.RESEND_FROM || 'no-reply@weaversarmsfc.com'
const API_KEY = process.env.RESEND_API_KEY

export async function sendReceipt({ to, name, team, amount, minutes, currency='GBP', playerName }){
  if(!API_KEY){
    console.warn('RESEND_API_KEY not set — skipping email')
    return
  }
  const subject = `⚽ ${team} — Match Fee Receipt`
  const html = `
  <div style="font-family: Inter, system-ui; color:#111; max-width:600px; padding:18px; border:1px solid #eee;">
    <div style="display:flex; align-items:center; gap:12px;">
      <div style="width:56px; height:56px; background:linear-gradient(180deg,var(--wa-red,#c8102e),#8b0000); border-radius:8px;"></div>
      <div>
        <h2 style="margin:0;color:#c8102e">Weavers Arms FC</h2>
        <div style="color:#666; font-size:0.9rem">Match Fee Receipt</div>
      </div>
    </div>
    <hr style="margin:12px 0" />
    <p>Hi ${name || playerName || 'Player'},</p>
    <p>Thanks for playing for <strong>${team}</strong>.</p>
    <p>We’ve received your payment of <strong>${formatCurrency(amount, currency)}</strong> for <strong>${minutes}</strong> minute(s).</p>
    <p style="margin-top:18px">— <em>Weavers Arms FC Management</em></p>
    <hr style="margin-top:18px" />
    <small style="color:#999">This is an automated receipt. If you have questions, contact your team admin.</small>
  </div>
  `.replace(/\n/g,'')
  try{
    const res = await fetch(RESEND_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        from: FROM,
        to: [to],
        subject,
        html
      })
    })
    if(!res.ok){
      const text = await res.text()
      console.error('Resend send failed', res.status, text)
    }else{
      console.log('Receipt sent to', to)
    }
  }catch(err){
    console.error('Resend error', err)
  }
}

function formatCurrency(cents, currency){
  try{
    const num = Number(cents) / 100
    return new Intl.NumberFormat('en-GB', { style:'currency', currency: currency || 'GBP' }).format(num)
  }catch(e){
    return (Number(cents)/100).toFixed(2)
  }
}
