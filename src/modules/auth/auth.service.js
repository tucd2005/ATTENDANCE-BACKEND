import { FRONTEND_URL, RESET_PASSWORD_EXPIRES } from "../../common/configs/environment.js";
import { generateStudentId, generateUsername } from "../../common/utils/code-generator.js";
import { createError, throwError } from "../../common/utils/create-error.js";
import { signToken, verifyToken } from "../../common/utils/jwt.js";
import { comparePassword, hashPassword } from "../../common/utils/password-handler.js";
import sendEmail from "../../common/utils/send-email.js";
import User from "../user/user.model.js";
import MESSAGE from "./auth.message.js";
import { generatePasswordResetSuccessEmail, generateResetPasswordEmail } from "./auth.view.js";

export const registerService = async (dataRegister)=> {
    const {email, password, fullname} = dataRegister;

    const existingUsers = await User.findOne({email});
    if(existingUsers) {
        return throwError(400, MESSAGE.EMAIL_ALREADY_EXISTS)
    }

    const passwordHarh = await hashPassword(password);

    const username = await generateUsername(fullname)

    let studentId = await generateStudentId();

    const newUser = await User.create({
        ...dataRegister, 
        password: passwordHarh, 
        username, 
        studentId
    });

    newUser.password = undefined;
    return newUser;
 
};

export const loginSevice = async (dataLogin) => {
	const {email, password} = dataLogin; 

	const user = await User.findOne({email}); 

	if (!user) {
		throw(createError(401, MESSAGE.USER_NOT_FOUND))
	} 
	
	const isMatch = comparePassword(password, user.password);
	if(!isMatch){
		throw(createError(401, MESSAGE.INVALID_PASSWORD));
	}

	const accessToken = signToken({id: user._id}, "1d");
	const refreshToken = signToken({id: user._id}, "30d");

	user.password = undefined;
	return {
		user, 
		accessToken,
		refreshToken
	}
 };

export const refreshTokenService = async( refreshToken) => {
	if(!refreshToken) throwError(401, MESSAGE.INVALID_REFRESH_TOKEN);

	const {valid, decoded} = verifyToken(refreshToken);
	if(valid){
		const accessToken = signToken({id: decoded.id}, "1d");
		const newRefreshToken = signToken({ id: decoded.id}, "30d");
		return {accessToken, refreshToken: newRefreshToken};
	}
};

export const forgotPasswordService = async (email) => {
	const user = await User.findOne({email});
	if(!user) throwError(404, MESSAGE.USER_NOT_FOUND);
	console.log(user)

	const resetToken = signToken({
		id: user._id,
		role: user.role
	},
	RESET_PASSWORD_EXPIRES || "15m"
);
	const resetLink = `${FRONTEND_URL}/auth/reset-password/${resetToken}`;
	const subject = "[CodeFarm] Đặt lại mật khẩu cho tài khoản của bạn";
	const html = generateResetPasswordEmail(resetLink, RESET_PASSWORD_EXPIRES || "15 phut");
	await sendEmail(email, subject, {html});
	return true;
};

export  const resetPasswordService = async (resetToken, newPassword) => {
	const decoded = verifyToken(resetToken);
	const user = await User.findById(decoded.decoded.id);
	if(!user) throwError(400, MESSAGE.USER_NOT_FOUND);
	user.password = await hashPassword(newPassword);
	await user.save();
	const subject = "Mật khẩu đã được đặt lại";
	const html = generatePasswordResetSuccessEmail();
	await sendEmail(user.email, subject, {html});
	return true

}
