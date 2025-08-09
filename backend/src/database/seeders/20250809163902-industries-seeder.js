'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto'); // untuk generate UUID

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const industriesFilePath = path.join(__dirname, '../data/IndustriesData.json');
    const industriesData = JSON.parse(fs.readFileSync(industriesFilePath, 'utf8'));
    const timestamp = new Date();
    
    const industriesWithTimestamps = industriesData.map(item => ({
      uuid: crypto.randomUUID(), // generate UUID dari Node.js
      ...item,
      createdAt: timestamp,
      updatedAt: timestamp
    }));

    await queryInterface.bulkInsert('Industries', industriesWithTimestamps, {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Industries', null, {});
  }
};
