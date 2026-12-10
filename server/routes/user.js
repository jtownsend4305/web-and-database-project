const express = require('express');
const User = require('../models/user.js');
const router = express.Router();

router
    .post('/register', async (req, res) => {
        try {
            const user = await User.register(req.body);
            res.send({ ...user, password_hash: undefined });
        } catch (err) {
            res.status(401).send({ message: err.message });
        }
    })
    .post('/login', async (req, res) => {
        try {
            const user = await User.login(req.body);
            res.send({ ...user, password_hash: undefined });
        } catch (err) {
            res.status(401).send({ message: err.message });
        }
    })
    .put('/update/:id', async (req, res) => {
        try {
            const user = await User.updateUser(req.params.id, req.body);
            res.send({ ...user, password_hash: undefined });
        } catch (err) {
            res.status(401).send({ message: err.message });
        }
    })
    .delete('/delete/:id', async (req, res) => {
        try {
            const result = await User.deleteUser(req.params.id);
            res.send(result);
        } catch (err) {
            res.status(401).send({ message: err.message });
        }
    });

module.exports = router;