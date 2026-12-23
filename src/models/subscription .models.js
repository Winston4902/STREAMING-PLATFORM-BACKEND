import { Timestamp } from 'mongodb'
import mongoose,{Schema} from 'mongoose'

const subscriptionSchema = new Schema({
    subscriber:{
        type:Schema.Types.ObjectId,// the one subscribing
        ref:"User"
    },
    channel:{
        type:Schema.Types.ObjectId,
        ref:"User"
    },
},{timestamps:true}
)

const subscription = mongoose.model('subscription',subscriptionSchema)