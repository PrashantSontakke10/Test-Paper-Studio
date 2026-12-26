// Local development only. Keep the data directory across restarts.
import {MongoMemoryServer} from 'mongodb-memory-server-core'
import {mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'

if (process.env.NODE_ENV === 'production' || process.env.MONGODB_URI) {
  throw Error('Use npm start with a configured database.')
}
const dbPath = resolve('.cache/local-db')
await mkdir(dbPath,{recursive:true})
const db = await MongoMemoryServer.create({
  binary:{version:'7.0.24'},
  instance:{dbPath,ip:'127.0.0.1',storageEngine:'wiredTiger'}
})
process.env.MONGODB_URI = db.getUri('papers')
process.env.APP_URL = 'http://localhost:3000'
process.env.PORT = '3000'

for (const signal of ['SIGINT','SIGTERM']) process.once(signal,async()=>{
  await db.stop({doCleanup:false})
  process.exit()
})
await import('../server.js')