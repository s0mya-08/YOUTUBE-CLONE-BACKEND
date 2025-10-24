import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";
console.log(`${process.env.URL}/${DB_NAME}`);
const connectDB= async ()=>{
    try {
        await mongoose.connect(`${process.env.URL}/${DB_NAME}`)
        console.log("DATABASE CONNECTED , HOST CAN BE PRINTED BY PUTTING THE CONNECT STATEMENT IN A CONSTANT .connection.host")
    } catch (error) {
        console.log(error) ;
        process.exit(1); // Exit with error code
    }
}
export default connectDB ;
