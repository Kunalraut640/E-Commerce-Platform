
// Backend/Database/db.js
import pkg from "pg";
const {Client} = pkg;
import { config } from 'dotenv';
config({path:"./config/config.env"});

const database = new Client({
    user: "postgres",//process.env.DB_USER,
    host: "localhost",
    database: "mern_ecommerce",//process.env.DB_NAME,
    password: "Kunal16k@",//process.env.DB_PASSWORD,
    port: 5432,
})

try{
    await database.connect();
    console.log("Database connected successfully");
}catch(error){
    console.log("Database connection failed");
    console.log(error);
    process.exit(1);// Exit the application
}

export default database;