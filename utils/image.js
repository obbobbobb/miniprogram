// 图片URL处理工具类
const settings = require('../config/settings.js');

class ImageUtils {
  /**
   * 处理图片URL，确保使用正确的域名
   * @param {string} imagePath - 图片路径或URL
   * @returns {string} - 完整的图片URL
   */
  static getFullImageUrl(imagePath) {
    if (!imagePath) {
      return '/images/default-product.png'; // 默认商品图片
    }

    // 如果已经是完整URL，直接返回
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      // 替换localhost为局域网IP
      if (imagePath.includes('localhost') || imagePath.includes('127.0.0.1')) {
        const localIP = settings.devConfig.localIP;
        return imagePath.replace(/localhost|127\.0\.0\.1/g, localIP);
      }
      return imagePath;
    }

    // 如果是相对路径，拼接完整URL
    const baseUrl = settings.apiBase.replace('/api', '');
    return `${baseUrl}${imagePath}`;
  }

  /**
   * 处理多个图片URL
   * @param {Array} imagePaths - 图片路径数组
   * @returns {Array} - 完整图片URL数组
   */
  static getFullImageUrls(imagePaths) {
    if (!Array.isArray(imagePaths)) {
      return [];
    }
    return imagePaths.map(path => this.getFullImageUrl(path));
  }

  /**
   * 获取商品主图
   * @param {Object} product - 商品对象
   * @returns {string} - 商品主图URL
   */
  static getProductMainImage(product) {
    if (!product) return '/images/default-product.png';
    
    const image = product.image || 
                 (product.images && product.images[0]) || 
                 (Array.isArray(product.images) && product.images[0]) ||
                 '';
    
    return this.getFullImageUrl(image);
  }

  /**
   * 获取商品轮播图
   * @param {Object} product - 商品对象
   * @returns {Array} - 商品图片URL数组
   */
  static getProductImages(product) {
    if (!product) return ['/images/default-product.png'];
    
    let images = [];
    
    // 优先使用images数组
    if (Array.isArray(product.images) && product.images.length > 0) {
      images = product.images;
    } else if (product.image) {
      // 如果只有单张图片
      images = [product.image];
    } else {
      // 默认图片
      images = ['/images/default-product.png'];
    }
    
    return this.getFullImageUrls(images);
  }

  /**
   * 获取缩略图URL（如果需要的话）
   * @param {string} imagePath - 原图路径
   * @param {string} size - 缩略图尺寸，如 'small', 'medium', 'large'
   * @returns {string} - 缩略图URL
   */
  static getThumbnailUrl(imagePath, size = 'medium') {
    if (!imagePath) return '/images/default-product.png';
    
    const fullUrl = this.getFullImageUrl(imagePath);
    
    // 这里可以根据需要添加图片处理服务，如七牛云、阿里云OSS等
    // 目前直接返回原图
    return fullUrl;
  }
}

module.exports = ImageUtils;