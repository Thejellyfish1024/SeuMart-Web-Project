import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { cloudinary, deleteCloudinaryImage } from "../config/cloudinary.js";
import fs from "fs";
import sellerModel from "../models/sellerModel.js";

// Helper function to clean up temporary files
const cleanupTempFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log("Temporary file cleaned up:", filePath);
    }
  } catch (error) {
    console.error("Error cleaning up temporary file:", error);
  }
};

const createToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

// Route for user login
const sellerLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await sellerModel.findOne({ email });
    if (!user) {
      return res.json({ success: false, message: "Seller doesn't exist" });
    }

    if (!user.isActive) {
      return res.json({ success: false, message: "Account is deactivated" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (isMatch) {
      // Update last login
      user.lastLogin = new Date();
      await user.save();

      const token = createToken(user);
      res.json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        message: "Seller logged in successfully",
      });
    } else {
      res.json({ success: false, message: "Invalid credentials, try again" });
    }
  } catch (error) {
    console.log("Seller Login Error", error);
    res.json({ success: false, message: error.message });
  }
};

// Route for user registration
const sellerRegister = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = "seller",
      address,
      isActive = true,
    } = req.body;
    const existingUser = await sellerModel.findOne({ email });
    if (existingUser) {
      return res.json({ success: false, message: "Seller already exists" });
    }

    // Validating email format & strong password
    if (!validator.isEmail(email)) {
      return res.json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    if (password.length < 8) {
      return res.json({
        success: false,
        message: "Password length should be equal or greater than 8",
      });
    }

    // Only allow admin role creation if the request comes from an admin
    if (role === "admin" && (!req.user || req.user.role !== "admin")) {
      return res.json({
        success: false,
        message: "Only admins can create admin accounts",
      });
    }

    // Hashing user password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new sellerModel({
      name,
      email,
      password: hashedPassword,
      role: role,
      isActive: isActive,
      address: address || {
        street: "",
        city: "",
        state: "",
        zipCode: "",
        country: "",
        phone: "",
      },
    });

    const user = await newUser.save();

    const token = createToken(user);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      message: "User registered successfully!",
    });
  } catch (error) {
    console.log("User Register Error", error);
    res.json({ success: false, message: error.message });
  }
};

const removeSeller = async (req, res) => {
  try {
    // First, find the user to get their avatar URL
    const user = await sellerModel.findById(req.body._id);

    if (!user) {
      return res.json({ success: false, message: "Seller not found" });
    }

    // Delete user's avatar from Cloudinary if exists
    if (user.avatar) {
      try {
        const deleteResult = await deleteCloudinaryImage(user.avatar);
        if (deleteResult.success) {
          console.log("Seller avatar deleted from Cloudinary successfully");
        } else {
          console.log(
            "Failed to delete seller avatar from Cloudinary:",
            deleteResult.message
          );
        }
      } catch (error) {
        console.log("Error deleting seller avatar from Cloudinary:", error);
        // Continue with user deletion even if avatar deletion fails
      }
    }

    // Delete the user from database
    await sellerModel.findByIdAndDelete(req.body._id);
    res.json({ success: true, message: "Seller deleted successfully" });
  } catch (error) {
    console.log("Removed seller Error", error);
    res.json({ success: false, message: error.message });
  }
};

const updateSeller = async (req, res) => {
  try {
    const { name, email, password, role, avatar, addresses, isActive } =
      req.body;

    const user = await sellerModel.findById(req?.params?.id);
    if (!user) {
      return res.json({ success: false, message: "Seller not found" });
    }

    if (name) user.name = name;
    if (email) {
      if (!validator.isEmail(email)) {
        return res.json({
          success: false,
          message: "Please enter a valid email address",
        });
      }
      user.email = email;
    }

    if (role) {
      // Only allow admin role updates if the requesting user is admin
      if (role === "admin" && (!req.user || req.user.role !== "admin")) {
        return res.json({
          success: false,
          message: "Only admins can assign admin role",
        });
      }
      user.role = role;
    }

    // Handle avatar update
    if (avatar !== undefined) {
      user.avatar = avatar;
    }

    // Handle new addresses array
    if (addresses) {
      user.addresses = addresses;
    }

    // Handle isActive field - only admins can change account status
    if (isActive !== undefined && req.user && req.user.role === "admin") {
      user.isActive = isActive;
    }

    if (password) {
      if (password.length < 8) {
        return res.json({
          success: false,
          message: "Password length should be equal or greater than 8",
        });
      }

      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    await user.save();

    res.json({ success: true, message: "User updated successfully" });
  } catch (error) {
    console.log("Update user Error", error);
    res.json({ success: false, message: error.message });
  }
};

const getSellers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role } = req.query;
    const skip = (page - 1) * limit;

    let filter = {};
    if (role) {
      filter.role = role;
    }

    const total = await sellerModel.countDocuments(filter);
    const users = await sellerModel
      .find(filter)
      .select("-password") // Exclude password from response
      // .populate("orders")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      total,
      users,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Avatar upload function
const uploadSellerAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded" });
    }

    // Upload image to Cloudinary using buffer stream
    const uploadToCloudinary = (file) =>
      new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "seumart/sellers",
            resource_type: "image",
            transformation: [
              { width: 400, height: 400, crop: "fill", gravity: "face" },
              { quality: "auto", fetch_format: "auto" },
            ],
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result.secure_url);
          }
        );
        stream.end(file.buffer); // send buffer instead of file path
      });

    const avatarUrl = await uploadToCloudinary(req.file);

    res.json({
      success: true,
      message: "Avatar uploaded successfully",
      avatarUrl,
    });
  } catch (error) {
    console.error("Avatar upload error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get user profile
const getSellerProfile = async (req, res) => {
  try {
    const user = await sellerModel
      .findById(req.user.id)
      .select("-password")
      .populate("orders");

    if (!user) {
      return res.json({ success: false, message: "Seller not found" });
    }

    const userProfile = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.addresses && user.addresses[0] ? user.addresses[0].phone : "",
      address:
        user.addresses && user.addresses[0] ? user.addresses[0].street : "",
      avatar: user.avatar,
      createdAt: user.createdAt,
      lastLogin: user.lastLogin,
      isActive: user.isActive,
      addresses: user.addresses,
    };

    res.json({ success: true, user: userProfile });
  } catch (error) {
    console.log("Get Profile Error", error);
    res.json({ success: false, message: error.message });
  }
};

// Update user profile
const updateSellerProfile = async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;
    const user = await sellerModel.findById(req.user.id);

    if (!user) {
      return res.json({ success: false, message: "Seller not found" });
    }

    if (name) user.name = name;
    if (email) {
      if (!validator.isEmail(email)) {
        return res.json({
          success: false,
          message: "Please enter a valid email address",
        });
      }

      // Check if email is already taken by another user
      const existingUser = await sellerModel.findOne({
        email: email,
        _id: { $ne: req.user.id },
      });
      if (existingUser) {
        return res.json({
          success: false,
          message: "Email is already taken by another seller",
        });
      }

      user.email = email;
    }

    // Handle phone and address - update the first address or create one
    if (phone || address) {
      if (!user.addresses || user.addresses.length === 0) {
        // Create a default address entry
        user.addresses = [
          {
            label: "Primary",
            street: address || "",
            city: "",
            state: "",
            zipCode: "",
            country: "",
            phone: phone || "",
            isDefault: true,
          },
        ];
      } else {
        // Update the first (primary) address
        if (phone) user.addresses[0].phone = phone;
        if (address) user.addresses[0].street = address;
      }
    }

    await user.save();

    res.json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone:
          user.addresses && user.addresses[0] ? user.addresses[0].phone : "",
        address:
          user.addresses && user.addresses[0] ? user.addresses[0].street : "",
        avatar: user.avatar,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.log("Update Profile Error", error);
    res.json({ success: false, message: error.message });
  }
};

// Create admin user (only accessible by existing admins)
const createAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if requesting user is admin
    if (req.user.role !== "admin") {
      return res.json({ success: false, message: "Admin access required" });
    }

    const existingUser = await sellerModel.findOne({ email });
    if (existingUser) {
      return res.json({ success: false, message: "User already exists" });
    }

    if (!validator.isEmail(email)) {
      return res.json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    if (password.length < 8) {
      return res.json({
        success: false,
        message: "Password length should be equal or greater than 8",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newAdmin = new sellerModel({
      name,
      email,
      password: hashedPassword,
      role: "admin",
    });

    const admin = await newAdmin.save();

    res.json({
      success: true,
      message: "Admin created successfully!",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.log("Create Admin Error", error);
    res.json({ success: false, message: error.message });
  }
};

export {
  sellerLogin,
  sellerRegister,
  getSellers,
  removeSeller,
  updateSeller,
  uploadSellerAvatar,
  getSellerProfile,
  updateSellerProfile,
  createAdmin,
};
