
require("dotenv").config();
const mongoose = require("mongoose");

const PlacementDrive = require("./models/PlacementDrive");

const recruiterId = "6af0204d5fa780023155f888";

const fixDriveOwners = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connected to MongoDB");

    // Find documents where createdBy is incorrectly stored as an object.
    const filter = {
      createdBy: { $type: "object" },
    };

    const count = await PlacementDrive.collection.countDocuments(filter);

    console.log("Incorrect documents found:", count);

    // Safety check: we expect exactly two existing drives.
    if (count !== 2) {
      console.log("Unexpected document count. No changes made.");
      return;
    }

    const result = await PlacementDrive.collection.updateMany(
      filter,
      {
        $set: {
          createdBy: new mongoose.Types.ObjectId(recruiterId),
        },
      }
    );

    console.log("Documents updated:", result.modifiedCount);

    const verification = await PlacementDrive.collection
      .find({})
      .project({ companyName: 1, createdBy: 1 })
      .toArray();

    console.log("Verification:");

    verification.forEach((drive) => {
      console.log({
        companyName: drive.companyName,
        createdBy: drive.createdBy.toString(),
        type: drive.createdBy._bsontype,
      });
    });

  } catch (error) {
    console.error("Correction failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }
};

fixDriveOwners();
