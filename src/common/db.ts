import mongoose from "mongoose";

import { appConfig } from "./config";

export const connectToDatabase = async () => {
  mongoose.set("strictQuery", true);
  await mongoose.connect(appConfig.mongoUri);
};
