const express = require('express');
const https = require('https');
const fs = require('fs');
const path = require('path');
const ejs = require('ejs');
const cookieParser = require('cookie-parser');

require('dotenv').config();

const app = express();

//Middlewares
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

//EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

//Connections
const connectDB = require('./db/dbConnection');
connectDB();

//Routes
const AllRoutes = require('./routes/combinedRoutes');
app.use(AllRoutes)


const sslServer = https.createServer({
    key: fs.readFileSync(path.join(__dirname, 'ssl', 'key.pem')),
    cert: fs.readFileSync(path.join(__dirname, 'ssl','cert.pem')),
},app)

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.clear();
    console.log(`HTTP Server running on http://localhost:${PORT}`);
})