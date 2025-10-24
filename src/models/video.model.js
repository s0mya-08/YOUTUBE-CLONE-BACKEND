import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2"
// It's used to perform advanced data processing like filtering, grouping, joining, sorting, calculating, projecting, and transforming documents.


const videoSchema= new Schema({
    videofile:{
        type:String ,//cloudinary url 
        required:true
    },
    thumbnail:{
        type:String ,//cloudinary url 
        required:true
    },
    duration:{
        type:String ,//cloudinary url 
        required:true
    },
    views:{
        type:Number , 
        default:0 
    },
    isPublished:{
        type:Boolean ,
        default:true 
    },
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User" 
    }


},{timestamps:true})

videoSchema.plugin(mongooseAggregatePaginate) ;

export const Video= mongoose.model("Video",videoSchema)