// app.js
const { apiBase } = require('./config/settings.js')

App({
  globalData: {
    userInfo: null,
    apiBase: apiBase // 使用配置文件中的完整API路径
  },

  onLaunch() {
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 登录
    wx.login({
      success: res => {
        // 发送 res.code 到后台换取 openId, sessionKey, unionId
      }
    })
  }
})
