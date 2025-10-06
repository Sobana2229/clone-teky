if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

module.exports = {
  development: {
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    pool: {
      max: 15,
      min: 2,
      acquire: 90000,
      idle: 30000,
      evict: 1000,
      handleDisconnects: true
    },
    dialectOptions: {
      keepAlive: true,
      keepAliveInitialDelay: 0,
      statement_timeout: 60000,
      idle_in_transaction_session_timeout: 30000
    },
    logging: false,
    benchmark: true,
    retry: {
      match: [
        /ConnectionError/,
        /ConnectionRefusedError/,
        /ConnectionTimedOutError/,
        /TimeoutError/,
        /SequelizeConnectionError/,
        /SequelizeConnectionRefusedError/,
        /SequelizeHostNotFoundError/,
        /SequelizeHostNotReachableError/,
        /SequelizeInvalidConnectionError/,
        /SequelizeConnectionTimedOutError/
      ],
      max: 3
    }
  },
  production: {
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    pool: {
      max: 25,
      min: 5,
      acquire: 120000,
      idle: 60000,
      evict: 1000,
      handleDisconnects: true
    },
    dialectOptions: {
      keepAlive: true,
      keepAliveInitialDelay: 0,
      statement_timeout: 120000,
      idle_in_transaction_session_timeout: 60000,
      ssl: process.env.DB_SSL === 'true' ? {
        require: true,
        rejectUnauthorized: false
      } : false
    },
    logging: false,
    benchmark: false,
    retry: {
      match: [
        /ConnectionError/,
        /ConnectionRefusedError/,
        /ConnectionTimedOutError/,
        /TimeoutError/,
        /SequelizeConnectionError/,
        /SequelizeConnectionRefusedError/,
        /SequelizeHostNotFoundError/,
        /SequelizeHostNotReachableError/,
        /SequelizeInvalidConnectionError/,
        /SequelizeConnectionTimedOutError/
      ],
      max: 5
    }
  }
};