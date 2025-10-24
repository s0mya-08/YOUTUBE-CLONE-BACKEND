import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError.js";
import jwt from "jsonwebtoken";
import {User} from "../models/User.js"; // Assuming you have a User model defined
export const verifyJWT = asyncHandler(async (req, res, next) => {
   try {
     const token = req.cookies.accessToken || req.header("Authorization")?.replace("Bearer ", ""); 
     if(!token) {
         throw new ApiError(401, "Unauthorized request");
     }

     //If the token is valid: It returns the decoded payload
     const decodedToken= jwt.verify(token, process.env.ACCESS_TOKEN_SECRET) 
     
     const user = await User.findById(decodedToken?._id).select("-password -refreshToken")
     if(!user) {
         throw new ApiError(404, "invalid access token");
     }
     req.user = user; 
     //Attaches the user info to req.user, so any route/controller after this middleware knows who is logged in.
     next(); // Call the next middleware or route handler
     
   } catch (error) {
     throw new ApiError(401, error?.message || "invalid access token bold");
   }
})