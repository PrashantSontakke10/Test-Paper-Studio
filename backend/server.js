import {connectDB} from './config/db.js'
import nodemailer from 'nodemailer'
import {createApp} from './src/app.js'

const {MONGODB_URI, SMTP_URL, MAIL_FROM, APP_URL, SUPPORT_EMAIL, PORT=3000} = process.env
const mail = SMTP_URL && MAIL_FROM && nodemailer.createTransport(SMTP_URL)
try {
  const app = createApp({
    origin:APP_URL, support:SUPPORT_EMAIL,
    send:mail && ((to,url)=>mail.sendMail({
      to, from:MAIL_FROM, subject:'Reset your Test Paper Studio password',
      text:'Visit this link within 20 minutes to choose a new password. Ignore this email if you did not request it.\n'+url
    }))
  })
  await connectDB(MONGODB_URI)
  const host = process.env.NODE_ENV==='production' ? undefined : '127.0.0.1'
  app.listen(Number(PORT),host,()=>console.log('Test Paper Studio listening on port',PORT))
} catch {
  console.error('Startup failed. Check APP_URL, SUPPORT_EMAIL, MongoDB configuration and database indexes.')
  process.exit(1)
}
