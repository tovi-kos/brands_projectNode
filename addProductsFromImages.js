import mongoose from "mongoose";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { brandsModel } from "./models/brands.js";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

// פונקציה לזיהוי מגדר וקטגוריה לפי שם הקובץ
function categorizeProduct(fileName) {
    const nameLower = fileName.toLowerCase();

    // זיהוי מגדר
    let gender = [];
    if (nameLower.includes('men') && !nameLower.includes('women')) {
        gender = ['Men'];
    } else if (nameLower.includes('women')) {
        gender = ['Women'];
    } else if (nameLower.includes('kid') || nameLower.includes('babies') || nameLower.includes('little ones')) {
        gender = ['Kids'];
    } else if (nameLower.includes('jeans') || nameLower.includes('shirt') || nameLower.includes('hoodie') ||
               nameLower.includes('dress') || nameLower.includes('coat') || nameLower.includes('tommy') ||
               nameLower.includes('elegant')) {
        gender = ['Women', 'Men']; // בגדים כלליים
    } else {
        gender = ['Accessories']; // ברירת מחדל
    }

    // זיהוי קטגוריה
    let category = 'Accessories';
    if (nameLower.includes('jeans') || nameLower.includes('dress') || nameLower.includes('shirt') ||
        nameLower.includes('hoodie') || nameLower.includes('coat') || nameLower.includes('sleeve')) {
        category = 'Clothing';
    } else if (nameLower.includes('shoe') || nameLower.includes('slipper')) {
        category = 'Shoes';
    } else if (nameLower.includes('watch')) {
        category = 'Watches';
    } else if (nameLower.includes('perfume') || nameLower.includes('bottle')) {
        category = 'Perfumes';
    } else if (nameLower.includes('bag')) {
        category = 'Bags';
    } else if (nameLower.includes('necklace') || nameLower.includes('earring') || nameLower.includes('inlaid')) {
        category = 'Jewelry';
    } else if (nameLower.includes('sunglasses') || nameLower.includes('mask')) {
        category = 'Accessories';
    } else if (nameLower.includes('sock')) {
        category = 'Socks';
    } else if (nameLower.includes('nail polish')) {
        category = 'Beauty';
    }

    // זיהוי מותג
    let brand = 'VIVA';
    if (nameLower.includes('adidas')) brand = 'Adidas';
    else if (nameLower.includes('nike')) brand = 'Nike';
    else if (nameLower.includes('tommy')) brand = 'Tommy';
    else if (nameLower.includes('nautica')) brand = 'Nautica';
    else if (nameLower.includes('gant')) brand = 'Gant';
    else if (nameLower.includes('levis')) brand = 'Levis';
    else if (nameLower.includes('pandora')) brand = 'Pandora';
    else if (nameLower.includes('lacoste')) brand = 'Lacoste';
    else if (nameLower.includes('tous')) brand = 'Tous';
    else if (nameLower.includes('disney')) brand = 'Disney';
    else if (nameLower.includes('potter')) brand = 'Harry Potter';

    return { gender, category, brand };
}

// פונקציה ליצירת מחיר רנדומלי
function generatePrice(category) {
    const priceRanges = {
        'Clothing': [100, 500],
        'Shoes': [200, 600],
        'Watches': [300, 1500],
        'Perfumes': [150, 800],
        'Bags': [150, 700],
        'Jewelry': [100, 1000],
        'Accessories': [50, 300],
        'Socks': [20, 80],
        'Beauty': [30, 200]
    };

    const range = priceRanges[category] || [50, 300];
    return Math.floor(Math.random() * (range[1] - range[0]) + range[0]);
}

// פונקציה ליצירת מידות
function generateSizes(category, gender) {
    if (category === 'Clothing') {
        if (gender.includes('Kids')) return ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y'];
        return ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    } else if (category === 'Shoes') {
        if (gender.includes('Kids')) return ['25', '26', '27', '28', '29', '30'];
        return ['36', '37', '38', '39', '40', '41', '42', '43', '44'];
    } else if (category === 'Socks') {
        return ['One Size'];
    }
    return ['One Size'];
}

async function addProductsFromImages() {
    try {
        // התחברות ל-MongoDB
        await mongoose.connect(process.env.DB_URI);
        console.log("✅ Connected to MongoDB");

        // קריאת תיקיית התמונות
        const imagesDir = path.join(__dirname, 'files', 'images');
        const files = fs.readdirSync(imagesDir);

        // סינון קבצי תמונות בלבד
        const imageFiles = files.filter(file => {
            const ext = path.extname(file).toLowerCase();
            return ['.jpg', '.jpeg', '.png', '.gif'].includes(ext) &&
                   file !== 'Thumbs.db';
        });

        console.log(`📸 Found ${imageFiles.length} images to process`);
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

        let addedCount = 0;
        let skippedCount = 0;

        for (const imageFile of imageFiles) {
            const productName = path.parse(imageFile).name; // שם ללא סיומת

            // בדיקה אם המוצר כבר קיים
            const existing = await brandsModel.findOne({ modelBrand: productName });
            if (existing) {
                console.log(`⏭️  Skipped: ${productName} (already exists)`);
                skippedCount++;
                continue;
            }

            // קטגוריזציה אוטומטית
            const { gender, category, brand } = categorizeProduct(productName);
            const price = generatePrice(category);
            const sizes = generateSizes(category, gender);

            // יצירת מוצר חדש
            const product = new brandsModel({
                nameBrand: brand,
                modelBrand: productName,
                productionDate: new Date(),
                srcImg: imageFile,
                price: price,
                gender: gender,
                category: category,
                size: sizes
            });

            await product.save();
            console.log(`✅ Added: ${productName}`);
            console.log(`   Brand: ${brand} | Category: ${category} | Gender: ${gender.join(', ')} | Price: ₪${price}`);
            addedCount++;
        }

        console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log(`🎉 Summary:`);
        console.log(`   ✅ Added: ${addedCount} products`);
        console.log(`   ⏭️  Skipped: ${skippedCount} products (already exist)`);
        console.log(`   📦 Total: ${imageFiles.length} images processed`);
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

        process.exit(0);
    } catch (err) {
        console.error("❌ Error:", err);
        process.exit(1);
    }
}

addProductsFromImages();
