import { MAX_PRODUCT_IMAGES } from "../constants/productConstants.js"

// Works out a product's new photo list from what the admin sent.
//
// `order` lists the photos in display order: either a URL the product already
// has, or "new:<n>" for the n-th uploaded file. Returns the same list with
// placeholders turned into { file: n }, or throws with a message for the admin.
// Runs before anything is uploaded, so a bad request leaves nothing behind.
export const parseImageOrder = (order, currentImages, fileCount) => {
    let entries
    try {
        entries = typeof order === 'string' ? JSON.parse(order) : order
    } catch {
        throw new Error("Invalid photo order")
    }

    if (!Array.isArray(entries)) throw new Error("Invalid photo order")
    if (entries.length === 0) throw new Error("A product needs at least one photo")
    if (entries.length > MAX_PRODUCT_IMAGES) {
        throw new Error(`A product can have at most ${MAX_PRODUCT_IMAGES} photos`)
    }

    const usedFiles = new Set()
    const parsed = entries.map((entry) => {
        const match = typeof entry === 'string' && entry.match(/^new:(\d+)$/)
        if (match) {
            const file = Number(match[1])
            if (file >= fileCount || usedFiles.has(file)) throw new Error("Invalid photo order")
            usedFiles.add(file)
            return { file }
        }
        if (!currentImages.includes(entry)) {
            throw new Error("A photo no longer belongs to this product. Reload and try again")
        }
        return entry
    })

    if (usedFiles.size !== fileCount) throw new Error("Invalid photo order")
    return parsed
}
