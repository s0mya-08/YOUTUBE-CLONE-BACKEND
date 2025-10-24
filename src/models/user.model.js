import mongoose, { Schema } from 'mongoose';

import bcrypt from 'bcrypt';
//bcrypt is a password-hashing library used to securely store user passwords in databases. 
// It’s a one-way encryption algorithm — meaning once a password is hashed, you can’t reverse it back to plain text.
// mainly used for hashing passwords before storing them and for verifying passwords during user authentication.

import jwt from 'jsonwebtoken'; 
//jwt is a library used to create and verify JSON Web Tokens — a secure way to handle authentication and authorization in web applications.
const userSchema= new Schema({
    userName:{
        type: String , 
        required : true , 
        unique : true  , 
        trim: true , // removes spaces  present at starting and end 
        index: true , //optimized for searching 
        lowercase:true 
    },
     email:{
        type: String , 
        required : true ,
        unique : true  , 
        trim: true , 
        lowercase:true 
    },
    fullName:{
        type:String , 
        required : true , 
        trim : true 
    },
    avatar:{
        type : String , // is imported from cloudinary url
        required : true ,
    },
    coverImage:{
        type:String //same like avatar
    },
    watchHistory:[
        {
            type:Schema.Types.ObjectId ,
            ref: 'Video' // reference to the Video model
        }
    ],
    password:{
        type:String , //exact password is not stored as they arent safe incase database is leaked
        // rather encrypted stings of password are stored  so that only authorized parties can read it.
        required : [true , "password is necessary"]  
    },
    refreshtoken:{
        type:String //gpt
    }


},{timestamps:true})

//using preHook 
//can be run just before saving the document to the database

userSchema.pre("save", async function(next) {
   if(this.isModified("password"))this.password=bcrypt.hash(this.password,10) //ensures that this doesnt run everytime data is uploaded
   next() ;
})

userSchema.methods.isPasswordCorrect= async function(enteredpassword){
    return await bcrypt.compare(enteredpassword, this.password) ; // entered password is the plain text entered by the user
    // this.password is the hashed password stored in database
}
//this function compares the password and returns a boolean value .

userSchema.methods.generateAccessToken= function(){
   return jwt.sign(
        {
            _id:this._id, 
            userName:this.userName,
            email:this.email,
            fullName:this.fullName,
        },//payload given to the token
        // this payload is used to identify the user and can be used to fetch user details later
        process.env.ACCESS_TOKEN_SECRET,

        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY 
        }
    
    )
    
}

userSchema.methods.generateRefreshToken= function(){
     return jwt.sign(
        {
            _id:this._id, 
        },//payload given to the token
        // this payload is used to identify the user and can be used to fetch user details later
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY 
        }
    )
}


export const User=mongoose.model("User",userSchema) ;