import {products, categories} from '../../config/settings'
const AuthService = require('../../utils/auth.js')
// 引入图片处理工具
const ImageUtils = require('../../utils/image.js');

Page({
  data: {
    categories: [],
    activeCategory: '',
    goodsList: [],
    page: 1,
    initialPageSize: 4,
    pageSize: 8,
    loading: false,
    noMore: false,
    isLoggedIn: false
  },

  onLoad: function(options) {
    this.checkLoginStatus()
    this.getCategories(() => {
      const selectedCategory = wx.getStorageSync('selectedCategory');
      const categoryId = selectedCategory || (options && options.type ? options.type : null);
      
      // 确保categoryId是数字类型
      const numericCategoryId = categoryId ? Number(categoryId) : null;
      
      this.setData({
        activeCategory: numericCategoryId,
        searchKeyword: ''
      });
      
      // 添加日志输出调试
      console.log('Loading category with ID:', numericCategoryId);
      
      this.getGoodsList();
      wx.removeStorageSync('selectedCategory');
    });
  },
  
  getCategories: function(callback) {
    wx.request({
      url: `${categories}/`,
      method: 'GET',
      success: (res) => {
        if (res.statusCode === 200) {
          const data = Array.isArray(res.data) ? res.data : res.data.results || []
          this.setData({
            categories: data.map(item => ({
              id: item.id,
              name: item.name
            }))
          });
          if (callback) callback();
        }
      },
      fail: (err) => {
        console.error('获取分类失败:', err);
      }
    });
  },

  onPullDownRefresh: function() {
    this.setData({
      page: 1,
      goodsList: [],
      noMore: false
    });
    this.getGoodsList(() => {
      wx.stopPullDownRefresh();
    });
  },

  onReachBottom: function() {
    if (this.data.loading || this.data.noMore) return;
    this.setData({
      page: this.data.page + 1
    });
    this.getGoodsList();
  },

  getGoodsList: function(callback) {
    this.setData({ loading: true });
    
    const requestData = {
      page: Number(this.data.page),
      page_size: Number(this.data.pageSize)
    };
    
    if (this.data.activeCategory) {
      requestData.category = Number(this.data.activeCategory);
    }
    
    if (this.data.searchKeyword) {
      requestData.search = String(this.data.searchKeyword).trim();
    }
    
    wx.request({
      url: `${products}/`,
      method: 'GET',
      data: requestData,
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
            goodsList: this.data.page === 1 ? goodsList : [...this.data.goodsList, ...goodsList],
            loading: false,
            noMore: data.length < this.data.pageSize
          });
          
          if (callback) callback();
        }
      },
      fail: (err) => {
        this.setData({ loading: false });
        if(err.statusCode === 404) {
          this.setData({ noMore: true });
        }
        console.error('获取商品失败:', err);
      }
    });
  },

  checkLoginStatus() {
    const isLoggedIn = AuthService.isLoggedIn()
    this.setData({ isLoggedIn })
  },

  navigateToLogin() {
    wx.navigateTo({
      url: '/pages/login/login'
    })
  },

  switchCategory: function(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({
      activeCategory: id === this.data.activeCategory ? null : id,
      page: 1,
      noMore: false,
      goodsList: []  // 清空商品列表重新加载
    });
    this.getGoodsList();
  },

  onSearch: function(e) {
    this.setData({
      searchKeyword: e.detail.value,
      page: 1,
      goodsList: []
    });
    this.getGoodsList();
  },
})