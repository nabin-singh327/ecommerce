import cloudinary from "../config/cloudinary.js";

// Admin only. Expects multipart/form-data with a single "image" file field.
// Uploads the in-memory buffer to Cloudinary via an upload_stream, and
// returns the hosted URL for the frontend to save on the product.
export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }

    const streamUpload = () =>
      new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "ecommerce-products" },
          (error, result) => {
            if (result) resolve(result);
            else reject(error);
          }
        );
        stream.end(req.file.buffer);
      });

    const result = await streamUpload();
    res.status(200).json({ url: result.secure_url, publicId: result.public_id });
  } catch (error) {
    res.status(500).json({ message: error.message || "Image upload failed" });
  }
};
