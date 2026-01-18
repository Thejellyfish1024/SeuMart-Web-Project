import categoryModel from "../models/categoryModel.js";
import { cloudinary, deleteCloudinaryImage } from "../config/cloudinary.js";

// Helper: upload file buffer to Cloudinary
const uploadToCloudinary = (file, folder = "seumart/categories") =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [
          { width: 400, height: 400, crop: "fill" },
          { quality: "auto", fetch_format: "auto" },
        ],
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result.secure_url);
      }
    );
    stream.end(file.buffer);
  });

// Create category
const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    // Check if category already exists
    const existingCategory = await categoryModel.findOne({
      name: { $regex: new RegExp(`^${name}$`, "i") },
    });

    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: "Category already exists",
      });
    }

    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Category image is required" });
    }

    const imageUrl = await uploadToCloudinary(req.file);

    const newCategory = new categoryModel({
      name,
      image: imageUrl,
      description: description || "",
    });

    await newCategory.save();

    res.json({
      success: true,
      message: "Category created successfully",
      category: newCategory,
    });
  } catch (error) {
    console.error("Create category error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Update category
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, isActive } = req.body;

    const category = await categoryModel.findById(id);
    if (!category)
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });

    // Check name uniqueness if changed
    if (name && name !== category.name) {
      const existingCategory = await categoryModel.findOne({
        name: { $regex: new RegExp(`^${name}$`, "i") },
        _id: { $ne: id },
      });
      if (existingCategory) {
        return res
          .status(400)
          .json({ success: false, message: "Category name already exists" });
      }
    }

    let imageUrl = category.image;

    if (req.file) {
      // Delete old image
      if (category.image) {
        await deleteCloudinaryImage(category.image);
      }
      // Upload new image
      imageUrl = await uploadToCloudinary(req.file);
    }

    const updatedCategory = await categoryModel.findByIdAndUpdate(
      id,
      {
        name: name || category.name,
        image: imageUrl,
        description:
          description !== undefined ? description : category.description,
        isActive: isActive !== undefined ? isActive : category.isActive,
      },
      { new: true }
    );

    res.json({
      success: true,
      message: "Category updated successfully",
      category: updatedCategory,
    });
  } catch (error) {
    console.error("Update category error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get all categories
const getCategories = async (req, res) => {
  try {
    const categories = await categoryModel
      .find({ isActive: true })
      .sort({ createdAt: -1 });
    res.json({ success: true, categories });
  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get single category
const getCategory = async (req, res) => {
  try {
    const category = await categoryModel.findById(req.params.id);
    if (!category)
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    res.json({ success: true, category });
  } catch (error) {
    console.error("Get category error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Soft delete category
const deleteCategory = async (req, res) => {
  try {
    const category = await categoryModel.findById(req.params.id);
    if (!category)
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });

    await categoryModel.findByIdAndUpdate(req.params.id, { isActive: false });

    res.json({ success: true, message: "Category deleted successfully" });
  } catch (error) {
    console.error("Delete category error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export {
  createCategory,
  getCategories,
  getCategory,
  updateCategory,
  deleteCategory,
};
