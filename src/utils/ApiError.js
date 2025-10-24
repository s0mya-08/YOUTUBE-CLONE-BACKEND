class ApiError extends Error {
  constructor(
    message = "something went wrong",
    statusCode = 400,
    errors=[] ,
    stack = "" // default stack trace
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.stack = stack;
    this.data = null; // Initialize data to null ,
    this.success = false; 
  }
}
export  {ApiError};
