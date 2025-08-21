// 登录认证服务
const API_BASE = require('../config/settings').apiBase.replace(/\/$/, '');

class AuthService {
  constructor() {
    this.token = null;
    this.userInfo = null;
  }

  // 1. 小程序登录获取code
  async wxLogin() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: (res) => {
          if (res.code) {
            resolve(res.code);
          } else {
            reject(new Error('登录失败：' + res.errMsg));
          }
        },
        fail: reject
      });
    });
  }

  // 静态方法：小程序登录获取code
  static wxLogin() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: (res) => {
          if (res.code) {
            resolve(res.code);
          } else {
            reject(new Error('登录失败：' + res.errMsg));
          }
        },
        fail: reject
      });
    });
  }

  // 2. 发送code到后端换取openid和session_key
  async getSessionInfo(code) {
    try {
      const response = await new Promise((resolve, reject) => {
        wx.request({
          url: `${API_BASE}/auth/wx-login/`,
          method: 'POST',
          data: {
            code: code
          },
          header: {
            'Content-Type': 'application/json'
          },
          success: resolve,
          fail: reject
        });
      });

      if (response.statusCode === 200 && response.data) {
        return {
          openid: response.data.openid,
          session_key: response.data.session_key,
          token: response.data.token,
          user: response.data.user
        };
      } else {
        throw new Error('获取用户信息失败');
      }
    } catch (error) {
      console.error('获取session失败:', error);
      throw error;
    }
  }

  // 静态方法：发送code到后端换取openid和session_key
  static getSessionInfo(code) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: `${API_BASE.replace(/\/$/, '')}/auth/wx-login/`,
        method: 'POST',
        data: { code },
        header: {
          'Content-Type': 'application/json'
        },
        success: (response) => {
          if (response.statusCode === 200 && response.data) {
            resolve({
              openid: response.data.openid,
              session_key: response.data.session_key,
              token: response.data.token,
              user: response.data.user
            });
          } else {
            reject(new Error('获取用户信息失败'));
          }
        },
        fail: reject
      });
    });
  }

  // 3. 获取用户详细信息（可选）
  async getUserProfile() {
    return new Promise((resolve, reject) => {
      wx.getUserProfile({
        desc: '用于完善用户资料',
        success: resolve,
        fail: reject
      });
    });
  }

  // 4. 更新用户信息到后端
  async updateUserInfo(userInfo) {
    try {
      const token = await this.getToken();
      const response = await new Promise((resolve, reject) => {
        wx.request({
          url: `${API_BASE.replace(/\/$/, '')}/auth/update-profile/`,
          method: 'PUT',
          data: userInfo,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          success: resolve,
          fail: reject
        });
      });

      if (response.statusCode === 200) {
        this.userInfo = { ...this.userInfo, ...response.data };
        wx.setStorageSync('userInfo', this.userInfo);
        return response.data;
      }
    } catch (error) {
      console.error('更新用户信息失败:', error);
      throw error;
    }
  }

  // 5. 存储token到本地
  saveToken(token) {
    this.token = token;
    wx.setStorageSync('token', token);
  }

  // 6. 获取token
  async getToken() {
    if (this.token) return this.token;
    
    this.token = wx.getStorageSync('token');
    if (this.token) return this.token;
    
    // 如果没有token，重新登录
    await this.login();
    return this.token;
  }

  // 7. 检查登录状态
  async checkLoginStatus() {
    try {
      const token = await this.getToken();
      if (!token) return false;

      // 验证token有效性
      const response = await new Promise((resolve, reject) => {
        wx.request({
          url: `${API_BASE.replace(/\/$/, '')}/auth/check-token/`,
          method: 'GET',
          header: {
            'Authorization': `Bearer ${token}`
          },
          success: resolve,
          fail: reject
        });
      });

      return response.statusCode === 200;
    } catch (error) {
      console.error('检查登录状态失败:', error);
      return false;
    }
  }

  // 8. 完整的登录流程
  async login() {
    try {
      wx.showLoading({ title: '登录中...' });
      
      // 1. 获取code
      const code = await this.wxLogin();
      console.log('获取code成功:', code);
      
      // 2. 发送code到后端
      const sessionInfo = await this.getSessionInfo(code);
      console.log('获取session成功:', sessionInfo);
      
      // 3. 存储token
      this.saveToken(sessionInfo.token);
      this.userInfo = sessionInfo.user;
      wx.setStorageSync('userInfo', this.userInfo);
      
      wx.hideLoading();
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      });
      
      return sessionInfo;
    } catch (error) {
      wx.hideLoading();
      console.error('登录失败:', error);
      wx.showToast({
        title: '登录失败',
        icon: 'error'
      });
      throw error;
    }
  }

  // 静态方法：完整的登录流程
  static login() {
    return new Promise(async (resolve, reject) => {
      try {
        wx.showLoading({ title: '登录中...' });
        
        // 1. 获取code
        const code = await AuthService.wxLogin();
        console.log('获取code成功:', code);
        
        // 2. 发送code到后端
        const sessionInfo = await AuthService.getSessionInfo(code);
        console.log('获取session成功:', sessionInfo);
        
        // 3. 存储token
        wx.setStorageSync('token', sessionInfo.token);
        wx.setStorageSync('userInfo', sessionInfo.user);
        
        wx.hideLoading();
        wx.showToast({
          title: '登录成功',
          icon: 'success'
        });
        
        resolve(sessionInfo);
      } catch (error) {
        wx.hideLoading();
        console.error('登录失败:', error);
        wx.showToast({
          title: '登录失败',
          icon: 'error'
        });
        reject(error);
      }
    });
  }

  // 9. 退出登录
  async logout() {
    try {
      const token = await this.getToken();
      if (token) {
        // 通知后端登出
        wx.request({
          url: `${API_BASE.replace(/\/$/, '')}/auth/logout/`,
          method: 'POST',
          header: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          data: {
            refresh: wx.getStorageSync('refreshToken')
          }
        });
      }
    } catch (error) {
      console.error('登出失败:', error);
    } finally {
      // 清除本地数据
      this.token = null;
      this.userInfo = null;
      wx.removeStorageSync('token');
      wx.removeStorageSync('userInfo');
      wx.removeStorageSync('refreshToken');
      
      wx.showToast({
        title: '已退出登录',
        icon: 'success'
      });
    }
  }

  // 10. 获取用户信息
  getUserInfo() {
    if (!this.userInfo) {
      this.userInfo = wx.getStorageSync('userInfo');
    }
    return this.userInfo;
  }

  // 检查用户是否已登录
  isLoggedIn() {
    const token = wx.getStorageSync('token');
    return !!token;
  }

  // 静态方法：检查用户是否已登录
  static isLoggedIn() {
    const token = wx.getStorageSync('token');
    return !!token;
  }

  // 静态方法：获取token
  static getToken() {
    return wx.getStorageSync('token') || null;
  }

  // 保存用户信息
  saveUserInfo(userInfo) {
    this.userInfo = userInfo;
    wx.setStorageSync('userInfo', userInfo);
  }

  // 静态方法：保存用户信息
  static saveUserInfo(userInfo) {
    wx.setStorageSync('userInfo', userInfo);
  }

  // 获取用户信息
  getUserInfo() {
    if (!this.userInfo) {
      this.userInfo = wx.getStorageSync('userInfo');
    }
    return this.userInfo;
  }

  // 静态方法：获取用户信息
  static getUserInfo() {
    return wx.getStorageSync('userInfo') || null;
  }

  // 清除用户信息
  clearUserInfo() {
    this.userInfo = null;
    wx.removeStorageSync('userInfo');
  }

  // 静态方法：清除用户信息
  static clearUserInfo() {
    wx.removeStorageSync('userInfo');
  }

  // 获取认证请求头
  getAuthHeader() {
    const token = wx.getStorageSync('token');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  // 静态方法：获取认证请求头
  static getAuthHeader() {
    const token = AuthService.getToken();
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  // 获取带认证的请求配置
  getAuthRequest(url, method = 'GET', data = null) {
    const config = {
      url,
      method,
      header: this.getAuthHeader()
    };
    if (data && method !== 'GET') {
      config.data = data;
    }
    return config;
  }

  // 静态方法：获取带认证的请求配置
  static getAuthRequest(url, method = 'GET', data = null) {
    const token = AuthService.getToken();
    const config = {
      url,
      method,
      header: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };
    if (data && method !== 'GET') {
      config.data = data;
    }
    return config;
  }

  // 静态方法：清除token
  static clearToken() {
    wx.removeStorageSync('token');
    wx.removeStorageSync('refreshToken');
  }

  // 静态方法：检查token有效性
  static checkToken() {
    return new Promise((resolve, reject) => {
      const token = AuthService.getToken();
      if (!token) {
        resolve({ valid: false });
        return;
      }

      wx.request({
        url: `${API_BASE.replace(/\/$/, '')}/auth/check-token/`,
        method: 'GET',
        header: {
          'Authorization': `Bearer ${token}`
        },
        success: (res) => {
          resolve({ valid: res.statusCode === 200 });
        },
        fail: reject
      });
    });
  }

  // 静态方法：更新用户资料
  static updateProfile(data) {
    return new Promise((resolve, reject) => {
      const token = AuthService.getToken();
      if (!token) {
        reject(new Error('未登录'));
        return;
      }

      wx.request({
        url: `${API_BASE.replace(/\/$/, '')}/auth/update-profile/`,
        method: 'PUT',
        data: data,
        header: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data);
          } else {
            reject(new Error('更新失败'));
          }
        },
        fail: reject
      });
    });
  }
}

// 创建全局实例
const authService = new AuthService();

// 导出类本身，以便访问静态方法
module.exports = AuthService;