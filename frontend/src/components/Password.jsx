import React,{useState} from 'react'

export default function Password({name,login}){
  const [visible,toggle] = useState(false)
  return <div>
    <label htmlFor={name}>{name==='confirm'?'Confirm password':'Password'}</label>
    <div className="pass">
      <input name={name} id={name} type={visible?'text':'password'} required
        autoComplete={login?'current-password':'new-password'} minLength={8} maxLength={72}
        placeholder={login?'Enter password':'8+ characters'}/>
      <button type="button" aria-controls={name} onClick={()=>toggle(!visible)}>{visible?'Hide':'Show'}</button>
    </div>
  </div>
}