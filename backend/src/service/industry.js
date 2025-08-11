const message = require('../constants/message')
const { Industry } = require('../database/models')
const { List, Throw } = require('../../helper/response')

class ServiceIndustry {
  static async list(pagination) {
    try {
      const { page, limit, offset } = pagination
      
      const totalData = await Industry.count()
      const totalPage = Math.ceil(limit ? totalData / limit : 1)
      const data = await Industry.findAll({
        offset,
        limit
      })

      return new List(data)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build()
    } catch (error) {
      throw error
    }
  }
}

module.exports = ServiceIndustry