import {randomBytes,createHash} from 'node:crypto'
export const token = ()=>randomBytes(32).toString('hex')
export const digest = value=>createHash('sha256').update(value).digest('hex')
