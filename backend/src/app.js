import express from 'express'
import helmet from 'helmet'
import validator from 'validator'
import {resolve} from 'node:path'
import {authRoutes} from '../features/auth/auth.routes.js'

const pages = ['login','register','forgot','reset','terms','privacy']
export function createApp({origin='http://localhost:3000',support,send}={}) {
  const secure = origin.startsWith('https://')
  if(new URL(origin).origin!==origin || (!secure && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
    || (support && !validator.isEmail(support)) || (process.env.NODE_ENV==='production' && (!secure || !support))) throw Error('Invalid configuration')
  const app = express()
  const dist = resolve(import.meta.dirname,'../../frontend/dist')
  const index = (req,res)=>res.sendFile(resolve(dist,'index.html'))
  app.use(helmet({strictTransportSecurity:secure,contentSecurityPolicy:{directives:{
    'upgrade-insecure-requests':secure?[]:null,'form-action':["'self'"]
  }}}))
  app.use(express.static(dist,{index:false}))
  app.use((req,res,next)=>{
    res.set('Cache-Control','no-store')
    if(req.method==='POST' && (req.get('origin')!==origin || !req.is('application/json'))) return res.sendStatus(403)
    next()
  })
  app.use(express.json({limit:'8kb'}))
  app.get('/',(req,res)=>res.redirect('/login'))
  for(const page of pages) app.get('/'+page,(req,res)=>{
    const key = req.query.key
    if(page==='reset' && !(typeof key==='string' && /^[a-f0-9]{64}$/.test(key))) return res.redirect('/forgot')
    index(req,res)
  })
  app.get('/api/support',(req,res)=>res.json({support:support||''}))
  authRoutes(app,{origin,send,secure,index})
  app.use((err,req,res,next)=>{
    if(err.status===413 || err.status===400) return res.status(err.status).send('Invalid or oversized form.')
    res.status(503).send('Service unavailable. Please try again later.')
  })
  return app
}