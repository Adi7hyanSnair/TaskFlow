
const Task = require('../models/Task')
const mongoose = require('mongoose')

// GET all tasks
const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find()
            .sort({ createdAt: -1 })

        res.status(200).json(tasks)
    } catch (error) {
        res.status(500).json({
            message: 'Failed to retrieve tasks'
        })
    }
}

// GET a single task
const getTask = async (req, res) => {
    try {
        const { id } = req.params

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: 'Invalid task ID'
            })
        }

        const task = await Task.findById(id)

        if (!task) {
            return res.status(404).json({
                message: 'Task not found'
            })
        }

        res.status(200).json(task)
    } catch (error) {
        res.status(500).json({
            message: 'Failed to retrieve task'
        })
    }
}

// POST a task
const createTask = async (req, res) => {
    try {
        const { title } = req.body || {}

        if (
            typeof title !== 'string' ||
            title.trim() === ''
        ) {
            return res.status(400).json({
                message: 'Task title is required'
            })
        }

        const task = await Task.create({
            title: title.trim()
        })

        res.status(201).json(task)
    } catch (error) {
        res.status(500).json({
            message: 'Failed to create task'
        })
    }
}

// PATCH a task
const updateTask = async (req, res) => {
    try {
        const { id } = req.params
        const { title, completed } = req.body || {}

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: 'Invalid task ID'
            })
        }

        const updates = {}

        if (title !== undefined) {
            if (
                typeof title !== 'string' ||
                title.trim() === ''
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

        const task = await Task.findByIdAndUpdate(
            id,
            { $set: updates },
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

        res.status(200).json(task)
    } catch (error) {
        res.status(500).json({
            message: 'Failed to update task'
        })
    }
}

// DELETE a task
const deleteTask = async (req, res) => {
    try {
        const { id } = req.params

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: 'Invalid task ID'
            })
        }

        const task = await Task.findByIdAndDelete(id)

        if (!task) {
            return res.status(404).json({
                message: 'Task not found'
            })
        }

        res.status(200).json({
            message: 'Task deleted successfully'
        })
    } catch (error) {
        res.status(500).json({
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


// const { randomUUID } = require('crypto')

// let tasks = []

// // GET — Retrieve all tasks
// const getTasks = (req, res) => {
//     res.status(200).json(tasks)
// }

// // POST — Create a task
// const createTask = (req, res) => {
//     const { title } = req.body

//     if (typeof title !== 'string' || title.trim() === '') {
//         return res.status(400).json({
//             message: 'Task title is required'
//         })
//     }

//     const newTask = {
//         id: randomUUID(),
//         title: title.trim(),
//         completed: false
//     }

//     tasks.push(newTask)

//     res.status(201).json(newTask)
// }

// // GET — Retrieve a specific task
// const getTask = (req, res) => {
//     const { id } = req.params

//     const task = tasks.find((item) => item.id === id)

//     if (!task) {
//         return res.status(404).json({
//             message: 'Task not found'
//         })
//     }

//     res.status(200).json(task)
// }

// // PATCH — Update a task
// const updateTask = (req, res) => {
//     const { id } = req.params
//     const { title, completed } = req.body

//     const task = tasks.find((item) => item.id === id)

//     if (!task) {
//         return res.status(404).json({
//             message: 'Task not found'
//         })
//     }

//     if (title !== undefined) {
//         if (typeof title !== 'string' || title.trim() === '') {
//             return res.status(400).json({
//                 message: 'Invalid task title'
//             })
//         }
//     }

//     if (completed !== undefined && typeof completed !== 'boolean') {
//         return res.status(400).json({
//             message: 'Completed must be a boolean'
//         })
//     }

//     if (title !== undefined) {
//         task.title = title.trim()
//     }

//     if (completed !== undefined) {
//         task.completed = completed
//     }

//     res.status(200).json(task)
// }

// // DELETE — Delete a task
// const deleteTask = (req, res) => {
//     const { id } = req.params

//     const task = tasks.find((item) => item.id === id)

//     if (!task) {
//         return res.status(404).json({
//             message: 'Task not found'
//         })
//     }

//     tasks = tasks.filter((item) => item.id !== id)

//     res.status(200).json({
//         message: 'Task deleted successfully'
//     })
// }


// // Export the controller functions
// module.exports = {
//     getTasks,
//     getTask,
//     createTask,
//     updateTask,
//     deleteTask
// }