//This is a function that takes another function (usually an async route handler or middleware) as input.
const asyncHandler = (func)=>{
   return (req,res,next)=>{
    Promise.resolve(func(req, res, next))
      .catch((error) => next(error));
}
}
//next(error) forwards the error to Express's error handler

export {asyncHandler}

/*
const asyncHandler2= (func) =>{
   async (req,res,next)=>{
    try {
        await func(req, res, next); 
    } catch (error) {
        res.status(error.code || 500). json({
            success:false , 
            message: error.message 
        })
    }
   }
}
   */