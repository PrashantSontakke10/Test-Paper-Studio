import {rateLimit} from 'express-rate-limit'
import {authController} from './auth.controller.js'
import {requireInstitute,sessionOptions} from '../../middleware/auth.middleware.js'

export function authRoutes(app,{origin,send,secure,index}){
  const options = sessionOptions(secure)
  const guard = requireInstitute(options.sid)
  const {submit,logout} = authController({...options,origin,send})
  app.get('/dashboard',guard,index)
  app.get('/api/auth/me',guard,(req,res)=>{
    const {instituteName,email,contactNumber} = req.institute
    res.json({instituteName,email,contactNumber})
  })
  app.post('/api/auth/logout',logout)
  const limit = rateLimit({windowMs:15*60000,limit:30,message:'Too many attempts. Please try again in 15 minutes.'})
  app.post(['/api/auth/login','/api/auth/register','/api/auth/forgot','/api/auth/reset'],limit,submit)
}
