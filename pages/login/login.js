const AuthService = require('../../utils/auth.js');

Page({
  data: {
    loading: false
  },

  onLoad() {
    // 检查是否已登录
    this.checkLogin();
  },

  onShow() {
    this.checkLogin();
  },

  // 检查登录状态
  checkLogin() {
    const token = AuthService.getToken();
    if (token) {
      // 验证token有效性
      AuthService.checkToken()
        .then(res => {
          if (res.valid) {
            // 已登录，跳转到首页
            wx.switchTab({
              url: '/pages/index/index'
            });
          } else {
            // token无效，清除本地存储
            AuthService.clearToken();
          }
        })
        .catch(() => {
          AuthService.clearToken();
        });
    }
  },

  // 微信登录
  onWeChatLogin() {
    if (this.data.loading) return;
    
    this.setData({ loading: true });
    
    AuthService.login()
      .then(res => {
        wx.showToast({
          title: '登录成功',
          icon: 'success'
        });
        
        // 登录成功，跳转到首页
        setTimeout(() => {
          wx.switchTab({
            url: '/pages/index/index'
          });
        }, 1500);
      })
      .catch(err => {
        console.error('登录失败:', err);
        wx.showToast({
          title: err.message || '登录失败',
          icon: 'none',
          duration: 2000
        });
      })
      .finally(() => {
        this.setData({ loading: false });
      });
  },

  // 跳过登录
  skipLogin() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  }
});