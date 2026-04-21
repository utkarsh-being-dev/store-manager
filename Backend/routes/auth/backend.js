const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const userModel = require('../../db/schemas/userSchema');
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_here';

router.get('/', (req, res) => res.redirect('/login'));

router.get('/login', (req, res) => {
    res.render('login', {message: ""});
});

router.get('/staff/signup', (req, res) => {
    res.render('signup');
})

router.post('/staff/signup', async (req, res) => {

    try {

        const {name, email, password} = req.body;
        const existingUser = await userModel.findOne({ email });
        if(existingUser){
            return res.status(400).send('Email already in use');
        }

        const newUser = await userModel.create({
            name,
            email,
            password,
            role: 'staff'
        });
        console.log('Staff user created:', newUser);

        res.redirect('/')

    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).send('Server error while signing up');
    }
})

router.post('/staff/login', async (req, res) => {
    try {
        const {email, password} = req.body;

        // check user
        const user = await userModel.findOne({ email });
        if(!user || user.role != 'staff'){
            return res.render('login',{message:'No such staff exists'});
        }

        // check passsword
        const isMatch = await user.comparePassword(password);
        if(!isMatch){
            return res.render('login',{message:'Incorrect password'});
        }

        // Generate JWT
        const token = jwt.sign({userId: user._id, role: user.role}, JWT_SECRET, {expiresIn: '1h'});
        res.cookie('logintoken', token, {
            httpOnly: true,
            maxAge: 3600000,
        });
        return res.redirect('/dashboard');

    } catch (error) {
        console.log("Login error", error);
        res.status(500).send('Server error during login');
    }
})

router.get('/logout', (req, res) => {
    res.clearCookie('logintoken');
    res.redirect('/login');
})

module.exports = router;