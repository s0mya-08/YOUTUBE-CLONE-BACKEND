import express from 'express'
import cookieParser from 'cookie-parser' ;


import cors from 'cors' ;
//importing cors to handle CORS issues

const app=express() ;

import userRouter from './routes/user.router.js' 
//now declaring routes
app.use("/api/v1/users",userRouter)
app.use(cors({
    origin: process.env.CORS_ORIGIN  , // Adjust this to your frontend URL
    // this line Allows requests only from the specified frontend origin
    methods: ['GET', 'POST', 'PUT', 'DELETE'], // Specify allowed methods
    credentials: true, // Allow credentials if needed
}))
//.use is used for middleware and configuring the app

app.use(express.json({
    limit: '10mb' // Set a limit for the JSON payload size
})) ; //to parse the incoming request with JSON payloads

app.use(express.urlencoded({ extended: true }));
//Purpose: Parses incoming requests with application/x-www-form-urlencoded payloads (like HTML form submissions).
/* Example:
name=John&address[city]=Delhi

becomes:
{ name: 'John', address: { city: 'Delhi' } }
*/
app.use(express.static("public"))
//Purpose: Serves static files like images, CSS, JS, or HTML from the public folder.

app.use(cookieParser()) ;
//Purpose: Parses cookies attached to the client request object.




//https://localhost:5000/api/v1/users/register
//after we go to /api/v1/users , we will go to userRouter and /register will become a suffix to the path
export default app ;