import mongoose from "mongoose";
import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
export const  connectDB = async()=>{
try{
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected");
}catch(error){
    console.error(error);
    process.exit(1);
}
}