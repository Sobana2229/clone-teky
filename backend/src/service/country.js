const message = require('../constants/message')
const { Country } = require('../database/models')
const { List, Throw } = require('../../helper/response')

class ServiceCountry {
  static async list(pagination) {
    try {
      const { page, limit, offset } = pagination
      
      const totalData = await Country.count()
      const totalPage = Math.ceil(limit ? totalData / limit : 1)
      const data = await Country.findAll({
        attributes: ['id', 'phonecode', 'name', "emoji", 'emojiU', 'iso3'],
        offset,
        limit
      })
      const formattedData= data.map(c => ({
        value: c.id,
        label: `+${c.phonecode}`,
        name: c.name,
        emoji: c.emoji,
        iso: c.iso3,
      }));
      return new List(formattedData)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build()
    } catch (error) {
      throw error
    }
  }

  static async get(id) {
    try {
      const country = await Country.findByPk(id)
      if(!country) {
        throw new Throw()
          .customCode(404)
          .customMessage(message.not_found)
          .build()
      }
      return country
    } catch (error) {
      throw error
    }
  }
}

module.exports = ServiceCountry