// Backend/Models/userTable.js
import database from "../Database/db.js";

export async function createUserTable() {
    try{
        const query = `CREATE TABLE IF NOT EXISTS users (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            name VARCHAR(50) NOT NULL UNIQUE CHECK (LENGTH(name) >= 3),
            email VARCHAR(100) NOT NULL UNIQUE,
            password TEXT NOT NULL,
            avatar JSONB DEFAULT NULL,
            role VARCHAR(10) NOT NULL DEFAULT 'User' CHECK (role IN ('User', 'Admin')),
            reset_password_token TEXT DEFAULT NULL,
            reset_password_expires TIMESTAMP DEFAULT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`;
        await database.query(query);
        console.log("User table created or already exists.");
    }catch(error){
        console.error("Error creating user table:", error);
    }
}