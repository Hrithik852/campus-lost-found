import mongoose from "mongoose";

export const connectToDb=()=>{
    if(!process.env.MONGO_URI){
        console.log("no mongoose uri");
        
    }
    mongoose.connect(process.env.MONGO_URI).then(()=>{
        console.log("connected to db");
    }).catch((err)=>{console.log(err);
    })
}