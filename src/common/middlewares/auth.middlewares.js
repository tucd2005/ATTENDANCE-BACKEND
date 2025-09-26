import MESSAGE from "../../modules/auth/auth.message.js";
import { JWT_SECRET } from "../configs/environment.js";
import { throwError } from "../utils/create-error.js";
import User from './../../modules/user/user.model.js';
import  jwt  from 'jsonwebtoken';

export const verifyUser = async (req, res, next) => {
    const authHeader = req.headers?.authorization; 
    if(!authHeader || !authHeader.startsWith("Bearer")) {
        return throwError(401,MESSAGE.ACCESS_DENIED)
    }
    const token = authHeader.split(" ")[1];
    console.log({token});
    if(!token) {
        return throwError(401, MESSAGE.TOKEN_NOT_PROVIDED) // * => token không được cung cấp
    }
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.id).select("role deletedAt");
        if(!user || user.deletedAt) {
            return throwError(401,  "Tài khoản không tồn tại hoặc đã bị xóa")
        }
        req.user = {
            id: decoded.id,
            role: user.role,
            _id: decoded.id,
        };
        next();
    } catch (error) {
        if(error.name === "TokenExpiredError") {
            return throwError(401, "Token dax hets hanj ")
        }
        if(error.name === "JsonWebTokenError") {
            return throwError(401, "Token khoong hop le");
        }
        return throwError (401, "Xacs thuc khong thanh cong");
    }
};

export const restrictTo = (allowedRoles) => (req, res, next) => {
    const userRole = req.user?.role; 
    if(!userRole) {
        return throwError(401, MESSAGE.NOT_AUTHENTICATED)
    }
    if(!allowedRoles.includes(userRole)){
        return throwError(403, MESSAGE.FORBIDDEN)
    }
    next()
}