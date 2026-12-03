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
const mongoClientCollections = db.collections('events')

app.post("/event", async (req, res) => {
    const data = req.body;

    const result = await mongoClientCollections.insertOne(data);

    res.send(result);
});

//https://localhost:5000/event
app.get('/', (req, res) => {
    res.send('Hello world')
})

app.listen(5000, () => {
    console.log("Server running on port 5000");
});