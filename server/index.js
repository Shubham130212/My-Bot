require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const port = process.env.PORT;

const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

app.post('/generate-response', async (req, res) => {

    const { prompt } = req.body;
    const data = await model.generateContent(prompt);
    const finalResponse = data.response.text();
    res.send(
        {
            status: true,
            message: "Response generated successfully",
            finalResponse
        }
    )
})

app.get('/', (req, res) => {
    res.send({
        status: true,
        message: 'Backend is running successfully!'
    });
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});