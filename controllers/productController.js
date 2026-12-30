import { v2 as cloudinary } from "cloudinary"
import productModel from "../models/productModel.js"
import { SEASONS } from "../constants/seasonConstants.js"
import { MAX_PRODUCT_IMAGES } from "../constants/productConstants.js"
import { parseImageOrder } from "../utils/productImages.js"

// Accepts a JSON string (multipart form) or an array (JSON body); anything
// that is not a known season is dropped.
const parseSeasons = (value) => {
    if (!value) return []
    const parsed = typeof value === 'string' ? JSON.parse(value) : value
    if (!Array.isArray(parsed)) return []
    return SEASONS.filter((season) => parsed.includes(season))
}

const uploadImage = async (file) => {
    const result = await cloudinary.uploader.upload(file.path, {
        resource_type: 'image',
        transformation: [
            { width: 800, height: 800, crop: 'limit', quality: 'auto', fetch_format: 'auto' }
        ]
    });
    return result.secure_url
}

// function for add product
const addProduct = async (req, res) => {
    try {

        const { name, description, price, category, subCategory, sizes, bestseller, seasons } = req.body

        // Sent as image1 ... image10
        const images = Array.from({ length: MAX_PRODUCT_IMAGES }, (_, i) => req.files[`image${i + 1}`]?.[0]).filter(Boolean)

        const imagesUrl = await Promise.all(images.map(uploadImage))

        const productData = {
            name,
            description,
            category,
            price: Number(price),
            subCategory,
            bestseller: bestseller === "true" ? true : false,
            sizes: JSON.parse(sizes),
            image: imagesUrl,
            seasons: parseSeasons(seasons),
            date: Date.now()
        }

        console.log(productData);

        const product = new productModel(productData);
        await product.save()

        res.json({ success: true, message: "Product Added" })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// function for list product
const listProducts = async (req, res) => {
    try {
        
        const products = await productModel.find({});
        res.json({success:true,products})

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// function for removing product
const removeProduct = async (req, res) => {
    try {
        
        await productModel.findByIdAndDelete(req.body.id)
        res.json({success:true,message:"Product Removed"})

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// function for tagging an existing product with seasons
const updateProductSeasons = async (req, res) => {
    try {

        const { id, seasons } = req.body
        const product = await productModel.findByIdAndUpdate(id, { seasons: parseSeasons(seasons) }, { new: true })
        if (!product) {
            return res.json({ success: false, message: "Product not found" })
        }

        res.json({ success: true, message: "Seasons Updated", seasons: product.seasons })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// function for adding, removing and reordering the photos of an existing product
const updateProductImages = async (req, res) => {
    try {

        const { id, order } = req.body
        const files = req.files || []

        const product = await productModel.findById(id)
        if (!product) {
            return res.json({ success: false, message: "Product not found" })
        }

        const entries = parseImageOrder(order, product.image, files.length)

        // Removed photos stay on Cloudinary: past orders still show them.
        product.image = await Promise.all(
            entries.map((entry) => typeof entry === 'string' ? entry : uploadImage(files[entry.file]))
        )
        await product.save()

        res.json({ success: true, message: "Photos Updated", image: product.image })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// function for single product info
const singleProduct = async (req, res) => {
    try {
        
        const { productId } = req.body
        const product = await productModel.findById(productId)
        res.json({success:true,product})

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

export { listProducts, addProduct, removeProduct, singleProduct, updateProductSeasons, updateProductImages }