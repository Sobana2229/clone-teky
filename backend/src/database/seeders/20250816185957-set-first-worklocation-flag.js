'use strict';
const { Organizations, WorkLocation } = require('../models'); 
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const organizations = await Organizations.findAll({ attributes: ['uuid'] });
    for (const org of organizations) {
      const workLocation = await WorkLocation.findOne({
        where: { organizationUuid: org.uuid },
        order: [['createdAt', 'ASC']]
      });
      if (workLocation) {
        await workLocation.update({ isAddressFilled: true });
      }
    }
  },

  async down (queryInterface, Sequelize) {
    await WorkLocation.update(
      { isAddressFilled: false },
      { where: {} }
    );
  }
};
