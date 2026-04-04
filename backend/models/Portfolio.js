import mongoose from "mongoose";

const { Schema } = mongoose;

const stockSchema = new Schema({
  ticker: {
    type: String,
    required: true,
    uppercase: true,
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0.1
  }
});

const Stock = mongoose.model("Stock", stockSchema);

export default Stock;