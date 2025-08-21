// 地址编辑页面
const settings = require('../../../config/settings.js')

Page({
  data: {
    address: {
      name: '',
      phone: '',
      province: '',
      city: '',
      district: '',
      detail: '',
      is_default: false
    },
    provinces: [],
    cities: [],
    districts: [],
    selectedProvinceIndex: 0,
    selectedCityIndex: 0,
    selectedDistrictIndex: 0,
    isEdit: false,
    addressId: null,
    loading: false
  },

  onLoad(options) {
    const { id } = options
    if (id) {
      this.setData({
        isEdit: true,
        addressId: id
      })
      this.loadAddressDetail(id)
    }
    this.loadProvinces()
  },

  // 加载地址详情
  loadAddressDetail(id) {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.navigateTo({
        url: '/pages/login/login'
      })
      return
    }

    wx.request({
      url: `${settings.addresses}/${id}/`,
      method: 'GET',
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.statusCode === 200) {
          const address = res.data
          const provinceIndex = this.data.provinces.indexOf(address.province) || 0
          
          this.setData({
            address,
            selectedProvinceIndex: Math.max(0, provinceIndex)
          })
          
          if (address.province) {
            this.loadCities(address.province)
            const cityIndex = this.data.cities.indexOf(address.city) || 0
            this.setData({
              selectedCityIndex: Math.max(0, cityIndex)
            })
            
            if (address.city) {
              this.loadDistricts(address.city)
              const districtIndex = this.data.districts.indexOf(address.district) || 0
              this.setData({
                selectedDistrictIndex: Math.max(0, districtIndex)
              })
            }
          }
        } else if (res.statusCode === 401) {
          wx.navigateTo({
            url: '/pages/login/login'
          })
        }
      },
      fail: (err) => {
        console.error('获取地址详情失败', err)
      }
    })
  },

  // 加载省份
  loadProvinces() {
    // 模拟省份数据
    const provinces = [
      '北京市', '上海市', '天津市', '重庆市',
      '河北省', '山西省', '辽宁省', '吉林省', '黑龙江省',
      '江苏省', '浙江省', '安徽省', '福建省', '江西省', '山东省',
      '河南省', '湖北省', '湖南省', '广东省', '海南省', '四川省',
      '贵州省', '云南省', '陕西省', '甘肃省', '青海省', '台湾省',
      '内蒙古自治区', '广西壮族自治区', '西藏自治区', '宁夏回族自治区',
      '新疆维吾尔自治区', '香港特别行政区', '澳门特别行政区'
    ]
    this.setData({ provinces })
  },

  // 加载城市
  loadCities(province) {
    if (!province) return
    
    // 模拟城市数据
    const citiesData = {
      '北京市': ['东城区', '西城区', '朝阳区', '丰台区', '石景山区', '海淀区', '门头沟区', '房山区', '通州区', '顺义区', '昌平区', '大兴区', '怀柔区', '平谷区', '密云区', '延庆区'],
      '上海市': ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '闵行区', '宝山区', '嘉定区', '浦东新区', '金山区', '松江区', '青浦区', '奉贤区', '崇明区'],
      '广东省': ['广州市', '深圳市', '珠海市', '汕头市', '佛山市', '韶关市', '湛江市', '肇庆市', '江门市', '茂名市', '惠州市', '梅州市', '汕尾市', '河源市', '阳江市', '清远市', '东莞市', '中山市', '潮州市', '揭阳市', '云浮市'],
      '江苏省': ['南京市', '无锡市', '徐州市', '常州市', '苏州市', '南通市', '连云港市', '淮安市', '盐城市', '扬州市', '镇江市', '泰州市', '宿迁市'],
      '浙江省': ['杭州市', '宁波市', '温州市', '嘉兴市', '湖州市', '绍兴市', '金华市', '衢州市', '舟山市', '台州市', '丽水市']
    }
    
    const cities = citiesData[province] || ['其他']
    this.setData({ cities })
  },

  // 加载区县
  loadDistricts(city) {
    if (!city) return
    
    // 模拟区县数据
    const districtsData = {
      '广州市': ['越秀区', '荔湾区', '海珠区', '天河区', '白云区', '黄埔区', '番禺区', '花都区', '南沙区', '从化区', '增城区'],
      '深圳市': ['罗湖区', '福田区', '南山区', '宝安区', '龙岗区', '盐田区', '龙华区', '坪山区', '光明区', '大鹏新区'],
      '杭州市': ['上城区', '下城区', '江干区', '拱墅区', '西湖区', '滨江区', '萧山区', '余杭区', '富阳区', '临安区', '桐庐县', '淳安县', '建德市'],
      '南京市': ['玄武区', '秦淮区', '建邺区', '鼓楼区', '浦口区', '栖霞区', '雨花台区', '江宁区', '六合区', '溧水区', '高淳区']
    }
    
    const districts = districtsData[city] || ['其他']
    this.setData({ districts })
  },

  // 输入框变化
  onInputChange(e) {
    const { field } = e.currentTarget.dataset
    const { value } = e.detail
    const address = this.data.address
    address[field] = value
    this.setData({ address })
  },

  // 省份选择
  onProvinceChange(e) {
    const provinceIndex = e.detail.value
    const province = this.data.provinces[provinceIndex]
    
    this.setData({
      selectedProvinceIndex: provinceIndex,
      selectedCityIndex: 0,
      selectedDistrictIndex: 0,
      'address.province': province,
      'address.city': '',
      'address.district': '',
      cities: [],
      districts: []
    })
    
    if (province) {
      this.loadCities(province)
    }
  },

  // 城市选择
  onCityChange(e) {
    const cityIndex = e.detail.value
    const city = this.data.cities[cityIndex]
    
    this.setData({
      selectedCityIndex: cityIndex,
      selectedDistrictIndex: 0,
      'address.city': city,
      'address.district': '',
      districts: []
    })
    
    if (city) {
      this.loadDistricts(city)
    }
  },

  // 区县选择
  onDistrictChange(e) {
    const districtIndex = e.detail.value
    const district = this.data.districts[districtIndex]
    
    this.setData({
      selectedDistrictIndex: districtIndex,
      'address.district': district
    })
  },

  // 设为默认地址切换
  onDefaultChange(e) {
    this.setData({
      'address.is_default': e.detail.value
    })
  },

  // 保存地址
  saveAddress() {
    const address = {
      ...this.data.address,
      province: this.data.address.province,
      city: this.data.address.city,
      district: this.data.address.district
    }

    // 验证表单
    if (!this.validateForm(address)) {
      return
    }

    this.setData({ loading: true })

    const token = wx.getStorageSync('token')
    if (!token) {
      wx.navigateTo({
        url: '/pages/login/login'
      })
      return
    }

    const url = this.data.isEdit 
      ? `${settings.addresses}/${this.data.addressId}/`
      : `${settings.addresses}/`
    
    const method = this.data.isEdit ? 'PUT' : 'POST'

    wx.request({
      url,
      method,
      data: address,
      header: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      success: (res) => {
        if (res.statusCode === 200 || res.statusCode === 201) {
          wx.showToast({
            title: this.data.isEdit ? '修改成功' : '添加成功',
            icon: 'success'
          })
          setTimeout(() => {
            wx.navigateBack()
          }, 1500)
        } else {
          wx.showToast({
            title: '保存失败',
            icon: 'none'
          })
        }
      },
      fail: (err) => {
        console.error('保存地址失败', err)
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        })
      },
      complete: () => {
        this.setData({ loading: false })
      }
    })
  },

  // 验证表单
  validateForm(address) {
    if (!address.name.trim()) {
      wx.showToast({
        title: '请输入收货人姓名',
        icon: 'none'
      })
      return false
    }
    
    if (!address.phone.trim()) {
      wx.showToast({
        title: '请输入手机号码',
        icon: 'none'
      })
      return false
    }
    
    if (!/^1[3-9]\d{9}$/.test(address.phone)) {
      wx.showToast({
        title: '请输入正确的手机号码',
        icon: 'none'
      })
      return false
    }
    
    if (!address.province) {
      wx.showToast({
        title: '请选择省份',
        icon: 'none'
      })
      return false
    }
    
    if (!address.city) {
      wx.showToast({
        title: '请选择城市',
        icon: 'none'
      })
      return false
    }
    
    if (!address.district) {
      wx.showToast({
        title: '请选择区县',
        icon: 'none'
      })
      return false
    }
    
    if (!address.detail.trim()) {
      wx.showToast({
        title: '请输入详细地址',
        icon: 'none'
      })
      return false
    }
    
    return true
  }
})