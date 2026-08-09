const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserModel = require("../Models/User");


const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const user = await UserModel.findOne({ email });
        if (user) {
            return res.status(409)
                .json({ message: 'User is already exist, you can login', success: false });
        }
        const userModel = new UserModel({ name, email, password });
        userModel.password = await bcrypt.hash(password, 10);
        await userModel.save();
        res.status(201)
            .json({
                message: "Signup successfully",
                success: true
            })
    } catch (err) {
        res.status(500)
            .json({
                message: "Internal server errror",
                success: false
            })
    }
}


const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log("[Login Attempt] Email:", email);

        const user = await UserModel.findOne({ email });
        const errorMsg = 'Auth failed: email or password is wrong';

        if (!user) {
            console.warn("[Login Error] User not found for email:", email);
            return res.status(403).json({ message: errorMsg, success: false });
        }

        console.log("[Login] User found:", user.email);

        const isPassEqual = await bcrypt.compare(password, user.password);
        console.log("[Login] Password match:", isPassEqual);

        if (!isPassEqual) {
            console.warn("[Login Error] Invalid password for:", email);
            return res.status(403).json({ message: errorMsg, success: false });
        }

        if (!process.env.JWT_SECRET) {
            console.error("[Login Error] JWT_SECRET is missing in .env file");
            return res.status(500).json({
                message: "Server config error: missing JWT_SECRET",
                success: false
            });
        }

        const jwtToken = jwt.sign(
            { email: user.email, _id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        console.log("[Login Success] Token generated for:", email);

        res.status(200).json({
            message: "Login Success",
            success: true,
            jwtToken,
            email,
            name: user.name
        });
    } catch (err) {
        console.error("[Login Controller Error]", err); // <-- logs exact error in backend terminal
        res.status(500).json({
            message: "Internal server error",
            success: false,
            error: err.message // send error details for debugging
        });
    }
};

module.exports = {
    signup,
    login
}