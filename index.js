import express from "express";
import 'dotenv/config'
import cors from "cors";
const app = express()
const port = 5000;


app.use(cors());
app.use(express.json());
import { MongoClient } from 'mongodb';
const client = new MongoClient(process.env.MONGODB_URI);
export async function connectToMongoDB() {
    try {
        await client.connect();
        console.log("You successfully connected to MongoDB!");
        return client;
    } catch (err) {
        console.dir(err);
    }
}
const mongoClient = await connectToMongoDB()
const db = mongoClient.db('social-events')
const mongoClientCollections = db.collection('events')  // fixed: was db.collections(...) which returns a Promise, not a collection

app.post("/event", async (req, res) => {
    try {
        const data = req.body;

        const result = await mongoClientCollections.insertOne(data);

        res.status(201).json({ success: true, insertedId: String(result.insertedId) });
    } catch (error) {
        // JSON so the Next.js form can show your message instead of a generic fallback
        res.status(500).json({ message: error.message || "Failed to save event" });
    }
});

app.get("/event", async (req, res) => {
    try {
        const events = await mongoClientCollections.find({}).toArray();

        res.json(events);
    } catch (error) {
        res.status(500).json({ message: error.message || "Failed to fetch events" });
    }
});

//http://localhost:5000/event
app.get('/', (req, res) => {
    res.send('Hello world')
})

app.listen(5000, () => {
    console.log("Server running on port 5000");
});