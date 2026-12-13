import express from 'express';
import path from 'node:path';

const app = express();
const assetDir = path.resolve(process.cwd(), 'assets');
const indexHtmlPath = path.resolve(assetDir, 'index.html');

app.use(express.static(assetDir));

app.get('*splat', (req, res) => {
    res.sendFile(indexHtmlPath);
});

const PORT = process.env.PORT || 8080
app.listen(PORT, () => {
    console.log(`Serving frontend from http://localhost:${PORT}`);
});