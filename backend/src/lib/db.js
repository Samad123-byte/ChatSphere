import mongoose from "mongoose"

export const connectDB = async () => {

try {

const conn = await mongoose.connect(process.env.MONGODB_URL)
console.log("database is connected")    
} catch (error) {
console.log("error in connecting to database", error)
}
    
}