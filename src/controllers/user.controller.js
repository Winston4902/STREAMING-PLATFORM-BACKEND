import { asyncHandler } from "../utils/AsyncHandler.js"
import { ApiError } from "../utils/APIerros.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { User } from "../models/user.models.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import jwt from "jsonwebtoken"
import { generatePath } from "react-router-dom"

const generateAccessAndRefreshToken = async (userId) => {

    // this method generates acc and refresh token and saves the refresh token and saves the
    // refresh token in the DB 

    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave: false })

        return { accessToken, refreshToken }

    } catch (error) {
        throw new ApiError(500, "something went wrong while generating ref and acc token")
    }
}

const registerUser = asyncHandler(async (req, res) => {
    // get user details from frontend 
    // validation - not empty 
    // check if user already exists: vai username 
    // check for images 
    // check for avatar 
    // upload them to cloudinary, avatar
    // create user object - create entry in DB
    // remove password and refresh token field form resposne 
    // check for user creation 
    // return response if user is created else send error 


    const { fullName, email, username, password } = req.body
    console.log("email: ", email);
    // for file validation we go to user routes(the multer thing)

    // if(fullName == ""){
    //     throw new ApiError(400,"Full name is required")
    // }

    if (
        [fullName, email, username, password].some((field) => field?.trim() === "")
    ) {
        throw new ApiError(400, "All fields are neccesary")
    }

    const existingUser = await User.findOne({
        $or: [{ username }, { email }]
    })

    if (existingUser) {
        throw new ApiError(409, "User with email or username already exists");
    }

    // const avatarLocalPath = req.files?.avatar?.[0]?.path;
    // const coverImageLocalPath = req.files?.coverImage?.[0]?.path;

    // if (!avatarLocalPath) {
    //     throw new ApiError(400, "avatar file is required");
    // }

    // const avatar = await uploadOnCloudinary(avatarLocalPath);
    // const coverImage = await uploadOnCloudinary(coverImageLocalPath);

    // if (!avatar) {
    //     throw new ApiError(500, "avatar upload failed ");
    // } will change this once i figure out the cloudinary error

    const user = await User.create({
        fullName,
        //avatar: avatar.url,
        //coverImage: coverImage?.url || "",
        email,
        password,
        username: username.toLowerCase()
    })
    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )
    if (!createdUser) {
        throw new ApiError(500, "something went wrong while registering the user")
    }

    return res.status(201).json(
        new ApiResponse(200, createdUser, "user registered sexfully")
    )

})

const loginUser = asyncHandler(async (req, res) => {
    // take username/email_id 
    // take password 
    // if username does not exist direct to register page  
    // check if the given password matches the password in DB 
    // if it matches then give the user an access and a refresh token 
    //send cookie 

    const { email, username, password } = req.body

    if (!username && !email) {
        throw new ApiError(400, "username or email is required")
    }

    const user = await User.findOne({
        $or: [{ username }, { email }]
    })

    if (!user) {
        throw new ApiError(404, "user does not exist")
    }

    const isPasswordValid = await user.isPasswordCorrect(password)

    if (!isPasswordValid) {
        throw new ApiError(401, "invalid user credentials")
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id)

    const loggedInUser = await User.findById(user._id).
        select("-password -refreshToken")

    const options = {
        httpOnly: true,
        secure: true
    }

    return res
        .status(200)
        .cookie("accessToken",
            accessToken, options)
        .cookie("refeshToken",
            refreshToken, options)
        .json(
            new ApiResponse(
                200, {
                user: loggedInUser, accessToken,
                refreshToken
            },
                "user logged in successfully"
            )
        )
})

const logOutUser = asyncHandler(async (req, res) => {
    // clear cookies and dump the access token and the refresh token 
    // User.findById this shit wont work here so we need to design our own middleware 
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                refreshToken: undefined
            }
        },
        {
            new:true
        }
    )
     const options = {
        httpOnly: true,
        secure: true
    }

    return res
    .status(200)
    .clearCookie("acessToken", options)
    .clearCookie("refreshToken",options)
    .json(
        new ApiResponse(
            200,{},"user logged out successfully"
        )
    )

})

const refreshAccessToken = asyncHandler(async (req,res)=>{
    const incomingRefreshToken=req.cookies.refreshToken||req.body.refreshToken
    if(!incomingRefreshToken){
        throw new ApiError(401,"unauthorised request")
    }
    
    try {
        const decodedToken = jwt.verify(incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )
        
        const user = await User.findById(decodedToken?._id)
        
        if(!user){
            throw new ApiError(401,"invalid refresh token")
        }
    
        if(incomingRefreshToken !== user?.refreshToken){
            throw new ApiError(401,"refresh token is expired or used")
        }
    
        const options={
            httpOnly:true,
            secure:true
        }
        
        const {accessToken,newRefreshToken}=await generateAccessAndRefreshToken(user._id)
    
        return res
        .status(200)
        .cookie("accessToken",accessToken,options)
        .cookie("refreshToken",newRefreshToken,options)
        .json(new ApiResponse(
            200),{accessToken,newRefreshToken},
            "access token refreshed"
        )
    
    } catch (error) {
        throw new ApiError(401,error?.message||"invalid refresh token")
    }
})

const changeCurrentPassword = asyncHandler(async (req,res)=>{
    const {oldPassword,newPassword}=req.body

    console.log(req.body);
    // how do i get the user? in the auth middleware we have req.user 
    const user = await User.findById(req.user?._id)

    const isCorrect= await user.isPasswordCorrect(oldPassword)

    if(!isCorrect){
        throw new ApiError(401,"invalid password")
    }

    user.password=newPassword
    await user.save({validateBeforeSave:false})
    
    return res
    .status(200)
    .json(new ApiResponse(200,{},"password changed successfully "))

})

const getCurrentUser  = asyncHandler(async (req,res)=>{
    return res
    .status(200)
    .json(200,req.user,"current user fetched successfully")
})

const updateAccountDetails = asyncHandler(async (req,res)=>{
    const {fullName,email} = req.body

    if(!fullName||  !email){
        throw new ApiError(401,"all fields are required")
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                fullName: fullName,
                email: email
            }
        },
        {new:true}
    ).select("-password")

    return res
    .status(200)
    .json(new ApiResponse(200,{user},"account details updated successfully"))
})

const updateUserAvatar = asyncHandler(async (req,res)=>{
    const avatarLocalPath = req.file?.path

    if(!avatarLocalPath){
        throw new ApiError(401,"avatar file is missing")
    }

   const avatar = await uploadOnCloudinary(avatarLocalPath)

   if(!avatar.url){
     throw new ApiError(401,"error while uploading avatar")
   }

   const user = await user.findByIdAndUpdate(
    req.user?._id,
    {
        $set:{
            avatar:avatar.url
        }
    },
    {new:true}
   ).select("-password")

   return res
   .status(200)
   .json(new ApiResponse(200,user,"avatar updated successfully"))

})

const updateUserCoverImage = asyncHandler(async (req,res)=>{
    const coverImageLocalPath = req.file?.path

    if(!coverImageLocalPath){
        throw new ApiError(401,"Image file is missing")
    }

   const coverImage = await uploadOnCloudinary(coverImageLocalPath)

   if(!coverImage.url){
     throw new ApiError(401,"error while uploading coverImage")
   }

   const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
        $set:{
            coverImage:coverImage.url
        }
    },
    {new:true}
   ).select("-password")

   return res
   .status(200)
   .json(new ApiResponse(200,user,"cover image updated successfully"))

})

export {
    registerUser,
     loginUser,
     logOutUser,
     refreshAccessToken,
     changeCurrentPassword,
     getCurrentUser,
     updateAccountDetails,
     updateUserAvatar,
     updateUserCoverImage
}
