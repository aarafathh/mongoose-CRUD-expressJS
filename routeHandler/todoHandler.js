const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const todoSchema = require('../schemas/todoSchema');
const userSchema = require('../schemas/userSchema');
const { result } = require('lodash');
const checkLogin = require('../middlewares/checkLogin');
const { populate } = require('dotenv');

const Todo = new mongoose.model("Todo", todoSchema);
const User = new mongoose.model("User", userSchema);

router.get('/', checkLogin, async (req, res) => {
    const user = await Todo.find({})
    .populate("user", "name username")
    .select({
        __v: 0,
        date: 0
    }).limit(4);
    console.log('All todos: ', user);
    res.status(200).json({
        result: user,
        message: "all todos are fetched",
    });
});

// get active todos
router.get('/active', async (req, res) => {
    const todo = new Todo();
    const data = await todo.findActive();
    res.status(200).json({
        data
    });
});

//get active todos with callback
// no longer uses a callback in find
router.get('/active-callback', (req, res) => {
    const todo = new Todo();
    todo.findActiveCallback((err, data) => {
        res.status(200).json({
            data,
        });
});
});

router.get('/js', async (req, res) => {
    const data = await Todo.findByJS();
    res.status(200).json({
        data,
    });
});

router.get('/language', async (req, res) => {
    const data = await Todo.find().byLanguage("hossain");
    res.status(200).json({
        data,
    });
});

router.get('/:id', async (req, res) => {
    const user = await Todo.find({ _id: req.params.id});
    res.status(200).json({
        result: user
    })
});

router.post('/', checkLogin, async (req, res) => {
    const newTodo = new Todo({
        ...req.body,
        user: req.userId
    });
    try {
        const todo = await newTodo.save();
        await User.updateOne({
            _id: req.userId
        }, {
            $push: {
                todos: todo._id
            }
        });
        res.status(200).json({
            message: "Todo was inserted successfully",
        });
    } catch(err) {
        console.log(err);
        res.status(500).json({
            error: "there was a server side error",
        });

    }
});

router.post('/all', async (req, res) => {
    Todo.insertMany(req.body)
    .then(() => {
        res.status(200).json({
            message: "Todos were inserted successfully",
        });
    })
    .catch(() => {
        res.status(500).json({
            error: "there was a server side error",
        });
    });
});

router.put('/:id', async (req, res) => {

    /*Todo.updateOne(
        {_id: req.params.id},
        {
            $set: {
                status: "active",
            }
        })
        .exec()
        .then(() => {
            res.status(200).json({
                message: "One item updated"
            });
            }
        ).catch((err) => {
            console.error("Error updating fruit: ", err);
            }
        );*/
        Todo.findByIdAndUpdate(req.params.id,
            { title: "arafath and sanhaji sotry" },
            {
                new: true
            })
            .then( doc => {
                console.log('data', doc);
                res.status(200).json(
                    {
                        message: "updates uccccfull",
                    }
                )
            })
            .catch( err => {
                console.error('error updating');
            });
});

router.delete('/:id', async (req, res) => {
    const user = await Todo.deleteOne({ _id: req.params.id});
    res.status(200).json({
        message: 'Todo is deleted succeerfully'
    });
});

module.exports = router;