const mogoose = require('mongoose');
const commentSchema = new mogoose.Schema({
    user:{
        type:String,
        required:true
    },
    text:{
        type:String,
        required:true
    },
    likes:{
        type:Number,
        default:0
    }
  
  
})