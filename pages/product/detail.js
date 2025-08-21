import {productDetail} from '../../config/settings'
const AuthService = require('../../utils/auth.js')
// 引入图片处理工具
const ImageUtils = require('../../utils/image.js');

Page({
  data: {
    product: null,
    loading: true,
    isLoggedIn: false
  },

  onLoad: function(options) {
    const { id } = options;
    if (id) {
      this.getProductDetail(id);
    }
    this.checkLoginStatus();
  },

  onShow() {
    this.checkLoginStatus();
  },

  checkLoginStatus() {
    const isLoggedIn = AuthService.isLoggedIn();
    this.setData({ isLoggedIn });
  },

  getProductDetail: function(id) {
    this.setData({ loading: true });

    wx.request({
      url: `${productDetail}/${id}/`,
      method: 'GET',
      success: (res) => {
        if (res.statusCode === 200) {
          this.setData({
            product: {
              id: res.data.id,
              title: res.data.name,
              price: res.data.price,
              description: res.data.description,
              image: ImageUtils.getProductMainImage(res.data),
              images: ImageUtils.getProductImages(res.data),
              stock: res.data.stock,
              sales: res.data.sales,
              category_name: res.data.category_name
            },
            loading: false
          });
        }
      },
      fail: (err) => {
        console.error('获取商品详情失败:', err);
        this.setData({ loading: false });
      }
    });
  },

  addToCart: function() {
    if (!this.data.isLoggedIn) {
      wx.showModal({
        title: '提示',
        content: '请先登录后再添加商品到购物车',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login'
            });
          }
        }
      });
      return;
    }

    const { product } = this.data;
    if (!product || product.stock <= 0) {
      wx.showToast({
        title: '商品库存不足',
        icon: 'none'
      });
      return;
    }

    // 获取现有购物车数据
    const cartItems = wx.getStorageSync('cartItems') || [];
    
    // 检查商品是否已在购物车中
    const existingItem = cartItems.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cartItems.push({
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        quantity: 1,
        selected: true
      });
    }
    
    // 保存到本地存储
    wx.setStorageSync('cartItems', cartItems);
    
    wx.showToast({
      title: '已加入购物车',
      icon: 'success',
      duration: 2000
    });
  },

  buyNow: function() {
    if (!this.data.isLoggedIn) {
      wx.showModal({
        title: '提示',
        content: '请先登录后再进行购买',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login'
            });
          }
        }
      });
      return;
    }

    const { product } = this.data;
    if (!product || product.stock <= 0) {
      wx.showToast({
        title: '商品库存不足',
        icon: 'none'
      });
      return;
    }

    // 跳转到结算页面，从商品详情直接购买
    wx.navigateTo({
      url: `/pages/checkout/checkout?type=detail&goodsId=${product.id}&quantity=1`
    });
  }
})