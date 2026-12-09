// verify if user exists or not
import { ApiError } from "../utils/APIerros.js"
import { asyncHandler } from "../utils/AsyncHandler.js"
import jwt from "jsonwebtoken"
import { User } from "../models/user.models.js"
export const verifyJWT = asyncHandler(async (req, _, next) => {
    try {
        const token = req.cookies?.accessToken || req.header
            ("Authorization")?.replace("Bearer ", "")

        if (!token) {
            throw new ApiError(401, "unauthorised request")
        }

        const decoded = jwt.verify(token, process.env.
            ACCESS_TOKEN_SECRET)

        const user = await User.findById(decodedToken?._id).select("-password -refreshToken")

        if (!user) {
            throw new ApiError(401, "invalid access token")
        }

        req.user = user;
        next()

    } catch (error) {
        throw new ApiError(401, "error?.message|| Invalid access token")
    }
})
