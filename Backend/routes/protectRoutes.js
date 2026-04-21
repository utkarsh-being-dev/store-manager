const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_here';

function authenticate (req, res, next) {
    const token = req.cookies.logintoken;

    if (!token) return res.redirect('/login');

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next(); 
    } catch (error) {
        return res.status(403).send('Invalid or expired token.');
    }

}

module.exports = authenticate;