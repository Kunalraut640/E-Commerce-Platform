export class ErrorHandler extends Error{
    constructor(message,statusCode){
        super(message);
        this.statusCode=statusCode;
       // Error.captureStackTrace(this,this.constructor);
    }
}

export const errorMiddleware=(err,req,res,next)=>{
    err.statusCode=err.statusCode || 500;
    err.message=err.message || "Internal Server Error";
    if(err.code=="23505"){
        err.message=`Duplicate Value Entered`;
        err.statusCode=400;
    }
    if(err.name=="JsonWebTokenError"){
        err.message="Json Web Token is Invalid, Try Again";
        err.statusCode=400;
    }
    console.log(err);
    const errorMessage=err.errors?Object.values(err.errors).map((error)=>error.message).join(" "):err.message;
    res.status(err.statusCode).json({
        success:false,
        message:err.message,
    });
}

export default ErrorHandler;