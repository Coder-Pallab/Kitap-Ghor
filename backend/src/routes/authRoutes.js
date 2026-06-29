import express from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import "dotenv/config"
const authRouter = express.Router();

const generateToken = (userId) =>{
    return jwt.sign({userId}, process.env.JWT_SECRET, {expiresIn: '15d'});
}

authRouter.post("/register", async (req, res)=>{
    try {
        const { email, username, password } = req.body;

        if(!email || !username || !password){
            return res.status(400).json({message: "All fields are required .. Please fill up the remaining!"})
        }

        if(password.length < 6){
            return res.status(400).json({message: "Password should be at least 6 characters long .."});
        }

        if(username.length < 8){
            return res.status(400).json({message: "Username should be at least 8 characters long .."});
        }

        const existingUsername = await User.findOne({username});
        if(existingUsername){
            return res.status(400).json({message: "Username is already taken, Please choose another one!"});
        };
        const existingEmail = await User.findOne({email});
        if(existingEmail){
            return res.status(400).json({message: "Email is already registered, Please use another one!"});
        };

        // Getting Avatar images from Open Source Dice Bear API 
        const profileImage = `https://api.dicebear.com/9.x/avataaars/svg?seed=${username}`;

        const user = new User({
            email,
            username,
            password,
            profileImage,
        })

        await user.save();

        const token = generateToken(user._id);

        res.status(201).json({
            token,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage
            }
        })

    } catch (error) {
        console.log("Error in register Route", error);
        res.status(500).json({message: "Internal Server Error"})
    }
});

authRouter.post("/login", async (req, res)=>{
    
    try {
        const { email, password } = req.body;

        if(!email || !password){
            return res.status(400).json({message: "All fields are required .. Please fill up the remaining!"})
        }

        const user = await User.findOne({email});
        if(!user){
            return res.status(400).json({message: "Invalid Email or Password!"});
        }
        const isPasswordCorrect = await user.comparePassword(password);
        if(!isPasswordCorrect){
            return res.status(400).json({message: "Invalid Email or Password!"});
        }

        const token = generateToken(user._id);

        res.status(200).json({
            token,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage
            }
        })
    } catch (error) {
        console.log("Error in login Route", error);
        res.status(500).json({message: "Internal Server Error"})
    }
});

export default authRouter;