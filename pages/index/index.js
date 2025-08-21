import api, {products, categories, banners} from '../../config/settings'
const AuthService = require('../../utils/auth.js')
// 引入图片处理工具
const ImageUtils = require('../../utils/image.js');

Page({
  data: {
    goodsList: [],
    banners: [],
    categories: [],
    loading: false
  },
  
  onPullDownRefresh: function() {
    this.getGoodsList(() => {
      wx.stopPullDownRefresh();
    });
  },

  onLoad(){
    this.getGoodsList()
    this.getBanners()
    this.getCategories()
  },

  onShow() {
    // 页面显示时的逻辑（如有需要可以添加）
  },
  
  getCategories: function() {
    wx.request({
      url: `${categories}/`,
      method: 'GET',
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        if (res.statusCode === 200) {
          const data = Array.isArray(res.data) ? res.data : res.data.results || []
          this.setData({
            categories: data
          })
        }
      },
      fail: (err) => {
        console.error('分类请求失败:', err)
      }
    })
  },
  
  getBanners: function() {
    wx.request({
      url: `${banners}/`,
      method: 'GET',
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        if (res.statusCode === 200) {
          const data = Array.isArray(res.data) ? res.data : res.data.results || []
          this.setData({
            banners: data
          })
        }
      },
      fail: (err) => {
        console.error('轮播图请求失败:', err)
      }
    })
  },
  
  getGoodsList: function(callback) {
    this.setData({ loading: true });
    
    wx.request({
      url: `${products}/`,
      method: 'GET',
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        if (res.statusCode === 200) {
          const data = Array.isArray(res.data) ? res.data : res.data.results || []
          const goodsList = data.map(item => ({
            id: item.id,
            image: ImageUtils.getProductMainImage(item),
            title: item.name,
            price: item.price,
            description: item.description,
            stock: item.stock,
            sales: item.sales,
            category_name: item.category_name
          }));
          
          this.setData({
            goodsList,
            loading: false
          });
        }
      },
      fail: (err) => {
        wx.showToast({
          title: '网络请求失败',
          icon: 'error'
        })
        console.error('API请求失败:', err)
      },
      complete: () => {
        this.setData({ loading: false })
        if (callback) callback()
      }
    })
  },
  
  navigateToCategory: function(e) {
    const type = e.currentTarget.dataset.type;
    wx.setStorageSync('selectedCategory', type);
    wx.switchTab({
      url: '/pages/category/category'
    });
  },
  
  navigateToDetail: function(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/product/detail?id=${id}`
    });
  }
})