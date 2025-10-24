import multer from 'multer';

//to get the file which is to be uploaded we need to get its destination and filename

//multer.diskStorage() tells Multer to store files on your local disk instead of in memory.

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, './public/temp')
    },
    //cb: a callback function you must call to tell Multer where to store the file.
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname)
    }
})


export const upload = multer({
    storage
})
//Multer, when configured, returns middleware functions that handle file uploads and can be used inside higher-order route handlers in Express.
