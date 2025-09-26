import MESSAGE from "./user.message.js";
import User from "./user.model.js";
import { createError } from './../../common/utils/create-error.js';
import { generateStudentId, generateUsername } from './../../common/utils/code-generator.js';
import { randomPassword } from './../../common/utils/password-handler.js';
import { queryBuilder } from './../../common/utils/query-builder.js';

export const updateUserRole = async (userId, role) => {
    const user = await User.findById(userId);
    if(!user) {
        throw createError(404, MESSAGE.NOT_FOUND);
    }

    if(role === "superAdmin") {
        throw createError(400, MESSAGE.UNAUTHORIZED)
    }

    user.role = role; 
    user.updatedAt = new Date();
    return user.save();
}

export const blockUser = async (reqUserId, userId, isBlocked) => {
    if(reqUserId.toString() === userId) {
        throw createError(400, MESSAGE.CANNOT_BLOCK_SELF);
    }
    const user = await User.findById(userId);
    if(!user) {
        throw createError(404, MESSAGE.NOT_FOUND);
    }

    user.isBlocked = isBlocked; 
    user.updatedAt = new Date();
    await user.save();
    return user;
}

export const getUserById = async(userId) => {
    const user= await User.findById(userId).select("-password");
    if(!user) {
        throw createError(404, MESSAGE.NOT_FOUND);
    }
    return user;
}

export const updateProfile = async(userId, profileData) => {
    const user = await User.findById(userId);
    if(!user) {
        throw createError(404, MESSAGE.NOT_FOUND);
    }

    if(profileData.email && profileData.email !== user.email) {
        const existingUser = await User.findOne({email : profileData.email});
        if(existingUser) {
            throw createError(400, MESSAGE.EXISTING_EMAIL)
        }
    }

   Object.assign(user, profileData, { updatedAt: new Date() });

    return user.save();
};

export const createUser = async (userData) => {
    const existingEmail = await User.findOne({email: userData.email});
    if(existingEmail) {
        throw createError(400, MESSAGE.EXISTING_EMAIL);
    }
    userData.username = await generateUsername(userData.fullname);
    if(userData.role === "student" || !userData.role) {
        userData.studentId = await generateStudentId();
    }

    userData.password = randomPassword();
    const newUser = await User.create(userData);
    return newUser;
}

export const getAllUsers = async (query) => {
    const {includeDeleted = false, ...queryParams} = query; 
    const data = await queryBuilder(
        User, 
        {
            ...queryParams, 
            searchFields: ["fullname", "email", "username", "studentId"],
        },
        {
            populate: [{ path: "majorId", select: "name code" }],
        }
    );

    return data
}
