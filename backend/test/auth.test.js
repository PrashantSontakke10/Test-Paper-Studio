import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import {MongoMemoryServer} from 'mongodb-memory-server-core'
import {createApp} from '../src/app.js'
import {Institute,Session} from '../features/auth/auth.model.js'

const email = 'owner@example.org'
const password = 'example passphrase'
const registration = {email,password,confirm:password,instituteName:'Sample College',contactNumber:'9876543210',termsAccepted:'on'}
let link
const client = request(createApp({send:async(to,url)=>{link=new URL(url)}}))
const post = (path,data)=>client.post('/api/auth/'+path).set('Origin','http://localhost:3000').type('json').send(data)
const dashboard = cookie=>client.get('/api/auth/me').set('Cookie',cookie)
const login = async(remember='',pass=password)=>{
  const res = await post('login',{email,password:pass,remember}).expect(200,{redirect:'/dashboard'})
  const cookie = res.headers['set-cookie'][0]
  assert.match(cookie,/HttpOnly.*SameSite=Lax/)
  assert.equal(cookie.includes('Max-Age=2592000'),!!remember)
  return cookie.split(';')[0]
}

test('Public pages and access controls',async()=>{
  for(const path of ['login','register','terms','privacy','forgot']) await client.get('/'+path).expect(200)
  await client.post('/api/auth/register').type('json').send(registration).expect(403)
})

test('Institute lifecycle in isolated MongoDB',async t=>{
  const db = await MongoMemoryServer.create({binary:{version:'7.0.24'}})
  t.after(async()=>{await mongoose.disconnect();await db.stop()})
  await mongoose.connect(db.getUri())
  await Promise.all([Institute.init(),Session.init()])
  await client.get('/dashboard').expect(302).expect('Location','/login')
  await t.test('Reject invalid fields',async()=>{
    for(const bad of [{instituteName:' '},{termsAccepted:''},{email:'x'},{confirm:'wrong'},{contactNumber:'1111111111'},{password:''}]){
      await post('register',{...registration,...bad}).expect(400)
    }
    assert.equal(await Institute.countDocuments(),0)
  })
  await t.test('Registration, password hashing and unique email',async()=>{
    await post('register',registration).expect(200,/Institute registered/)
    const stored = await Institute.findOne({email}).select('+password')
    assert.ok(stored.termsAccepted && stored.termsAcceptedAt && stored.createdAt && stored.updatedAt)
    assert.equal(stored.contactNumber,registration.contactNumber)
    assert.ok(await bcrypt.compare(password,stored.password))
    await post('register',{...registration,email:email.toUpperCase()}).expect(409)
    await post('login',{email,password:'wrong password'}).expect(401)
  })
  await t.test('Dashboard, logout and expiry',async()=>{
    const cookie = await login()
    await client.get('/dashboard').set('Cookie',cookie).expect(200)
    await dashboard(cookie).expect(200,/Sample College/).expect('Cache-Control','no-store')
    await post('logout',{}).set('Cookie',cookie).expect(200,{redirect:'/login'})
    await dashboard(cookie).expect(401)
    const remembered = await login('on')
    await dashboard(remembered).expect(200)
    await Session.updateMany({},{expires:new Date(0)})
    await dashboard(remembered).expect(401)
  })
  await t.test('Reset once and invalidate existing sessions',async()=>{
    const cookie = await login()
    await post('forgot',{email}).expect(200)
    await client.get(link.pathname+link.search).expect(200)
    const data = {password:'replacement',confirm:'replacement',key:link.searchParams.get('key')}
    await post('reset',data).expect(200,/Password updated/)
    await post('reset',data).expect(400)
    await dashboard(cookie).expect(401)
    await dashboard(await login('',data.password)).expect(200)
  })
})