import mongoose from 'mongoose'
const {Schema, model} = mongoose
const requiredText = {type:String, required:true, trim:true}

export const Institute = model('Institute', new Schema({
  instituteName: {...requiredText,maxLength:120},
  email: {...requiredText, lowercase:true, unique:true},
  password: {...requiredText, select:false},
  contactNumber: {...requiredText, match:/^[6-9]\d{9}$/},
  termsAccepted: {type:Boolean, required:true, validate:v=>v===true},
  termsAcceptedAt: {type:Date, required:true},
  version: {type:Number, default:0},
  resetHash: {type:String, select:false},
  resetUntil: Date
}, {timestamps:true}))

export const Session = model('Session', new Schema({
  _id:String,
  institute: {type:Schema.Types.ObjectId, ref:'Institute', required:true},
  version:Number,
  expires: {type:Date,expires:0,required:true}
}))
