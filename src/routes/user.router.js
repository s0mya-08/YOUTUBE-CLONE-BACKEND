import express from 'express';
import { upload } from '../middlewares/multer.middleware.js'
import { registerUser,loginUser , logoutUser , refreshAccessToken, changeCurrentPassword, currentUser, updateAccountDetails, updateAvatar, updateCoverImage, getUserChannelProfile, getWatchHistory } from '../controllers/user.contoller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post(
  "/register",
  upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
  ]),
  registerUser
);

router.post("/login", loginUser);

//secured routes

router.post("/logout", verifyJWT, logoutUser);

router.post("/refresh-token", refreshAccessToken);

router.post("/change-password", verifyJWT , changeCurrentPassword) 

router.post("/current-user", currentUser)

router.patch("/update-account", verifyJWT ,updateAccountDetails)

router.patch("/avatar", verifyJWT , upload.single("avatar") , updateAvatar)

router.patch("/coverImage", verifyJWT , upload.single("coverImage") , updateCoverImage)

router.get("/c/:userName" , verifyJWT , getUserChannelProfile)

router.get("/history", verifyJWT , getWatchHistory)

export default router;


//.route() is just a cleaner way to chain multiple methods (get, post, put, etc.) on the same route.