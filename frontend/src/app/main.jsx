import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import AuthForm from './AuthForm'
import Policies from './Policies'
import {auth} from '../services/auth'
import {titles} from '../constants/pages'
import campus from '../../assets/campus.svg'
import '../global.css'

const page = location.pathname.split('/')[1].toLowerCase()
const legal = ['terms','privacy'].includes(page)
const dashboard = page==='dashboard'
document.title = titles[page]+' | Test Paper Studio'

function App(){
  const [institute,setInstitute] = useState()
  const [error,setError] = useState('')
  useEffect(()=>{
    if(dashboard) auth('me').then(setInstitute).catch(e=>setError(e.message))
  },[])
  async function logout(){
    try{
      await auth('logout',{})
      location.replace('/login')
    }catch(e){setError(e.message)}
  }
  return <>
    <header><a className="brand" href="/"><span aria-hidden="true" className="mark"/>Test Paper Studio</a>
      <nav>{dashboard?<button className="outline" onClick={logout}>Log out</button>:
        page==='login'?<><span>New to Test Paper Studio?</span><a className="outline" href="/register">Register<span className="suffix"> Institute</span></a></>:
        <a className="outline" href="/login">Sign in</a>}</nav>
    </header>
    <main className={legal?'legal':page}>
      {!legal && <aside><small>QUESTION PAPER GENERATOR</small>
        <h2>More time<br/>for <em>teaching.</em></h2>
        <p>Prepare question papers for your institute in one dedicated workspace.</p>
        <img className="campus" src={campus} alt=""/>
      </aside>}
      <section>
        <small>{legal?'TEST PAPER STUDIO':dashboard?'INSTITUTE DASHBOARD':'INSTITUTE ACCESS'}</small>
        <h1>{institute?.instituteName||titles[page]}</h1>
        {error && <p className="error" role="alert">{error}</p>}
        {legal?<Policies page={page}/>:dashboard?institute && <>
          <p>{institute.email} &middot; +91 {institute.contactNumber}</p>
          <h3>Question paper generator</h3>
          <p>The existing generator opens in a new tab and may require a separate sign-in.</p>
          <a className="primary" target="_blank" rel="noopener noreferrer" href="https://question-paper-generator-ded44.web.app/testpaper.html">Open generator &nearr;</a>
        </>:<AuthForm page={page}/>}
      </section>
    </main>
    <footer><span>Test Paper Studio</span><nav><a href="/terms">Terms &amp; Conditions</a><a href="/privacy">Privacy Policy</a></nav></footer>
  </>
}
createRoot(document.getElementById('root')).render(<App/>)