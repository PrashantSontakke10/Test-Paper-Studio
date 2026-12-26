import bcrypt from 'bcryptjs'
import validator from 'validator'
import {Institute,Session} from './auth.model.js'
import {token,digest} from '../../utils/generateTokens.js'
const hour = 3600000
const dummy = bcrypt.hashSync(token(),12)

export function authController({origin,send,name,cookie,sid}){
  async function logout(req,res){
    await Session.deleteOne({_id:sid(req)})
    res.clearCookie(name,cookie).json({redirect:'/login'})
  }
  async function submit(req,res){
    const page = req.path.split('/').filter(Boolean).at(-1).toLowerCase()
    const b = req.body
    if(!b || Object.values(b).some(v=>typeof v!=='string')) return res.sendStatus(400)
    const email = b.email?.trim().toLowerCase()||''
    const instituteName = b.instituteName?.trim()
    const contactNumber = b.contactNumber?.trim().replace(/^\+91[ -]?/,'')
    const {password='',key=''} = b
    const fail = (error,status=400)=>res.status(status).json({error})
    const success = notice=>res.json({notice})
    if(page!=='reset' && !validator.isEmail(email)) return fail('Enter a valid email address.')
    if(page==='forgot'){
      if(!send) return fail('Password reset email is unavailable. Contact the platform administrator.',503)
      const code = token()
      const account = await Institute.findOneAndUpdate({email},{$set:{resetHash:digest(code),resetUntil:new Date(Date.now()+hour/3)}})
      if(account) Promise.resolve().then(()=>send(email,origin+'/reset?key='+code)).catch(()=>console.error('Reset email delivery failed'))
      return success('If that email is registered, look for a reset link valid for 20 minutes.')
    }
    if(page==='login'){
      const account = await Institute.findOne({email}).select('+password')
      const valid = await bcrypt.compare(password,account?.password||dummy)
      if(!account || !valid || Buffer.byteLength(password)>72) return fail('Incorrect email or password.',401)
      const id = token()
      const remember = b.remember==='on'
      const ttl = hour*(remember?720:8)
      await Session.deleteOne({_id:sid(req)})
      await Session.create({_id:digest(id),institute:account.id,version:account.version,expires:new Date(Date.now()+ttl)})
      return res.cookie(name,id,remember?{...cookie,maxAge:ttl}:cookie).json({redirect:'/dashboard'})
    }
    if(password.length<8 || Buffer.byteLength(password)>72 || !password.trim()) return fail('Use at least 8 characters and at most 72 UTF-8 bytes.')
    if(password!==b.confirm) return fail('The passwords do not match.')
    if(page==='reset'){
      if(!/^[a-f0-9]{64}$/.test(key)) return fail('Invalid link. Request another reset.')
      const hash = await bcrypt.hash(password,12)
      const account = await Institute.findOneAndUpdate({resetHash:digest(key),resetUntil:{$gt:new Date()}},
        {$set:{password:hash},$inc:{version:1},$unset:{resetHash:1,resetUntil:1}})
      if(!account) return fail('This link expired or was already used. Request another reset.')
      return success('Password updated. Sign in again.')
    }
    if(!instituteName || instituteName.length>120) return fail('Enter an institute name up to 120 characters.')
    if(!/^[6-9]\d{9}$/.test(contactNumber)) return fail('Enter a valid 10-digit Indian mobile number.')
    if(b.termsAccepted!=='on') return fail('Accept the terms and privacy policy to register.')
    try {
      await Institute.create({email,instituteName,contactNumber,password:await bcrypt.hash(password,12),termsAccepted:true,termsAcceptedAt:new Date()})
    } catch(e){
      if(e.code===11000) return fail('This email is already registered. Sign in or reset your password.',409)
      throw e
    }
    success('Institute registered. Sign in to open your dashboard.')
  }
  return {submit,logout}
}
