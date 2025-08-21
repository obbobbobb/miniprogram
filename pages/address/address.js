const settings = require('../../config/settings.js')

Page({
  data: {
    addresses: [],
    selectedAddressId: null,
    selectMode: false
  },

  onLoad(options) {
    this.setData({
      selectMode: options.selectMode === 'true'
    })
    this.loadAddresses()
  },

  loadAddresses() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.navigateTo({
        url: '/pages/login/login'
      })
      return
    }

    wx.request({
      url: `${settings.addresses}/`,
      method: 'GET',
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.statusCode === 200) {
          this.setData({
            addresses: res.data
          })
        } else if (res.statusCode === 401) {
          wx.navigateTo({
            url: '/pages/login/login'
          })
        }
      },
      fail: (err) => {
        console.error('获取地址失败', err)
      }
    })
  },

  addAddress() {
    wx.navigateTo({
      url: '/pages/address/edit/edit'
    })
  },

  editAddress(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/address/edit/edit?id=${id}`
    })
  },

  selectAddress(e) {
    if (!this.data.selectMode) return
    
    const address = e.currentTarget.dataset.address
    const pages = getCurrentPages()
    const prevPage = pages[pages.length - 2]
    
    if (prevPage) {
      prevPage.setData({
        selectedAddress: address
      })
      wx.navigateBack()
    }
  },

  confirmDeleteAddress(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '删除地址',
      content: '确定要删除这个地址吗？',
      success: (res) => {
        if (res.confirm) {
          this.deleteAddress(id)
        }
      }
    })
  },

  deleteAddress(id) {
    const token = wx.getStorageSync('token')
    wx.request({
      url: `${settings.addresses}/${id}/`,
      method: 'DELETE',
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.statusCode === 204) {
          wx.showToast({
            title: '删除成功',
            icon: 'success'
          })
          this.loadAddresses()
        }
      },
      fail: (err) => {
        console.error('删除失败', err)
      }
    })
  },

  setDefault(e) {
    const id = e.currentTarget.dataset.id
    const token = wx.getStorageSync('token')
    
    wx.request({
      url: `${settings.addresses}/${id}/set-default/`,
      method: 'POST',
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.statusCode === 200) {
          wx.showToast({
            title: '设置成功',
            icon: 'success'
          })
          this.loadAddresses()
        }
      },
      fail: (err) => {
        console.error('设置失败', err)
      }
    })
  }
})