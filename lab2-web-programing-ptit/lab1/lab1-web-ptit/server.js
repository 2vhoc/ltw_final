const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();

app.use(cors());

app.use('/images', express.static(path.join(__dirname, 'src', 'images')));

const modelsPath = path.join(__dirname, 'src', 'modelData', 'models.js');
let modelsCode = fs.readFileSync(modelsPath, 'utf8');

modelsCode = modelsCode.replace('export default models;', 'module.exports = models;');

const moduleObj = { exports: {} };
const executeModels = new Function('module', 'exports', modelsCode);
executeModels(moduleObj, moduleObj.exports);
const models = moduleObj.exports;

app.get('/test/info', (req, res) => {
    res.json(models.schemaInfo());
});

app.get('/user/list', (req, res) => {
    res.json(models.userListModel());
});

app.get('/user/:id', (req, res) => {
    const id = req.params.id;
    const user = models.userModel(id);
    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
});

app.get('/photosOfUser/:id', (req, res) => {
    const id = req.params.id;
    const photos = models.photoOfUserModel(id);
    if (!photos || photos.length === 0) {
        return res.status(404).json({ error: "Photos not found" });
    }
    res.json(photos);
});

const port = 8080;
app.listen(port, () => {
    console.log(`Backend Server is running at http://localhost:${port}`);
});
