import express from 'express';
import 'dotenv/config'
const app = express()
const port = 5000;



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
const db = mongoClient.db('mission_scic')
const mongoClientCollections = db.collections('users')

app.post('/users', async (req, res) => {
    const data = req.body;
    const result = await mongoClientCollections.insertOne(data)
    res.send(result)

})
app.get('/', (req, res) => {
    res.send('Hello world')
})

app.listen(port, (req, res) => {
    console.log(`Express server is runnig to: ${port}`)
})