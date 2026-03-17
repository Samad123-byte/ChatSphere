import jwt from "jsonwebtoken"
import User from "../models/user.model.js"

export const protectRoute = async (req,res,next) => {
try {
    
const token = req.cookies.jwt;

if(!token) {
return res.status(400).json({message: "unauthorized no token provide"})
}

const decoded =  jwt.verify(token, process.env.JWT_SECRET) 

if (!decoded) {
return res.status(400).json({message: "unauthorized invalid token"})
}

const user = await User.findById(decoded.userId).select("-password")

req.user = user

next()

} catch (error) {
console.log("error in the protectRoute middle", error.message)   

}
}