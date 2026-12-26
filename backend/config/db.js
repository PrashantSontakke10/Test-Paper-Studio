import mongoose from 'mongoose'
import {Institute,Session} from '../features/auth/auth.model.js'

export async function connectDB(uri){
  await mongoose.connect(uri,{serverSelectionTimeoutMS:10000})
  await Promise.all([Institute.init(),Session.init()])
}
