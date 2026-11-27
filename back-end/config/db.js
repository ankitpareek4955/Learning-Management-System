const dns = require("dns");
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected");
    } catch (err) {
        if (err && /querySrv/i.test(err.message)) {
            try {
                // Windows local DNS resolvers often refuse _mongodb._tcp SRV lookups
                dns.setServers(["8.8.8.8", "1.1.1.1"]);
                await mongoose.connect(process.env.MONGO_URI);
                console.log("MongoDB Connected");
                return;
            } catch (retryErr) {
                console.error("MongoDB Connection Error:", retryErr);
                process.exit(1);
            }
        }
        console.error("MongoDB Connection Error:", err);
        process.exit(1);
    }
};

module.exports = connectDB;