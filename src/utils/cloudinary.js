
import {v2 as cloudinary} from 'cloudinary';
import fs from 'fs';

//fs means file system , its a core module in node.js and is used to interact with the file system:reading , writing ,deleting files etc.

cloudinary.config({
    cloud_name:process.env.CLOUDINARY_CLOUD_NAME,
    api_key:process.env.CLOUDINARY_API_KEY,
    api_secret:process.env.CLOUDINARY_API_SECRET
})
console.log("Cloudinary config:", {
  name: process.env.CLOUDINARY_CLOUD_NAME,
  key: process.env.CLOUDINARY_API_KEY,
  secret: process.env.CLOUDINARY_API_SECRET
});

const uploadOnCloudinary = async (localfilePath) => {
    try {
        if(!localfilePath) return null ;
        // if exists , then upload file on cloudinary
        const response = await cloudinary.uploader.upload(localfilePath,{
            resource_type:"auto"
        })
        console.log("file successfully uploaded")
        console.log(response.url) 
        fs.unlinkSync(localfilePath) // deletes/removes the file from local storage after upload    
        return response  //returns the response object which contains the url of the uploaded file
    } catch (error) {
        console.error("Cloudinary upload error:", error);
         fs.unlinkSync(localfilePath) // deletes/removes the file from local storage if upload fails
        return null ; // returns null if upload fails
    }

}
  
 export {uploadOnCloudinary} ; // export the function to be used in other files