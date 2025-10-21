import mongoose from "mongoose";
import dotenv from "dotenv";
import { userModel } from "./models/user.js";

dotenv.config();

async function createAdmin() {
    try {
        // התחברות ל-MongoDB
        await mongoose.connect(process.env.DB_URI);
        console.log("✅ Connected to MongoDB");

        // בדיקה אם המנהל כבר קיים
        const existingAdmin = await userModel.findOne({ mail: "admin@viva.com" });
        if (existingAdmin) {
            console.log("⚠️  Admin user already exists!");
            console.log("Email:", existingAdmin.mail);
            console.log("Username:", existingAdmin.userName);
            process.exit(0);
        }

        // יצירת משתמש מנהל חדש
        const admin = new userModel({
            userName: "admin",
            mail: "admin@viva.com",
            password: "admin123",
            role: "ADMIN",
            dateSignIn: new Date()
        });

        await admin.save();
        console.log("✅ Admin user created successfully!");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log("📧 Email: admin@viva.com");
        console.log("🔑 Password: admin123");
        console.log("👤 Username: admin");
        console.log("🎭 Role: ADMIN");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

        process.exit(0);
    } catch (err) {
        console.error("❌ Error creating admin:", err);
        process.exit(1);
    }
}

createAdmin();
