Component({
  properties: {
    product: {
      type: Object,
      value: {}
    }
  },
  methods: {
    onProductClick() {
      const { id } = this.properties.product;
      wx.navigateTo({
        url: `/pages/product/detail?id=${id}`
      });
    },

  }
})