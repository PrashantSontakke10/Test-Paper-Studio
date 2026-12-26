import React,{useState} from 'react'
import Password from '../components/Password'
import {actions,prompts} from '../constants/pages'
import {auth} from '../services/auth'

export default function AuthForm({page}){
  const login = page==='login', register = page==='register'
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [notice] = useState(()=>{
    const message = sessionStorage.getItem('notice')
    sessionStorage.removeItem('notice')
    return message
  })
  async function submit(event){
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    if(fields.confirm && fields.confirm!==fields.password) return setError('Passwords must match.')
    if(page==='reset') fields.key = new URLSearchParams(location.search).get('key')
    setBusy(true)
    try {
      const result = await auth(page,fields)
      if(result.notice) sessionStorage.setItem('notice',result.notice)
      location.replace(result.redirect || '/login')
    } catch(e){
      setError(e.message)
      setBusy(false)
    }
  }
  return <>
    <p role="alert" className={error?'error':notice?'notice':''}>{error||notice||prompts[page]}</p>
    <form method="post" onSubmit={submit}>
      {register && <label>Institute name<input name="instituteName" autoComplete="organization" required maxLength={120}/></label>}
      {page!=='reset' && <label>Email address<input name="email" type="email" autoCapitalize="none" spellCheck={false} required maxLength={254} autoComplete="email" placeholder="name@institute.edu"/></label>}
      {register && <label>Contact number<span className="mobile">+91
        <input name="contactNumber" type="tel" inputMode="numeric" title="Enter a 10-digit mobile number starting with 6, 7, 8 or 9" autoComplete="tel-national" pattern="[6-9][0-9]{9}" maxLength={10} required placeholder="10-digit mobile number"/>
      </span></label>}
      {page!=='forgot' && <Password name="password" login={login}/>}
      {(register || page==='reset') && <Password name="confirm"/>}
      {register && <label className="check"><input type="checkbox" name="termsAccepted" required/>
        <span>I agree to the <a target="_blank" href="/terms">Terms &amp; Conditions</a> and <a target="_blank" href="/privacy">Privacy Policy</a>.</span></label>}
      {login && <div className="row"><label className="check"><input type="checkbox" name="remember"/>Remember me</label><a href="/forgot">Forgot password?</a></div>}
      <button disabled={busy} className="primary">{busy?'Please wait...':actions[page]} &nbsp; &rarr;</button>
    </form>
    {page==='reset' && <a href="/forgot">Request another link</a>}
  </>
}