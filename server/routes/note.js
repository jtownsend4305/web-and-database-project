const express = require('express');
const Note = require('../models/note.js');
const router = express.Router();

router
    .get('/user/:userId', async (req, res) => {
        try {
            const notes = await Note.getNotesByUserId(req.params.userId);
            res.send(notes);
        } catch (err) {
            res.status(401).send({ message: err.message });
        }
    })
    .post('/create', async (req, res) => {
        try {
            const note = await Note.createNote(req.body);
            res.send(note);
        } catch (err) {
            res.status(401).send({ message: err.message });
        }
    })
    .get('/getNote/:id', async (req, res) => {
        try {
            const note = await Note.getNoteById(req.params.id);
            res.send(note);
        } catch (err) {
            res.status(401).send({ message: err.message });
        }
    })
    .put('/update/:id', async (req, res) => {
        try {
            const note = await Note.updateNote(req.params.id, req.body);
            res.send(note);
        } catch (err) {
            res.status(401).send({ message: err.message });
        }
    })
    .delete('/delete/:id', async (req, res) => {
        try {
            const result = await Note.deleteNote(req.params.id);
            res.send(result);
        } catch (err) {
            res.status(401).send({ message: err.message });
        }
    });

module.exports = router;