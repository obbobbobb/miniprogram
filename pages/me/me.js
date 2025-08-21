const AuthService = require('../../utils/auth.js')

Page({
  data: {
    isLogin: false,
    avatarUrl: '',
    nickName: '',
    userInfo: null
  },

  onLoad: function() {
    // 检查登录状态
    this.checkLoginStatus();
  },

  onShow: function() {
    this.checkLoginStatus();
  },

  onPullDownRefresh: function() {
    this.checkLoginStatus(() => {
      wx.stopPullDownRefresh();
    });
  },

  checkLoginStatus: function(callback) {
    const isLogin = AuthService.isLoggedIn()
    const userInfo = AuthService.getUserInfo()
    
    this.setData({
      isLogin,
      userInfo: userInfo || null,
      avatarUrl: userInfo && userInfo.avatarUrl ? userInfo.avatarUrl : '/images/default-avatar.png',
      nickName: userInfo && userInfo.nickName ? userInfo.nickName : '微信用户'
    });
    
    if (callback) callback();
  },

  onLogin: function() {
    wx.navigateTo({
      url: '/pages/login/login'
    });
  },

  onRegister: function() {
    wx.navigateTo({
      url: '/pages/register/register'
    });
  },

  onLogout: function() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({
            title: '退出中...'
          });
          
          AuthService.logout()
            .then(() => {
              wx.hideLoading();
              this.setData({
                isLogin: false,
                avatarUrl: '/images/default-avatar.png',
                nickName: '微信用户',
                userInfo: null
              });
              wx.showToast({
                title: '已退出',
                icon: 'success'
              });
            })
            .catch(err => {
              wx.hideLoading();
              wx.showToast({
                title: '退出失败',
                icon: 'none'
              });
            });
        }
      }
    });
  }
})