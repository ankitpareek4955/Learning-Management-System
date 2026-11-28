const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const User = require("../models/User");
const OtpVerification = require("../models/OtpVerification");
const generateToken = require("../utils/generateToken");
const cloudinary = require("../config/cloudinary");
const { sendPasswordResetEmail, sendOtpEmail } = require("../utils/emailService");

function normalizeEmail(email = "") {
    return email.trim().toLowerCase();
}

function normalizePhone(phone = "") {
    const cleaned = phone.replace(/[\s\-()]/g, "").trim();
    if (/^\d{10}$/.test(cleaned)) {
        return `+91${cleaned}`;
    }
    if (/^91\d{10}$/.test(cleaned)) {
        return `+${cleaned}`;
    }
    return cleaned;
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
    const normalized = normalizePhone(phone);
    return /^\+\d{10,15}$/.test(normalized);
}

function phoneVariants(phone) {
    const normalized = normalizePhone(phone);
    const digitsOnly = normalized.replace(/^\+/, "");
    const last10 = digitsOnly.slice(-10);
    return Array.from(new Set([phone.trim(), normalized, digitsOnly, last10].filter(Boolean)));
}

function hashOtp(otp) {
    return crypto.createHash("sha256").update(String(otp).trim()).digest("hex");
}

async function sendMobileOtpSms(toPhone, otp) {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_PHONE_NUMBER;
    if (!sid || !token || !from) {
        return false;
    }

    const params = new URLSearchParams({
        To: toPhone,
        From: from,
        Body: `Your PareekHub verification OTP is ${otp}. Valid for 10 minutes.`,
    });

    const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
        {
            method: "POST",
            headers: {
                Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: params.toString(),
        }
    );

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Twilio SMS failed: ${errText}`);
    }

    return true;
}

// ✅ Send 6-digit OTP to Email or Mobile Number
const sendOtp = async (req, res) => {
    try {
        const { identifier = "", channel, purpose = "register" } = req.body;

        if (!["email", "mobile"].includes(channel)) {
            return res.status(400).json({ message: "Channel must be 'email' or 'mobile'." });
        }
        if (!["register", "login"].includes(purpose)) {
            return res.status(400).json({ message: "Purpose must be 'register' or 'login'." });
        }

        const normalized =
            channel === "email" ? normalizeEmail(identifier) : normalizePhone(identifier);

        if (channel === "email" && !isValidEmail(normalized)) {
            return res.status(400).json({ message: "Please enter a valid email address." });
        }
        if (channel === "mobile" && !isValidPhone(normalized)) {
            return res.status(400).json({
                message: "Please enter a valid 10-digit mobile number (e.g. 7023350404 or +917023350404).",
            });
        }

        const existingUser =
            channel === "email"
                ? await User.findOne({ email: normalized })
                : await User.findOne({ phoneNumber: { $in: phoneVariants(normalized) } });

        if (purpose === "register" && existingUser) {
            return res.status(400).json({
                message:
                    channel === "email"
                        ? "An account with this email already exists."
                        : "An account with this mobile number already exists.",
            });
        }

        if (purpose === "login") {
            if (!existingUser) {
                return res.status(404).json({
                    message:
                        channel === "email"
                            ? "No account found with this email."
                            : "No account found with this mobile number.",
                });
            }
            if (existingUser.isBanned) {
                return res.status(403).json({
                    message: "Your account has been banned. Contact support.",
                });
            }
        }

        const otp = String(crypto.randomInt(100000, 999999));
        const otpHash = hashOtp(otp);

        await OtpVerification.findOneAndUpdate(
            { identifier: normalized, channel, purpose },
            {
                identifier: normalized,
                channel,
                purpose,
                otpHash,
                verified: false,
                attempts: 0,
                expiresAt: new Date(Date.now() + 10 * 60 * 1000),
            },
            { upsert: true, new: true }
        );

        let deliveredViaProvider = false;
        if (channel === "email" && process.env.BREVO_SMTP_USER && process.env.BREVO_SMTP_KEY) {
            try {
                await sendOtpEmail(normalized, otp, purpose);
                deliveredViaProvider = true;
            } catch (emailErr) {
                console.error("Email OTP delivery failed, falling back to demo OTP:", emailErr.message);
            }
        } else if (channel === "mobile") {
            try {
                deliveredViaProvider = await sendMobileOtpSms(normalized, otp);
            } catch (smsErr) {
                console.error("SMS OTP delivery failed, falling back to demo OTP:", smsErr.message);
            }
        }

        return res.status(200).json({
            success: true,
            delivery: deliveredViaProvider ? channel : "demo",
            identifier: normalized,
            message: deliveredViaProvider
                ? `OTP sent to your ${channel === "email" ? "email" : "mobile number"}.`
                : `Verification OTP generated for ${normalized}.`,
            ...(deliveredViaProvider ? {} : { demoOtp: otp }),
        });
    } catch (error) {
        console.error("Send OTP Error:", error);
        return res.status(500).json({ message: "Failed to send OTP." });
    }
};

// ✅ Verify OTP (used during Registration for both Email & Mobile)
const verifyOtp = async (req, res) => {
    try {
        const { identifier = "", channel, purpose = "register", otp = "" } = req.body;

        if (!["email", "mobile"].includes(channel)) {
            return res.status(400).json({ message: "Invalid verification channel." });
        }

        const normalized =
            channel === "email" ? normalizeEmail(identifier) : normalizePhone(identifier);

        const record = await OtpVerification.findOne({
            identifier: normalized,
            channel,
            purpose,
        });

        if (!record) {
            return res.status(400).json({ message: "Please request a new OTP first." });
        }
        if (record.expiresAt < new Date()) {
            return res.status(400).json({ message: "OTP has expired. Please request a new one." });
        }
        if (record.attempts >= 5) {
            return res.status(429).json({ message: "Too many incorrect attempts. Request a new OTP." });
        }

        if (record.otpHash !== hashOtp(otp)) {
            record.attempts += 1;
            await record.save();
            return res.status(400).json({ message: "Invalid OTP. Please check and try again." });
        }

        record.verified = true;
        await record.save();

        return res.status(200).json({
            success: true,
            verified: true,
            identifier: normalized,
            message: `${channel === "email" ? "Email" : "Mobile number"} verified successfully!`,
        });
    } catch (error) {
        console.error("Verify OTP Error:", error);
        return res.status(500).json({ message: "Failed to verify OTP." });
    }
};

// ✅ Register User (Requires Verified Email + Mobile OTP)
const registerUser = async (req, res) => {
    try {
        const {
            fullName, username, email, password, role, phoneNumber, gender, dateOfBirth,
            qualification, degree, qualificationStatus, profession, organization, interests,
            professionalTitle, totalExperience, socialLinks, careerDescription, accessLevel, address
        } = req.body;

        const normalizedEmail = normalizeEmail(email || "");
        const normalizedPhone = normalizePhone(phoneNumber || "");

        if (!username || !normalizedEmail || !normalizedPhone || !password || !role) {
            return res.status(400).json({
                message: "Username, email, mobile number, password, and role are required.",
                error: "Username, email, mobile number, password, and role are required.",
            });
        }

        const [emailOtpRecord, mobileOtpRecord] = await Promise.all([
            OtpVerification.findOne({
                identifier: normalizedEmail,
                channel: "email",
                purpose: "register",
                verified: true,
                expiresAt: { $gt: new Date() },
            }),
            OtpVerification.findOne({
                identifier: normalizedPhone,
                channel: "mobile",
                purpose: "register",
                verified: true,
                expiresAt: { $gt: new Date() },
            }),
        ]);

        if (!emailOtpRecord) {
            return res.status(400).json({
                message: "Please verify your email address with OTP before registering.",
                error: "Please verify your email address with OTP before registering.",
            });
        }
        if (!mobileOtpRecord) {
            return res.status(400).json({
                message: "Please verify your mobile number with OTP before registering.",
                error: "Please verify your mobile number with OTP before registering.",
            });
        }

        const existingConflict = await User.findOne({
            $or: [
                { email: normalizedEmail },
                { username: username.trim() },
                { phoneNumber: { $in: phoneVariants(normalizedPhone) } },
            ],
        });
        if (existingConflict) {
            return res.status(400).json({
                message: "An account with this email, username, or mobile number already exists.",
                error: "An account with this email, username, or mobile number already exists.",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        let profilePicture = req.body.profilePicture || "";
        if (req.file) {
            const uploadedImage = await cloudinary.uploader.upload(req.file.path, {
                folder: "user_profiles",
                transformation: [{ width: 500, height: 500, crop: "limit" }],
            });
            profilePicture = uploadedImage.secure_url;
        }

        const userData = {
            fullName,
            username: username.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role,
            profilePicture: profilePicture || "",
            phoneNumber: normalizedPhone,
            isEmailVerified: true,
            isPhoneVerified: true,
            gender: gender || "Other",
            dateOfBirth,
            address,
            isDeleted: false,
            deletedAt: null,
        };

        if (role === "learner") {
            Object.assign(userData, {
                qualification,
                degree,
                qualificationStatus: qualificationStatus || "Pursuing",
                profession,
                organization: organization ? { name: organization, address: "" } : null,
                interests,
            });
        }

        if (role === "trainer") {
            Object.assign(userData, {
                professionalTitle,
                totalExperience,
                socialLinks,
                careerDescription,
            });
        }

        if (role === "examiner") {
            Object.assign(userData, { canEnrollCourses: false });
        }

        if (userData.role === "admin") {
            if (!userData.accessLevel) {
                userData.accessLevel = "Full Admin";
            } else if (!["Full Admin", "Content Manager", "Finance Manager"].includes(userData.accessLevel)) {
                return res.status(400).json({ error: "Invalid access level provided." });
            }
        }

        const user = new User(userData);
        const token = generateToken(user);
        user.tokens = [{ token }];
        await user.save();

        await OtpVerification.deleteMany({
            _id: { $in: [emailOtpRecord._id, mobileOtpRecord._id] },
        });

        return res.status(201).json({
            message: "User registered and verified successfully!",
            token,
            user: {
                id: user._id,
                name: user.fullName,
                email: user.email,
                phoneNumber: user.phoneNumber,
                role: user.role,
                isEmailVerified: user.isEmailVerified,
                isPhoneVerified: user.isPhoneVerified,
            },
        });
    } catch (error) {
        console.error("Registration Error:", error);
        return res.status(500).json({
            message: error.message || "Server Error",
            error: error.message || "Server Error",
        });
    }
};

// ✅ Login User with Email or Mobile Number + Password
const loginUser = async (req, res) => {
    try {
        const { identifier, email, password } = req.body;
        const rawInput = (identifier || email || "").trim();

        if (!rawInput || !password) {
            return res.status(400).json({ message: "Email/mobile number and password are required." });
        }

        const user = isValidEmail(rawInput)
            ? await User.findOne({ email: normalizeEmail(rawInput) })
            : await User.findOne({ phoneNumber: { $in: phoneVariants(rawInput) } });

        if (!user) return res.status(400).json({ message: "User not found" });

        if (user.isBanned) {
            return res.status(403).json({ message: "Your account has been banned. Contact support." });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const token = generateToken(user);
        user.tokens = [{ token }];
        await user.save();

        return res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.fullName,
                email: user.email,
                phoneNumber: user.phoneNumber,
                role: user.role,
                isEmailVerified: user.isEmailVerified,
                isPhoneVerified: user.isPhoneVerified,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// ✅ Passwordless OTP Login via Email or Mobile Number
const loginWithOtp = async (req, res) => {
    try {
        const { identifier = "", channel, otp = "" } = req.body;
        const resolvedChannel = channel || (isValidEmail(identifier) ? "email" : "mobile");
        const normalized =
            resolvedChannel === "email"
                ? normalizeEmail(identifier)
                : normalizePhone(identifier);

        const record = await OtpVerification.findOne({
            identifier: normalized,
            channel: resolvedChannel,
            purpose: "login",
        });

        if (!record) {
            return res.status(400).json({ message: "Please request an OTP first." });
        }
        if (record.expiresAt < new Date()) {
            return res.status(400).json({ message: "OTP has expired. Please request a new one." });
        }
        if (record.attempts >= 5) {
            return res.status(429).json({ message: "Too many incorrect attempts. Request a new OTP." });
        }
        if (record.otpHash !== hashOtp(otp)) {
            record.attempts += 1;
            await record.save();
            return res.status(400).json({ message: "Invalid OTP. Please check and try again." });
        }

        const user =
            resolvedChannel === "email"
                ? await User.findOne({ email: normalized })
                : await User.findOne({ phoneNumber: { $in: phoneVariants(normalized) } });

        if (!user) {
            return res.status(404).json({ message: "Account not found." });
        }
        if (user.isBanned) {
            return res.status(403).json({ message: "Your account has been banned. Contact support." });
        }

        if (resolvedChannel === "email") user.isEmailVerified = true;
        if (resolvedChannel === "mobile") user.isPhoneVerified = true;

        const token = generateToken(user);
        user.tokens = [{ token }];
        await user.save();
        await OtpVerification.deleteOne({ _id: record._id });

        return res.json({
            message: "OTP verified! Login successful",
            token,
            user: {
                id: user._id,
                name: user.fullName,
                email: user.email,
                phoneNumber: user.phoneNumber,
                role: user.role,
                isEmailVerified: user.isEmailVerified,
                isPhoneVerified: user.isPhoneVerified,
            },
        });
    } catch (error) {
        console.error("OTP Login Error:", error);
        return res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// ✅ Change Password
const changePassword = async (req, res) => {
    try {
        const userId = req.user.id;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: "Please provide current and new password." });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(400).json({ message: "Current password is incorrect" });

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.json({ message: "Password changed successfully" });
    } catch (error) {
        console.error("Change Password Error:", error);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// ✅ Forgot Password — request a reset link
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: "Please provide your email." });
        }

        const user = await User.findOne({ email: normalizeEmail(email) });
        const genericResponse = {
            message: "If an account with that email exists, a reset link has been sent.",
        };

        if (!user) {
            return res.status(200).json(genericResponse);
        }

        const rawToken = crypto.randomBytes(32).toString("hex");
        const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
        await user.save();

        const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
        const resetUrl = `${clientUrl}/reset-password/${rawToken}`;

        try {
            await sendPasswordResetEmail(user.email, resetUrl);
        } catch (emailError) {
            user.resetPasswordToken = undefined;
            user.resetPasswordExpires = undefined;
            await user.save();
            console.error("Failed to send reset email:", emailError.message);
            return res.status(500).json({ message: "Could not send reset email. Please try again later." });
        }

        res.status(200).json(genericResponse);
    } catch (error) {
        console.error("Forgot Password Error:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

// ✅ Reset Password — consume the token from the emailed link
const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { newPassword } = req.body;

        if (!newPassword || newPassword.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters." });
        }

        const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: "This reset link is invalid or has expired." });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        user.tokens = [];
        await user.save();

        res.status(200).json({ message: "Password reset successfully. You can now log in." });
    } catch (error) {
        console.error("Reset Password Error:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

module.exports = {
    sendOtp,
    verifyOtp,
    registerUser,
    loginUser,
    loginWithOtp,
    changePassword,
    forgotPassword,
    resetPassword,
};
