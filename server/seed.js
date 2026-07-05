const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const Accommodation = require("./models/Accommodation");
const User = require("./models/User");

const imagesRoot = path.join(__dirname, "..", "frontend", "public", "images");
const validExtensions = [".jpg", ".jpeg", ".png", ".avif"];
const excludedFolders = ["host-images"];

const cities = ["Bali", "Japan", "Thailand", "Korea", "Vietnam", "Taiwan"];

const countryMap = {
  Bali: "Indonesia",
  Japan: "Japan",
  Thailand: "Thailand",
  Korea: "South Korea",
  Vietnam: "Vietnam",
  Taiwan: "Taiwan",
};

const hostNamesByCity = {
  Bali: ["Wayan Suartika", "Made Ayu Kartika", "Kadek Surya Dharma", "Putu Wirawan"],
  Japan: ["Hiroshi Tanaka", "Yuki Sato", "Aiko Watanabe", "Kenji Yamamoto"],
  Thailand: ["Somchai Srisuk", "Niran Boonmee", "Anong Charoenwong", "Chai Wattana"],
  Korea: ["Min-jun Kim", "Ji-woo Park", "Seo-yeon Lee", "Do-yoon Choi"],
  Vietnam: ["Nguyen Van An", "Tran Thi Mai", "Le Van Hoa", "Pham Thi Lan"],
  Taiwan: ["Chen Wei-Ting", "Lin Yu-Ting", "Wang Chia-Hao", "Huang Mei-Ling"],
};

const titleFromFolder = (folderName) => {
  return folderName
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const buildDescription = (title, city, type, guests) => {
  return `${title} is a beautifully kept ${type.toLowerCase()} in ${city}, ${
    countryMap[city]
  }, comfortably hosting up to ${guests} guests. Just steps away from local cafes, markets, and transport links, it's an ideal base whether you're here to relax, explore, or work remotely. Expect a clean, well-equipped space designed with real travelers in mind.`;
};

const buildListingsForCity = (city) => {
  const cityPath = path.join(imagesRoot, city);
  if (!fs.existsSync(cityPath)) return [];

  const entries = fs.readdirSync(cityPath, { withFileTypes: true });
  const listingFolders = entries.filter(
    (entry) => entry.isDirectory() && !excludedFolders.includes(entry.name)
  );

  return listingFolders
    .map((folder, index) => {
      const folderPath = path.join(cityPath, folder.name);
      const files = fs.readdirSync(folderPath);

      const usableFiles = files
        .filter((file) =>
          validExtensions.includes(path.extname(file).toLowerCase())
        )
        .filter((file) => !file.toLowerCase().includes("host"));

      if (usableFiles.length === 0) return null;

      const hostFile = files.find(
        (file) =>
          file.toLowerCase().includes("host") &&
          validExtensions.includes(path.extname(file).toLowerCase())
      );
      const hostImage = hostFile
        ? `/images/${city}/${folder.name}/${hostFile}`
        : null;

      const sortedFiles = usableFiles.sort((a, b) => {
        const aIsCover = a.toLowerCase().startsWith("cover");
        const bIsCover = b.toLowerCase().startsWith("cover");
        if (aIsCover && !bIsCover) return -1;
        if (!aIsCover && bIsCover) return 1;
        return 0;
      });

      const images = sortedFiles.map(
        (file) => `/images/${city}/${folder.name}/${file}`
      );

      const bedrooms = (index % 3) + 1;
      const bathrooms = Math.max(1, bedrooms - 1);
      const guests = bedrooms * 2;
      const price = 60 + index * 20 + bedrooms * 15;
      const title = titleFromFolder(folder.name);
      const type = bedrooms > 1 ? "Entire home" : "Private room";
      const cityHostNames = hostNamesByCity[city] || ["Host"];
      const hostName = cityHostNames[index % cityHostNames.length];

      return {
        title,
        location: city,
        description: buildDescription(title, city, type, guests),
        type,
        bedrooms,
        bathrooms,
        guests,
        price,
        amenities: ["wifi", "kitchen", "free parking"],
        images,
        hostImage,
        hostName,
        weeklyDiscount: 10,
        cleaningFee: 25,
        serviceFee: 20,
        occupancyTaxes: 15,
      };
    })
    .filter(Boolean);
};

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("mongo connected");

    let host = await User.findOne({ email: "host@example.com" });
    if (!host) {
      const hashedPassword = await bcrypt.hash("hostpassword123", 10);
      host = await User.create({
        username: "Zara Bennett",
        email: "host@example.com",
        password: hashedPassword,
        role: "host",
      });
      console.log("created demo host user");
    } else {
      if (host.username === "demo host" || host.username === "Zoe") {
        host.username = "Zara Bennett";
        await host.save();
      }
      console.log("using existing demo host user");
    }

    await Accommodation.deleteMany({});
    console.log("cleared existing accommodations");

    let allListings = [];
    for (const city of cities) {
      const listings = buildListingsForCity(city);
      allListings = allListings.concat(listings);
    }

    const withHost = allListings.map((listing) => ({
      ...listing,
      host: host._id,
    }));

    const created = await Accommodation.insertMany(withHost);
    console.log(
      `created ${created.length} listings across ${cities.length} cities`
    );

    await mongoose.disconnect();
    console.log("done");
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

run();
