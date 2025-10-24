import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import {ApiResponse} from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const generateAccessAndRefreshToken = async (userId) => {
    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        user.refreshToken = refreshToken;
        //Saves the refresh token to the user document.
        await user.save({validateBeforeSave: false});

        return { accessToken, refreshToken };
    } catch (error) {
        throw new ApiError(500, "Error generating tokens"); 

    }
}

const registerUser=asyncHandler(async (req,res)=>{

    // get user details from frontend
    //validate the user details -non empty, valid email, password length, etc.
    // check id user already exists in database: username ,email
    // check for images , check for avatar image
    // upload images to cloudinary
    // create user object - create entry in db
    // remove password and refresh token filed from response
    // check for user cration
    // return response 

    //step1
    
    const{ fullName, email, userName, password} = req.body;
    console.log("User details received:", {userName, email, fullName, password});

    //step2
    if([fullName, userName, email, password].some((field) => field?.trim()==="")){
        throw new ApiError(400, "All fields are required");
        // .some  is an array method that checks if any item in the array passes the given callback function written in it.
        //trim() removes leading/trailing spaces.
        // so field?.trim() === "" Checks if the field is empty, null, or just spaces.
        //if any filed is empty or missing , new apierror is thrown ..
        //write this or validation for each field can be done sepearately
        //many more validations can be added here
    }

    //step3
    const existedUser=await User.findOne({
        $or:[{ userName },{ email }]
        //$or is a MongoDB logical operator.
        //It takes an array of conditions and returns documents that match at least one of them.
    })
    // .findOne is a Mongoose method used to find a single document in the MongoDB collection that matches the given condition , it returns the fist match it finds

    if(existedUser){
        throw new ApiError(409, "User already exists with this username or email");
    }


    //step4
    const avatarLocalPath = req.files?.avatar[0]?.path


    const coverImageLocalPath= req.files?.coverImage[0]?.path
    // [0] accesses the first uploaded file in that array.
    // ? means optional chaining, it checks if req.files and req.files.avatar exist before trying to access the path property.

    if(!avatarLocalPath){
        throw new ApiError(400, "Avatar image is required");
    }

    //step5
    const avatar= await uploadOnCloudinary(avatarLocalPath)
    const coverImage= await uploadOnCloudinary(coverImageLocalPath)

        console.log("Avatar Cloudinary response:", avatar);
    if(!avatar){
        throw new ApiError(500, "Failed to upload avatar image");
    }
    if(!coverImage){
        throw new ApiError(500, "Failed to upload cover image");
    }
    //step6
    const user= await User.create({
        fullName,
        avatar: avatar.url, // we need to store the url only , not the whole response object
        coverImage: coverImage?.url || "",
        userName: userName , // to ensure that username is always in lowercase
        email,
        password
    })
    //User.create() is a Mongoose method that creates a new document in the User collection.

    //step7
    const createdUser = await User.findById(user._id).select("-password -refreshtoken");
    //if user is successfully created, mongodb will add an entry of _id with every user document
    // .select("-password -refreshtoken") is used to exclude the password and refreshtoken fields from the response.
    // we use this .select only to remove particular fields 

    if(!createdUser){
        throw new ApiError(500, "User creation failed ");
    }

    return res.status(201).json(
        new ApiResponse(200 , createdUser , "User registered successfully")
        // we couldhv normally written createdUser in .json but 
        // we are following a good practice and writing it in terms of ApiResponse
    )

})

const loginUser = asyncHandler(async (req,res)=>{
    // steps: 
    // take data from req.body
    // username or email 
    // find the user 
    // check for password
    // generate access and refresh token 
    // send access token using secured cookies 

    const {email , userName , password} = req.body 

    if(!userName || !email) {
        throw  new ApiError(400 , "userName or email is required")
    }

    const user = await User.findOne({
        $or:[{userName}, {email}]
    })

    if(!user){
        throw new ApiError(404 , "user not found ") ;
    }

    const isPasswordValid = await user.isPasswordCorrect(password);

    if(!isPasswordValid){
        throw new ApiError(401 , "Invalid password");
    }

    // generate access and refresh token

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id);

    const loggedInUser = await User.findById(user._id).select("-password -refreshToken");
    //Fetches the user again but excludes sensitive fields like password and refresh token from the response.
    const options={
        httpOnly: true, // makes the cookie inaccessible to JavaScript's Document.cookie API
        secure:true 
    }
    //httpOnly: makes cookie inaccessible via JS (defends against XSS).

    return res.status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(200,{
            user: loggedInUser,
            accessToken,
            refreshToken
        }, "User logged in successfully")
    );
    // syntax: res.cookie(name, value, [options])
});

const logoutUser= asyncHandler(async (req, res) => {
    // steps:
    // clear the cookies
    // update the user in db to remove refresh token
    await User.findByIdAndUpdate(
        req.user._id , 
        {
            $set: { refreshToken: undefined}
        }
    )
    const options = {
        httpOnly: true,
        secure: true,
    };

    return res
        .status(200)
        .clearCookie("accessToken",  options) // Clear access token cookie
        .clearCookie("refreshToken",  options) // Clear refresh token cookie
        // syntax:res.clearCookie(name, [options])
        .json(new ApiResponse(200, null, "User logged out successfully"));
})

const refreshAccessToken=asyncHandler(async (req,res)=>{
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken || req.header("Authorization")?.replace("Bearer ", "");
    //Checks for the refresh token in cookies, request body, or Authorization header.

    if(!incomingRefreshToken){
        throw new ApiError(401, "new Refresh token is required");
    }
    const decodedToken= jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)
    //✅ jwt.verify() is what ensures:
     //The token was created by your server
     //It was signed with your secret
     //It hasn’t been modified or expired

    const user= await User.findById(decodedToken?._id).select("-password -refreshToken");
    //getting the user from the database using the decoded token's _id.

    if(!user){
        throw new ApiError(404, "Invalid refresh token");
    } 
    //now we have the user, we can check if the incoming refresh token matches the one stored in the database.

    if(incomingRefreshToken !== user.refreshToken){
        throw new ApiError(401, "refresh token mismatch");
    }

    const options = {
        httpOnly: true,
        secure: true,
    };

    const {accessToken, newRefreshToken} = await generateAccessAndRefreshToken(user._id)

    return res.
    status(200)
    .cookie("accessToken", accessToken, options) 
    .cookie("refreshToken", newRefreshToken, options)
    .json(
        new ApiResponse(200, {
            user,
            accessToken,
            refreshToken: newRefreshToken
        })
    );
});

const changeCurrentPassword= asyncHandler(async (req, res) => {
    const {oldPassword , newPassword} = req.body 
    const user= await User.findById(req.user?._id)
    const boolisPasswordCorrect= await user.isPasswordCorrect(oldPassword)

    if(!boolisPasswordCorrect){
        throw new ApiError(400 , "old password invalid")
    }
    user.password=newPassword //set
    await user.save({validateBeforeSave: false}) //save the new password

    return res.status(200).json(
        new ApiResponse(201 ,{},"password changed successfully")
    )
 
})
 
const currentUser= asyncHandler(async (req, res) => {
    return res.status(200)
    .json( new ApiResponse(200, req.user ,"user fetched successfully") )    ;
})
    
const updateAccountDetails= asyncHandler(async(req,res)=>{
    const {fullName , email} = req.body ;

    if(!fullName || !email){
        throw new ApiError(400, "Full name and email are required");
    }
    User.findByIdAndUpdate(req.user._id,
        {
            $set: {
                fullName,
                email
            }
        }
    ).select("-password")

    return res.status(200).json(
        new ApiResponse(200, req.user, "User details updated successfully")
    );
})

const updateAvatar= asyncHandler(async(req,res)=>{
    const avatarLocalPath= req.files?.path
    if(!avatarLocalPath){
        throw new ApiError(400, "Avatar image is required");
    }
    const avatar = await uploadOnCloudinary(avatarLocalPath) 

    if(!avatar.url){
        throw new ApiError(500, "Failed to upload avatar image in updateAvatar");
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, 
        {
            $set: {
                avatar: avatar.url
            }
        },
        {new:true} // this saves the updated document
    ).select("-password")

    return res.status(200).json(
        new ApiResponse(200, updatedUser, "Avatar updated successfully")
    );

})
const updateCoverImage= asyncHandler(async(req,res)=>{
    const coverImageLocalPath= req.files?.path
    if(!coverImageLocalPath){
        throw new ApiError(400, "Cover image is required");
    }
    const coverImage = await uploadOnCloudinary(coverImageLocalPath) 

    if(!coverImage.url){
        throw new ApiError(500, "Failed to upload cover image in updateCoverImage");
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, 
        {
            $set: {
                coverImage: coverImage.url
            }
        },
        {new:true} // this saves the updated document
    ).select("-password")

    return res.status(200).json(
        new ApiResponse(200, updatedUser, "Cover image updated successfully")
    );
})

const getUserChannelProfile= asyncHandler(async (req, res) => {
    const {userName} = req.params //It extracts the userName from the URL.

    if(!userName?.trim()){
        throw new ApiError(400, "Username is required");
    }

    //User.find({userName})
    const channel = await User.aggregate([
        {
            $match: { userName: userName.toLowerCase() }
        },
        {
            $lookup:{// Get All Subscribers of This Channel
                as: "subscribers" ,
                from :"subscriptions" , // from the Subscription collection/model
                localField: "_id" ,
                foreignField: "channel"
            }
        },
        {
           $lookup:{// Get All Channels Subscribed By This User
                as: "subscribedTo" ,
                from :"subscriptions" , // from the Subscription collection/model
                localField: "_id" ,
                foreignField: "subscriber"
            }
        }, 
        {
            $addFields:{
                subscriberCount:{
                    $size: "$subscribers" // as subscribers is a field now , put a $ sign in front
                },
               
                channelSubscribedTo:{
                        $size: "$subscribedTo" // as subscribedTo is a field now , put a $ sign in front
                },
                isSubscribed: {
                    $cond:{//MongoDB’s conditional "if-else" operator
                        if:{ $in: [req.user?._id, "$subscribers.subscriber"] }, // This is a MongoDB operator that checks:"Is this value present inside this array?"
                        //syntax: { $in: [ <value>, <array> ] }
                        then: true,
                        else: false
                    }
                }
            }
        },
        {
            $project:{
                fullName: 1,
                userName: 1,    
                subscriberCount: 1,
                channelSubscribedTo: 1,
                isSubscribed: 1,
                avatar: 1,
                coverImage: 1,
                createdAt: 1,
                updatedAt: 1,
            }
        }
    
    ]) 
    console.log("Channel profile fetched:", channel);
    if(!channel?.length){
        throw new ApiError(404, "Channel not found");
    }

    return res.status(200)
    .json(new ApiResponse(200, channel[0], "Channel profile fetched successfully"))

})

const getWatchHistory = asyncHandler(async (req, res) => {
    const user= await User.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(req.user._id)
            },
            
            $lookup:{
                    from: "videos" , 
                    localField:"watchHistory" , 
                    foreignField: "_id" , 
                    as: "watchHistory"
                },
                pipeline:[
                    {
                        from:"users" ,
                        localField: "owner" , 
                        foreignField:"_id",
                        as: "owner" ,
                        pipeline:[
                            {
                                $project:{
                                    fullName:1 ,
                                    userName : 1 , 
                                    avatar: 1 , 
                                    coverImage:1
                                }
                            }
                        ]
                    }
                ] 
            
        }
    ])
    return res.status(200)
    .json(new ApiResponse(200, user[0].watchHistory , "watchHistory Fetched"))
})

export {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    currentUser,
    changeCurrentPassword,
    updateAccountDetails,
    updateAvatar,
    updateCoverImage,
    getUserChannelProfile,
    getWatchHistory
}