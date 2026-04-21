const express = require('express');
const router = express.Router();

const backendAuthRoute = require('./auth/backend');
const dashboard = require('./products/dashboard');
const manageItems = require('./products/manageProductRoutes');
const inventory = require('./products/inventory');
const protect = require('./protectRoutes');
const categories = require('./products/categories')

router.use(backendAuthRoute);


router.use((req, res, next) => {
  const publicRoutes = ['/', '/login', '/staff/login', '/staff/signup', '/logout'];
  if (publicRoutes.includes(req.path)) return next();
  protect(req, res, next);
});


router.use(dashboard);
router.use(manageItems);
router.use(inventory);
router.use(categories);

module.exports = router;