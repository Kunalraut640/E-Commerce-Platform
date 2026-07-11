import app from "./app.js"
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name:"dpzwqckz9",
  api_key:"991784471728642",
  api_secret:"GUKmc6Eh_KvxTmqWYiuk7mUKtws",
});
app.listen(process.env.PORT,()=>{
    console.log(`Server is working on http://localhost:${process.env.PORT}`);
});
