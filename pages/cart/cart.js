// 购物车页面逻辑
const AuthService = require('../../utils/auth.js')

// 引入图片处理工具
const ImageUtils = require('../../utils/image.js');

Page({
  data: {
    isLoggedIn: false,
    cartItems: [],
    selectAll: false,
    totalPrice: 0,
    selectedCount: 0
  },

  onLoad() {
    this.checkLoginStatus()
  },

  onShow() {
    this.checkLoginStatus()
    if (this.data.isLoggedIn) {
      this.loadCartItems()
    }
  },

  // 检查登录状态
  checkLoginStatus() {
    const isLoggedIn = AuthService.isLoggedIn()
    this.setData({ isLoggedIn })
  },

  // 跳转到登录页面
  navigateToLogin() {
    wx.navigateTo({
      url: '/pages/login/login'
    })
  },

  // 跳转到首页
  navigateToIndex() {
    wx.switchTab({
      url: '/pages/index/index'
    })
  },

  // 加载购物车商品
  loadCartItems() {
    // 从本地存储加载购物车数据
    const cartItems = wx.getStorageSync('cartItems') || []
    this.setData({
      cartItems: cartItems.map(item => ({
        ...item,
        selected: item.selected !== undefined ? item.selected : true
      }))
    }, () => {
      this.calculateTotal()
      this.updateSelectAllStatus()
    })
  },

  // 选择商品变化
  onSelectChange(e) {
    const id = parseInt(e.currentTarget.dataset.id)
    const selected = e.detail.value.length > 0
    
    const cartItems = this.data.cartItems.map(item => 
      item.id === id ? { ...item, selected } : item
    )
    
    this.setData({ cartItems }, () => {
      this.calculateTotal()
      this.updateSelectAllStatus()
      this.saveCartItems()
    })
  },

  // 全选/取消全选
  onSelectAllChange(e) {
    const selectAll = e.detail.value.length > 0
    const cartItems = this.data.cartItems.map(item => ({
      ...item,
      selected: selectAll
    }))
    
    this.setData({
      selectAll,
      cartItems
    }, () => {
      this.calculateTotal()
      this.saveCartItems()
    })
  },

  // 更新全选状态
  updateSelectAllStatus() {
    if (this.data.cartItems.length === 0) {
      this.setData({ selectAll: false })
      return
    }
    
    const allSelected = this.data.cartItems.every(item => item.selected)
    this.setData({ selectAll: allSelected })
  },

  // 增加商品数量
  increaseQuantity(e) {
    const id = parseInt(e.currentTarget.dataset.id)
    const cartItems = this.data.cartItems.map(item => 
      item.id === id ? { ...item, quantity: item.quantity + 1 } : item
    )
    
    this.setData({ cartItems }, () => {
      this.calculateTotal()
      this.saveCartItems()
    })
  },

  // 减少商品数量
  decreaseQuantity(e) {
    const id = parseInt(e.currentTarget.dataset.id)
    const cartItems = this.data.cartItems.map(item => 
      item.id === id && item.quantity > 1 
        ? { ...item, quantity: item.quantity - 1 } 
        : item
    )
    
    this.setData({ cartItems }, () => {
      this.calculateTotal()
      this.saveCartItems()
    })
  },

  // 删除商品
  deleteItem(e) {
    const id = parseInt(e.currentTarget.dataset.id)
    
    wx.showModal({
      title: '确认删除',
      content: '确定要从购物车删除此商品吗？',
      success: (res) => {
        if (res.confirm) {
          const cartItems = this.data.cartItems.filter(item => item.id !== id)
          this.setData({ cartItems }, () => {
            this.calculateTotal()
            this.updateSelectAllStatus()
            this.saveCartItems()
            wx.showToast({
              title: '已删除',
              icon: 'success'
            })
          })
        }
      }
    })
  },

  // 计算总价
  calculateTotal() {
    const selectedItems = this.data.cartItems.filter(item => item.selected)
    const totalPrice = selectedItems.reduce((total, item) => total + (item.price * item.quantity), 0)
    const selectedCount = selectedItems.reduce((count, item) => count + item.quantity, 0)
    
    this.setData({
      totalPrice: totalPrice.toFixed(2),
      selectedCount
    })
  },

  // 保存购物车数据
  saveCartItems() {
    wx.setStorageSync('cartItems', this.data.cartItems)
  },

  // 结算
  checkout() {
    const selectedItems = this.data.cartItems.filter(item => item.selected)
    
    if (selectedItems.length === 0) {
      wx.showToast({
        title: '请选择商品',
        icon: 'none'
      })
      return
    }

    // 保存选中的商品到临时存储，用于结算页面
    wx.setStorageSync('selectedCartItems', selectedItems)
    
    // 跳转到结算页面
    wx.navigateTo({
      url: '/pages/checkout/checkout?type=cart'
    })
  },

  loadCartData: function() {
    const cartItems = wx.getStorageSync('cartItems') || [];
    
    // 处理图片URL
    const processedItems = cartItems.map(item => ({
      ...item,
      image: ImageUtils.getFullImageUrl(item.image)
    }));
    
    this.setData({
      cartItems: processedItems
    }, () => {
      this.calculateTotal();
    });
  }
})