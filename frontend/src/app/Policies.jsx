import React, {useState,useEffect} from 'react'

export default function Policies({page}){
  const [support,setSupport] = useState('')
  useEffect(()=>{
    fetch('/api/support').then(r=>r.json()).then(data=>setSupport(data.support)).catch(()=>{})
  },[])
  return <>
{page==='terms'?<>
<h3>Registration and responsibilities</h3>
<p>Register only if you are authorised to represent your institute. Provide accurate details, use an email you control and keep your information current. You are responsible for reviewing papers before distributing them.</p>
<h3>Acceptable use and security</h3>
<p>Use Test Paper Studio for lawful educational work. Do not disrupt the service, access other accounts or upload confidential student records. Keep your password private, log out on shared devices and report suspected misuse promptly.</p>
<h3>Intellectual property</h3>
<p>You retain your rights in your materials. Use questions, logos and images only when you have permission. Access to Test Paper Studio does not transfer ownership of the software or third-party content.</p>
<h3>Availability and account closure</h3>
<p>Maintenance and outages may interrupt access. Keep your own copies of important papers. We may suspend or close accounts for misuse or security concerns. Contact us to request closure or review a suspension.</p>
<h3>Changes</h3><p>We may update these terms here. Review them periodically and contact us if you have questions about changes.</p>
</>:<>
<h3>Registration and contact details</h3>
<p>We collect your institute name, email, Indian mobile number, password and time of acceptance. Your email identifies your account and receives password reset links when email delivery is configured. The mobile number is kept for account support. Registration does not send an SMS.</p>
<h3>Storage and protection</h3>
<p>MongoDB stores your profile, timestamps and a bcrypt password hash. We compare your password with that hash at login. The server stores hashes of session identifiers and password reset tokens. Keep your email and device secure.</p>
<h3>Cookies and retention</h3>
<p>The browser uses an HTTP-only cookie to sign you in. Sessions expire after eight hours, or 30 days with Remember me. Logout removes the current session. Reset links expire after 20 minutes. Expired reset hashes may remain until used or replaced.</p>
<h3>Sharing and other services</h3>
<p>We do not sell registration data. Hosting and database providers may process stored data. The email provider receives your address and reset message for delivery. The linked generator runs separately. We do not send it your account details.</p>
<h3>Deletion and removal</h3>
<p>To request account deletion or removal of stored information, contact us from your registered address with your institute name. We may need to verify your authority. Requests are handled manually. Never include your password.</p>
</>}
<h3>Contact</h3>
<p>{support?<>Email <a href={'mailto:'+support}>{support}</a>.</>:<>Contact <a href="https://wa.me/917972127910">Test Paper Studio support on WhatsApp</a> and include your registered email.</>}</p>

</>
}