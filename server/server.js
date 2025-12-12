const express = require("express");
const app = express();
const cors = require("cors");
const Groq = require("groq-sdk");
const mongoose=require("mongoose")



require("dotenv").config();
app.use(cors());
app.use(express.json());


//mongoDB connection
const dbUrl= process.env.dbUrl

mongoose
  .connect(dbUrl)   
  .then(() => {
    console.log("Connected to the DB");
  })
  .catch((e) => {    
    console.log("Error: ", e);
  });

// Mongoose Schema
const History = require("./model");

const NEWS_API_KEY=process.env.NEWS_API_KEY

// Fetching Articles from News Data.
app.get("/", async (req, res) => {
  const topic = req.query.topic;

  if (!topic) {
    return res.status(400).json({ error: "Topic is required" });
  }

  try {
    const apiURL = `https://newsdata.io/api/1/latest?apikey=${NEWS_API_KEY}&q=${encodeURIComponent(topic)}`;

    const response = await fetch(apiURL);

  //  console.log("Response:::",response);
   const articles= await response.json();
  //  console.log("Data:::", articles);
   
    // Convert to frontend format
    const formatted = articles.results.map((item, index) => ({
      id: index + 1,
      title: item.title,
      source: item.source_name || "Unknown Source",
      snippet:
        item.description?.slice(0, 120) ||
        "No description available. Click full article to read more.",
      url: item.link,
    }));

    // Creating and saving to the DB.
    const saveHistory=await History.create({
      topic,
      fetchedArticles: formatted,
      generatedOutput: null,
    });
    if(saveHistory){
      console.log("Details Saved!!")
    }
    	// console.log("News::", formatted)
    res.status(200).json(formatted); // sending news articles to the client.
 
  } catch (err) {
    console.error("API ERROR:", err.message);
    res.status(500).json({ error: "Failed to fetch news" });
  }
});


const groqApiKey = process.env.GROQ_API_KEY;
const groqModel=process.env.GROQ_MODEL
const groq = new Groq({ apiKey: groqApiKey })

app.post("/", async (req, res) => {
  const { selectedArticles , topic} = req.body;
  // console.log("Selected ARTICLES::",selectedArticles);

    // validation.
  if (!Array.isArray(selectedArticles) || selectedArticles.length < 1) {
    return res.status(400).json({ error: "At least 1 article is required." });
  }

  // Detailed Articles Validation
  for (const art of selectedArticles) {
    if (
      typeof art?.id === "undefined" ||
      typeof art?.title !== "string" ||
      typeof art?.description !== "string"
    ) {
      return res
        .status(400)
        .json({ error: "Each article needs id, title, and description." });
    }
  }

  

  try {

    // A Dynamic Template prompt that will be sent to the LLM with the selected articles.
    const prompt = `
Generate hooks, caption, and image_prompt from these articles:
${JSON.stringify(selectedArticles, null, 2)}

Return JSON:
{
  "hooks": ["hook 1", "hook 2", "hook 3"],
  "caption": "an instagram-ready caption",
  "image_prompt": "a detailed AI image prompt"
}
`;
     
  // sending the inputs to the LLM
    const completion = await groq.chat.completions.create({
      model: groqModel || "llama-3.1-405b-reasoning" || "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const content = completion?.choices?.[0]?.message?.content?.trim() || "{}";
    const result = JSON.parse(content);

    // console.log("RESULT::::", result);
   
    // Saving the history or the generated output to the Db according to the topic.
    const historyEntry = await History.findOne({ topic }).sort({ createdAt: -1 });
    let saveHistory;
    if (historyEntry) {
      historyEntry.generatedOutput = result;
      await historyEntry.save();
    } else {
      // if in case the topic is not created at the first place then create new record here.
      saveHistory= await History.create({
        topic,
        fetchedArticles: selectedArticles,
        generatedOutput: result,
      });
    }
      // checking the history is saving or not.
    if(historyEntry && saveHistory){
      console.log("Found the topic and saved the output");
    }

    //sending the output to the frontend.
    res.status(200).json({ ...result });


  } catch (err) {
    console.error("GENERATION ERROR:", err);
    return res.status(500).json("Failed to generate content");
  }
});



// Localhost Port
const PORT=process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Mock Data
// app.get("/", async (req, res) => {
//   const topic = req.query.topic;

//   if (!topic) {
//     return res.status(400).json({ error: "Topic is required" });
//   }

//   try {
//     // Instead of calling the API, use mock data
//     const mockArticles = {
//       results: [
//         {
//           title: "Tech Giants Release New AI Tools",
//           source_name: "TechCrunch",
//           description:
//             "Major technology companies have unveiled new artificial intelligence products aimed at developers and businesses.",
//           link: "https://example.com/ai-tools",
//         },
//         {
//           title: "Global Markets Rally Amid Optimism",
//           source_name: "Reuters",
//           description:
//             "Stock markets around the world surged today as investors reacted positively to economic forecasts.",
//           link: "https://example.com/markets-rally",
//         },
//         {
//           title: "Climate Summit Reaches Historic Agreement",
//           source_name: "BBC News",
//           description:
//             "World leaders have agreed on a landmark deal to reduce carbon emissions significantly over the next decade.",
//           link: "https://example.com/climate-summit",
//         },
//         {
//           title: "Climate Summit Reaches Historic Agreement",
//           source_name: "BBC News",
//           description:
//             "World leaders have agreed on a landmark deal to reduce carbon emissions significantly over the next decade.",
//           link: "https://example.com/climate-summit",
//         },
//         {
//           title: "Climate Summit Reaches Historic Agreement",
//           source_name: "BBC News",
//           description:
//             "World leaders have agreed on a landmark deal to reduce carbon emissions significantly over the next decade.",
//           link: "https://example.com/climate-summit",
//         }
//       ],
//     };

//     // Convert to frontend format
//     const formatted = mockArticles.results.map((item, index) => ({
//       id: index + 1,
//       title: item.title,
//       source: item.source_name || "Unknown Source",
//       snippet:
//         item.description?.slice(0, 120) ||
//         "No description available. Click full article to read more.",
//       url: item.link,
//     }));

//     // console.log("News::", formatted);
//     res.status(200).json(formatted);
//   } catch (err) {
//     console.error("API ERROR:", err.message);
//     res.status(500).json({ error: "Failed to fetch news" });
//   }
// });


