module.exports = {
    testEnvironment: 'node',

    testMatch: [
        '**/tests/**/*.test.js'
    ],

    testTimeout: 120000,

    clearMocks: true,

    collectCoverageFrom: [
        'controllers/**/*.js',
        'middleware/**/*.js',
        'routes/**/*.js',
        'models/**/*.js',
        'app.js'
    ]
}