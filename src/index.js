//require('dotenv').config({path:'./env'})
import dotenv from 'dotenv' ;
dotenv.config({
    path: './.env' 
})
import connectDB from './db/index2.js';
import app from './app.js';

//an asynchronous func returns a promise therefore we can use .then() and catch() to handle the promise

connectDB().then(()=>{
    app.listen(process.env.PORT || 8000 , ()=>{
        console.log(`server is running on port ${process.env.PORT || 8000}`)
    })
}).catch((error)=>{
    console.error("database connection failed ",error)
})

/*
APPROACH 1 :
// ()() is an IIFE function which is used to immediately execute a func
 ( async ()=>{
    try {
       await mongoose.connect(`${process.env.DATABASE_URL}/${DB_NAME}`)
       //a listener can be added using express 
       app.on("error" , (error)=>{
        console.log(error) ;
        throw error ;
       })
    } catch (error) {
        console.log("error is :" , error) ;
    }
})()


*/