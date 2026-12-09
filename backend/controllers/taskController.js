
const Task = require('../models/Task')
const mongoose = require('mongoose')

// GET all tasks belonging to the logged-in user
const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
            user: req.user._id
        }).sort({ createdAt: -1 })

        return res.status(200).json(tasks)

    } catch (error) {
        console.error(error.message)

        return res.status(500).json({
            message: 'Failed to retrieve tasks'
        })
    }
}


// GET a single task belonging to the logged-in user
const getTask = async (req, res) => {
    try {
        const { id } = req.params

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid task ID'
            })
        }

        const task = await Task.findOne({
            _id: id,
            user: req.user._id
        })

        if (!task) {
            return res.status(404).json({
                message: 'Task not found'
            })
        }

        return res.status(200).json(task)

    } catch (error) {
        console.error(error.message)

        return res.status(500).json({
            message: 'Failed to retrieve task'
        })
    }
}


// POST a new task for the logged-in user
const createTask = async (req, res) => {
    try {
        const { title } = req.body || {}

        if (
            typeof title !== 'string' ||
            !title.trim() ||
            title.trim().length > 200
        ) {
            return res.status(400).json({
                message: 'Task title must contain 1 to 200 characters'
            })
        }

        const task = await Task.create({
            title: title.trim(),
            completed: false,
            user: req.user._id
        })

        return res.status(201).json(task)

    } catch (error) {
        console.error(error.message)

        return res.status(500).json({
            message: 'Failed to create task'
        })
    }
}


// PATCH a task belonging to the logged-in user
const updateTask = async (req, res) => {
    try {
        const { id } = req.params
        const { title, completed } = req.body || {}

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid task ID'
            })
        }

        const updates = {}

        if (title !== undefined) {
            if (
                typeof title !== 'string' ||
                !title.trim() ||
                title.trim().length > 200
            ) {
                return res.status(400).json({
                    message: 'Invalid task title'
                })
            }

            updates.title = title.trim()
        }

        if (completed !== undefined) {
            if (typeof completed !== 'boolean') {
                return res.status(400).json({
                    message: 'Completed must be a boolean'
                })
            }

            updates.completed = completed
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: 'No valid fields to update'
            })
        }

        const task = await Task.findOneAndUpdate(
            {
                _id: id,
                user: req.user._id
            },
            {
                $set: updates
            },
            {
                new: true,
                runValidators: true
            }
        )

        if (!task) {
            return res.status(404).json({
                message: 'Task not found'
            })
        }

        return res.status(200).json(task)

    } catch (error) {
        console.error(error.message)

        return res.status(500).json({
            message: 'Failed to update task'
        })
    }
}


// DELETE a task belonging to the logged-in user
const deleteTask = async (req, res) => {
    try {
        const { id } = req.params

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid task ID'
            })
        }

        const task = await Task.findOneAndDelete({
            _id: id,
            user: req.user._id
        })

        if (!task) {
            return res.status(404).json({
                message: 'Task not found'
            })
        }

        return res.status(200).json({
            message: 'Task deleted successfully'
        })

    } catch (error) {
        console.error(error.message)

        return res.status(500).json({
            message: 'Failed to delete task'
        })
    }
}


module.exports = {
    getTasks,
    getTask,
    createTask,
    updateTask,
    deleteTask
}
