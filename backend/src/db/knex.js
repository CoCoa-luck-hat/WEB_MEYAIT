// backend/src/db/knex.js
const knex = require('knex');
const knexConfig = require('../../knexfile');

const environment = process.env.NODE_ENV || 'development';
const connectionConfig = knexConfig[environment];

const knexInstance = knex(connectionConfig);

module.exports = knexInstance;
