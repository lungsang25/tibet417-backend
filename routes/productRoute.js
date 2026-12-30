import express from 'express'
import { listProducts, addProduct, removeProduct, singleProduct, updateProductSeasons, updateProductImages } from '../controllers/productController.js'
import upload from '../middleware/multer.js';
import adminAuth from '../middleware/adminAuth.js';
import { MAX_PRODUCT_IMAGES } from '../constants/productConstants.js';

const productRouter = express.Router();

const imageFields = Array.from({length:MAX_PRODUCT_IMAGES},(_,i)=>({name:`image${i+1}`,maxCount:1}));

productRouter.post('/add',adminAuth,upload.fields(imageFields),addProduct);
productRouter.post('/remove',adminAuth,removeProduct);
productRouter.post('/seasons',adminAuth,updateProductSeasons);
productRouter.post('/images',adminAuth,upload.array('images',MAX_PRODUCT_IMAGES),updateProductImages);
productRouter.post('/single',singleProduct);
productRouter.get('/list',listProducts)

export default productRouter