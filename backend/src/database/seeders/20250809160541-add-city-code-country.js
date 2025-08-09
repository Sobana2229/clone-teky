'use strict';
const fs = require('fs');
const path = require('path');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const countriesFilePath = path.join(__dirname, '../data/countriesData.json');
    const countriesData = JSON.parse(fs.readFileSync(countriesFilePath, 'utf8'));
    const countriesTimestamp = new Date();
    const countriesWithTimestamps = countriesData.map(item => ({
      ...item,
      createdAt: countriesTimestamp,
      updatedAt: countriesTimestamp
    }));
    await queryInterface.bulkInsert('Countries', countriesWithTimestamps, {});

    const statesFilePath = path.join(__dirname, '../data/statesData.json');
    const statesData = JSON.parse(fs.readFileSync(statesFilePath, 'utf8'));
    const statesTimestamp = new Date();
    const statesWithTimestamps = statesData.map(item => ({
      ...item,
      createdAt: statesTimestamp,
      updatedAt: statesTimestamp
    }));
    await queryInterface.bulkInsert('States', statesWithTimestamps, {});
    
    const citiesFilePath = path.join(__dirname, '../data/citiesData.json');
    const citiesData = JSON.parse(fs.readFileSync(citiesFilePath, 'utf8'));
    const citiesTimestamp = new Date();
    const citiesWithTimestamps = citiesData.map(item => ({
      ...item,
      createdAt: citiesTimestamp,
      updatedAt: citiesTimestamp
    }));
    await queryInterface.bulkInsert('Cities', citiesWithTimestamps, {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Countries', null, {});
    await queryInterface.bulkDelete('States', null, {});
    await queryInterface.bulkDelete('Cities', null, {});
  }
};
