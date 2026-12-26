import {Session,Institute} from '../features/auth/auth.model.js'
import {digest} from '../utils/generateTokens.js'

export function sessionOptions(secure){
  const cookie = {httpOnly:true,sameSite:'lax',secure,path:'/'}
  const name = secure?'__Host-paper':'paper'
  const sid = req=>digest(req.headers.cookie?.split(/;\s*/).find(c=>c.startsWith(name+'='))?.slice(name.length+1)||'')
  return {name,sid,cookie}
}

export function requireInstitute(sid){
  return async (req,res,next)=>{
    const session = await Session.findOne({_id:sid(req),expires:{$gt:new Date()}})
    const institute = session && await Institute.findOne({_id:session.institute,version:session.version})
    if(!institute) return req.path==='/dashboard'?res.redirect('/login'):res.sendStatus(401)
    req.institute = institute
    next()
  }
}
