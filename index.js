import express from "express";
import 'dotenv/config'
import cors from "cors";
import { createRemoteJWKSet, jwtVerify } from "jose";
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

const verifyToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).send({ msg: "Unauthorized!" });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).send({ msg: "Unauthorized!" });
    }

    const JWKS = createRemoteJWKSet(
        new URL(`${process.env.CLIENT_URL}/api/auth/jwks`),
    );

    try {
        const { payload } = await jwtVerify(token, JWKS);

        next();
    } catch (error) {
        return res.status(500).send({ msg: "Server Error!" });
    }
};


const mongoClient = await connectToMongoDB()
const db = mongoClient.db('social-events')
const mongoClientCollections = db.collection('events')


app.post("/event", async (req, res) => {
    try {
        const data = req.body;

        const result = await mongoClientCollections.insertOne(data);

        res.status(201).json({ success: true, insertedId: String(result.insertedId) });
    } catch (error) {
     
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


import { ObjectId } from "mongodb";

// UPDATE EVENT
app.put("/event/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

        const updateData = req.body;

       
        delete updateData._id;
        delete updateData.createdAt;

        const result = await eventsCollection.updateOne(
            { _id: new ObjectId(id) },
            {
                $set: {
                    ...updateData,
                    updatedAt: new Date()
                }
            }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Event updated successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

app.delete("/event/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid event ID" });
        }

        const result = await eventsCollection.deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount === 0) {
            return res.status(404).json({ success: false, message: "Event not found" });
        }

        res.status(200).json({ success: true, message: "Event deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// JOIN
app.post("/event/:id/join", async (req, res) => {
    try {
        const { id } = req.params;
        const { email } = req.body;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid event ID" });
        }

        await eventsCollection.updateOne(
            { _id: new ObjectId(id) },
            { $addToSet: { participants: email } } // duplicate join hobe na
        );
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// MANAGE LIST
app.get("/manage", async (req, res) => {
    try {
        const { email } = req.query;
        const events = await eventsCollection
            .find({ $or: [{ createdBy: email }, { participants: email }] })
            .sort({ date: -1 })
            .toArray();
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


app.get('/', (req, res) => {
    res.send('Server is running ')
})

app.listen(5000, () => {
    console.log("Server running on port 5000");
});

export default app;