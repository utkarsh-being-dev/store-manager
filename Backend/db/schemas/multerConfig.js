const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        try {
            const itemName = req.body.name?.trim();

            if (!itemName) {
                return cb(new Error("Item name is required before uploading"));
            }

            // Build the directory path
            const uploadPath = path.join(__dirname, '..', '..', 'uploads', itemName);

            // Check if folder exists; if not, create it
            if (!fs.existsSync(uploadPath)) {
                fs.mkdirSync(uploadPath, { recursive: true });
            }

            // Pass the folder path to Multer
            cb(null, uploadPath);
        } catch (err) {
            cb(err);
        }
    },

    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + file.originalname;
        cb(null, uniqueName);
    }
});

const upload = multer({ storage });

module.exports = upload;
