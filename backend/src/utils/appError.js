export class appError extends Error{
    constructor(message,statusCode=500,details=null){
        super(message);
        this.statusCode=statusCode;
        this.isOperational=true;
        this.status=statusCode<500 && statusCode>=400 ? "fail" :"Error";
        this.details=details;
        Error.captureStackTrace(this,this.constructor)
    }
}
