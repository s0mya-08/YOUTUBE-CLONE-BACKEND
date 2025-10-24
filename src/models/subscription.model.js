import { Schema } from "mongoose";
import mongoose from "mongoose";

const subscriptionSchema = new Schema({
    subscriber:{
        type: Schema.Types.ObjectId,
        ref: 'User', // the subscriber is a User
    },
    channel:{
        type: Schema.Types.ObjectId,
        ref: 'User',
    },
   
},{timestamps:true});

export const Subscription = mongoose.model("Subscription", subscriptionSchema);