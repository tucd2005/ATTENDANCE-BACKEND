import express from "express"
import connectDB from "./src/common/configs/connectDB.js";
import cors from "cors"
import { HOST, PORT } from "./src/common/configs/environment.js";
import routes from "./src/routes.js";

const app = express() 
app.use(express.json());
connectDB();


app.use(
    cors({
        origin: ["http://localhost:5173", "http://localhost:5174"],
        credentials: true
    })
);
app.use("/api",routes)

const server = app.listen(PORT, () => {
	console.log(`Server is running on: http://${HOST}:${PORT}/api`);
}) 

process.on("unhandledRejection", (error, promise) => {
    console.error(`Error:${error.message}`);
    server.close(()=> process.exit(1));
})