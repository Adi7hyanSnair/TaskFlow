
process.env.NODE_ENV = 'test'

process.env.JWT_SECRET =
    'taskflow-test-only-secret-not-for-production'

process.env.JWT_EXPIRES_IN = '1h'

process.env.TRUST_PROXY = '0'

const request = require('supertest')
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const {
    MongoMemoryServer
} = require('mongodb-memory-server')

const app = require('../app')
const User = require('../models/User')
const Task = require('../models/Task')

let mongoServer

let tokenA
let tokenB
let taskId

const userA = {
    name: 'User A',
    email: 'usera@example.com',
    password: 'TaskFlow123!'
}

const userB = {
    name: 'User B',
    email: 'userb@example.com',
    password: 'TaskFlow456!'
}

// Start an isolated test database
beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create()

    await mongoose.connect(
    mongoServer.getUri(),
    {
        runtimeAdapters: {
            os: require('os')
        }
    }
)

    await User.init()
    await Task.init()
})

// Reset data before every test
beforeEach(async () => {
    await Task.deleteMany({})
    await User.deleteMany({})

    const responseA = await request(app)
        .post('/api/auth/register')
        .send(userA)

    const responseB = await request(app)
        .post('/api/auth/register')
        .send(userB)

    expect(responseA.statusCode).toBe(201)
    expect(responseB.statusCode).toBe(201)

    tokenA = responseA.body.token
    tokenB = responseB.body.token

    const taskResponse = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
            title: 'User A personal task'
        })

    expect(taskResponse.statusCode).toBe(201)

    taskId = taskResponse.body._id
})

// Close database connections after tests
afterAll(async () => {
    await mongoose.disconnect()

    if (mongoServer) {
        await mongoServer.stop()
    }
})

describe('Health check', () => {

    test('GET /health returns 200', async () => {
        const response = await request(app)
            .get('/health')

        expect(response.statusCode).toBe(200)
        expect(response.body.status).toBe('ok')
    })

})

describe('Authentication API', () => {

    test('Registers a new user', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'User C',
                email: 'userc@example.com',
                password: 'TaskFlow789!'
            })

        expect(response.statusCode).toBe(201)
        expect(response.body.token).toBeDefined()
        expect(response.body.password).toBeUndefined()
    })

    test('Rejects duplicate email', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send(userA)

        expect(response.statusCode).toBe(409)
    })

    test('Rejects a short password', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Invalid User',
                email: 'invalid@example.com',
                password: '123'
            })

        expect(response.statusCode).toBe(400)
    })

    test('Stores a hashed password', async () => {
        const user = await User.findOne({
            email: userA.email
        }).select('+password')

        expect(user.password)
            .not.toBe(userA.password)

        const matches = await bcrypt.compare(
            userA.password,
            user.password
        )

        expect(matches).toBe(true)
    })

    test('Logs in with valid credentials', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: userA.email,
                password: userA.password
            })

        expect(response.statusCode).toBe(200)
        expect(response.body.token).toBeDefined()
    })

    test('Rejects incorrect password', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: userA.email,
                password: 'wrong-password'
            })

        expect(response.statusCode).toBe(401)
    })

    test('Returns authenticated user', async () => {
        const response = await request(app)
            .get('/api/auth/me')
            .set(
                'Authorization',
                `Bearer ${tokenA}`
            )

        expect(response.statusCode).toBe(200)
        expect(response.body.email).toBe(userA.email)
        expect(response.body.password).toBeUndefined()
    })

    test('Rejects an invalid JWT', async () => {
        const response = await request(app)
            .get('/api/tasks')
            .set(
                'Authorization',
                'Bearer invalid-token'
            )

        expect(response.statusCode).toBe(401)
    })

    test('Rejects an expired JWT', async () => {
        const user = await User.findOne({
            email: userA.email
        })

        const expiredToken = jwt.sign(
            {},
            process.env.JWT_SECRET,
            {
                subject: user._id.toString(),
                expiresIn: -1,
                algorithm: 'HS256'
            }
        )

        const response = await request(app)
            .get('/api/tasks')
            .set(
                'Authorization',
                `Bearer ${expiredToken}`
            )

        expect(response.statusCode).toBe(401)
    })

})

describe('Task API', () => {

    test('Rejects unauthenticated requests', async () => {
        const response = await request(app)
            .get('/api/tasks')

        expect(response.statusCode).toBe(401)
    })

    test('Creates a task', async () => {
        const response = await request(app)
            .post('/api/tasks')
            .set(
                'Authorization',
                `Bearer ${tokenA}`
            )
            .send({
                title: 'Learn automated testing'
            })

        expect(response.statusCode).toBe(201)

        expect(response.body.title)
            .toBe('Learn automated testing')

        expect(response.body.completed).toBe(false)
        expect(response.body.user).toBeDefined()
    })

    test('Rejects an empty task title', async () => {
        const response = await request(app)
            .post('/api/tasks')
            .set(
                'Authorization',
                `Bearer ${tokenA}`
            )
            .send({
                title: '   '
            })

        expect(response.statusCode).toBe(400)
    })

    test('Returns only the users own tasks', async () => {
        const response = await request(app)
            .get('/api/tasks')
            .set(
                'Authorization',
                `Bearer ${tokenA}`
            )

        expect(response.statusCode).toBe(200)
        expect(response.body).toHaveLength(1)
        expect(response.body[0]._id).toBe(taskId)
    })

    test('Retrieves an individual task', async () => {
        const response = await request(app)
            .get(`/api/tasks/${taskId}`)
            .set(
                'Authorization',
                `Bearer ${tokenA}`
            )

        expect(response.statusCode).toBe(200)
        expect(response.body._id).toBe(taskId)
    })

    test('Updates an existing task', async () => {
        const response = await request(app)
            .patch(`/api/tasks/${taskId}`)
            .set(
                'Authorization',
                `Bearer ${tokenA}`
            )
            .send({
                completed: true
            })

        expect(response.statusCode).toBe(200)
        expect(response.body.completed).toBe(true)
    })

    test('Rejects invalid completed value', async () => {
        const response = await request(app)
            .patch(`/api/tasks/${taskId}`)
            .set(
                'Authorization',
                `Bearer ${tokenA}`
            )
            .send({
                completed: 'yes'
            })

        expect(response.statusCode).toBe(400)
    })

    test('Deletes an existing task', async () => {
        const response = await request(app)
            .delete(`/api/tasks/${taskId}`)
            .set(
                'Authorization',
                `Bearer ${tokenA}`
            )

        expect(response.statusCode).toBe(200)

        const deletedTask = await Task.findById(taskId)

        expect(deletedTask).toBeNull()
    })

})

describe('Task ownership and authorization', () => {

    test('User B cannot list User A tasks', async () => {
        const response = await request(app)
            .get('/api/tasks')
            .set(
                'Authorization',
                `Bearer ${tokenB}`
            )

        expect(response.statusCode).toBe(200)
        expect(response.body).toHaveLength(0)
    })

    test('User B cannot retrieve User A task', async () => {
        const response = await request(app)
            .get(`/api/tasks/${taskId}`)
            .set(
                'Authorization',
                `Bearer ${tokenB}`
            )

        expect(response.statusCode).toBe(404)
    })

    test('User B cannot update User A task', async () => {
        const response = await request(app)
            .patch(`/api/tasks/${taskId}`)
            .set(
                'Authorization',
                `Bearer ${tokenB}`
            )
            .send({
                completed: true
            })

        expect(response.statusCode).toBe(404)

        const task = await Task.findById(taskId)

        expect(task.completed).toBe(false)
    })

    test('User B cannot delete User A task', async () => {
        const response = await request(app)
            .delete(`/api/tasks/${taskId}`)
            .set(
                'Authorization',
                `Bearer ${tokenB}`
            )

        expect(response.statusCode).toBe(404)

        const task = await Task.findById(taskId)

        expect(task).not.toBeNull()
    })

    test('Users cannot transfer task ownership', async () => {
        const otherUser = await User.findOne({
            email: userB.email
        })

        const response = await request(app)
            .patch(`/api/tasks/${taskId}`)
            .set(
                'Authorization',
                `Bearer ${tokenA}`
            )
            .send({
                title: 'Updated title',
                user: otherUser._id.toString()
            })

        expect(response.statusCode).toBe(200)

        const originalUser = await User.findOne({
            email: userA.email
        })

        expect(response.body.user)
            .toBe(originalUser._id.toString())
    })

})
