// 结算页面逻辑
const app = getApp()
// 引入图片处理工具
const ImageUtils = require('../../utils/image.js');

Page({
  data: {
    // 页面数据
    goodsList: [],
    address: null,
    hasAddress: false,
    deliveryOptions: [
      { name: '标准配送', value: 'standard', price: 0, checked: true },
      { name: '快速配送', value: 'express', price: 10, checked: false }
    ],
    deliveryFee: 0,
    remark: '',
    totalAmount: 0,
    discountAmount: 0,
    finalAmount: 0,
    submitting: false,
    sourceType: '', // 'detail' 或 'cart'
    goodsId: null,
    quantity: 1
  },

  onLoad(options) {
    // 获取页面来源和参数
    const { type, goodsId, quantity } = options
    this.setData({
      sourceType: type || 'cart',
      goodsId: goodsId || null,
      quantity: parseInt(quantity) || 1
    })
    
    this.checkAddressAuth()
    this.loadData()
  },

  // 检查地址权限
  checkAddressAuth() {
    // 检查是否支持权限查询
    if (wx.getSetting) {
      wx.getSetting({
        success: (res) => {
          if (!res.authSetting['scope.address']) {
            console.log('用户未授权地址权限')
          }
        }
      })
    }
  },

  // 加载数据
  loadData() {
    this.loadAddress()
    this.loadGoods()
  },

  // 加载收货地址
  loadAddress() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.navigateTo({
        url: '/pages/login/login'
      })
      return
    }

    wx.request({
      url: `${getApp().globalData.apiBase}/auth/addresses/`,
      method: 'GET',
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.statusCode === 200) {
          const addresses = res.data
          // 确保addresses是数组类型
          const addressList = Array.isArray(addresses) ? addresses : []
          
          if (addressList.length > 0) {
            // 查找默认地址或第一个地址
            const defaultAddress = addressList.find(addr => addr && addr.is_default) || addressList[0]
            this.setData({
              address: defaultAddress,
              hasAddress: true
            })
          } else {
            this.setData({
              address: null,
              hasAddress: false
            })
          }
        } else if (res.statusCode === 401) {
          wx.navigateTo({
            url: '/pages/login/login'
          })
        }
      },
      fail: (err) => {
        console.error('获取地址失败', err)
        this.setData({
          address: null,
          hasAddress: false
        })
      }
    })
  },

  // 加载商品信息
  loadGoods() {
    if (this.data.sourceType === 'detail' && this.data.goodsId) {
      // 从商品详情直接购买
      this.loadGoodsFromDetail()
    } else {
      // 从购物车结算
      this.loadGoodsFromCart()
    }
  },

  // 从购物车加载
  loadGoodsFromCart() {
    const cartItems = wx.getStorageSync('cartItems') || [];
    const selectedItems = cartItems.filter(item => item.selected);
    
    const goodsList = selectedItems.map(item => ({
      id: item.id,
      title: item.title,
      image: ImageUtils.getFullImageUrl(item.image),
      price: item.price,
      quantity: item.quantity,
      spec: item.spec || ''
    }));
    
    this.setData({
      goodsList
    }, () => {
      this.calculateTotal();
    });
  },
  
  // 从商品详情直接购买
  loadGoodsFromDetail() {
    const goodsList = wx.getStorageSync('goodsList') || []
    const goods = goodsList.find(item => item.id == this.data.goodsId)
    
    if (goods) {
      const goodsItem = {
        id: goods.id,
        title: goods.title,
        image: ImageUtils.getProductMainImage(goods),
        price: goods.price,
        quantity: this.data.quantity,
        spec: goods.spec || ''
      }
      
      this.setData({
        goodsList: [goodsItem]
      }, () => {
        this.calculateTotal()
      })
    } else {
      // 从服务器获取商品详情
      wx.request({
        url: `${getApp().globalData.apiBase}/api/products/${this.data.goodsId}/`,
        method: 'GET',
        success: (res) => {
          if (res.statusCode === 200) {
            const goodsList = [{
              id: res.data.id,
              title: res.data.name,
              image: ImageUtils.getProductMainImage(res.data),
              price: res.data.price,
              quantity: this.data.quantity,
              spec: ''
            }];
            
            this.setData({
              goodsList
            }, () => {
              this.calculateTotal();
            });
          }
        }
      });
    }
  },

  // 计算总价
  calculateTotal() {
    const { goodsList, deliveryFee } = this.data;
    
    let totalAmount = 0;
    goodsList.forEach(item => {
      totalAmount += item.price * item.quantity;
    });
    
    const finalAmount = totalAmount + deliveryFee - this.data.discountAmount;
    
    this.setData({
      totalAmount,
      finalAmount: Math.max(0, finalAmount)
    });
  },

  // 选择地址 - 跳转到自建地址管理页面
  selectAddress() {
    wx.navigateTo({
      url: '/pages/address/address?selectMode=true'
    })
  },

  // 配送方式改变
  onDeliveryChange(e) {
    const deliveryType = e.detail.value
    const option = this.data.deliveryOptions.find(item => item.value === deliveryType)
    
    this.setData({
      deliveryFee: option.price
    }, () => {
      this.calculateTotal()
    })
  },

  // 输入备注
  onRemarkInput(e) {
    this.setData({
      remark: e.detail.value
    })
  },

  // 提交订单
  submitOrder() {
    if (!this.data.hasAddress) {
      wx.showModal({
        title: '选择收货地址',
        content: '请先选择收货地址，以便我们为您配送商品',
        confirmText: '选择地址',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            this.selectAddress()
          }
        }
      })
      return
    }

    // 验证地址信息完整性
    if (!this.data.address.name || !this.data.address.phone || !this.data.address.detail) {
      wx.showModal({
        title: '地址信息不完整',
        content: '地址信息不完整，请重新选择',
        confirmText: '重新选择',
        success: (res) => {
          if (res.confirm) {
            this.selectAddress()
          }
        }
      })
      return
    }

    if (this.data.goodsList.length === 0) {
      wx.showToast({
        title: '请选择商品',
        icon: 'none'
      })
      return
    }

    this.setData({
      submitting: true
    })

    // 模拟提交订单
    setTimeout(() => {
      this.createOrder()
    }, 1000)
  },

  // 创建订单
  createOrder() {
    const orderData = {
      id: this.generateOrderId(),
      address: this.data.address,
      goodsList: this.data.goodsList,
      totalAmount: this.data.totalAmount,
      deliveryFee: this.data.deliveryFee,
      discountAmount: this.data.discountAmount,
      finalAmount: this.data.finalAmount,
      remark: this.data.remark,
      deliveryType: this.data.deliveryOptions.find(item => item.checked)?.value || 'standard',
      status: 'pending',
      createTime: new Date().toISOString(),
      payTime: null,
      shipTime: null,
      completeTime: null
    }

    // 保存订单到本地存储
    const orders = wx.getStorageSync('orders') || []
    orders.unshift(orderData)
    wx.setStorageSync('orders', orders)

    // 如果是从购物车结算，清除已选商品
    if (this.data.sourceType === 'cart') {
      this.clearSelectedCartItems()
    }

    // 跳转到支付页面
    wx.redirectTo({
      url: `/pages/pay/pay?orderId=${orderData.id}`
    })

    this.setData({
      submitting: false
    })
  },

  // 清除已选购物车商品
  clearSelectedCartItems() {
    let cartItems = wx.getStorageSync('cartItems') || []
    cartItems = cartItems.filter(item => !item.selected)
    wx.setStorageSync('cartItems', cartItems)
  },

  // 生成订单号
  generateOrderId() {
    const timestamp = Date.now()
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    return `ORD${timestamp}${random}`
  }
})