const mongoose = require("mongoose");

const ArticleSchema = new mongoose.Schema({
  id: Number,
  title: String,
  source: String,
  url: String,
});

const OutputSchema = new mongoose.Schema({
  hooks: [String],      
  caption: String,     
  image_prompt: String, 
        
});

const HistorySchema = new mongoose.Schema(
  {
    topic: {
      type: String,
      required: true,
    },

    fetchedArticles: {
      type: [ArticleSchema],
      default: [],
    },

    generatedOutput: {
      type: OutputSchema,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("model", HistorySchema);
