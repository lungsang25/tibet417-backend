import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";

const storage = multer.diskStorage({
    filename:function(req,file,callback){
        // Never the original name: phones call every photo "image.jpg", and two
        // of those in one request would overwrite each other.
        callback(null,randomUUID()+path.extname(file.originalname))
    }
})

const upload = multer({storage})

export default upload