// API基础配置 - 使用局域网IP支持真机调试
const localIP = '127.0.0.1'; // 你的局域网IP地址
const apiBase = `http://${localIP}:8000/api`;

// 完整的API路径
const products = apiBase + '/products';
const categories = apiBase + '/products/categories';
const banners = apiBase + '/products/banners';
const productDetail = apiBase + '/products';

// 用户相关API
const login = apiBase + '/auth/login';
const register = apiBase + '/auth/register';
const checkToken = apiBase + '/auth/check-token';
const refreshToken = apiBase + '/auth/refresh-token';

// 购物车相关API
const cart = apiBase + '/cart';
const cartItem = apiBase + '/cart';

// 订单相关API
const orders = apiBase + '/orders';
const orderDetail = apiBase + '/orders';

// 地址相关API
const addresses = apiBase + '/auth/addresses';

// 支付相关API
const payment = apiBase + '/payment';

// 小程序相关配置
const appId = 'your-app-id';

// 环境配置
const isDev = true;

// 分页配置
const pageSize = 10;

// 备用配置（用于调试）
const backupIPs = [
  'localhost',
  '127.0.0.1',
  '10.0.2.2', // Android模拟器专用
  '192.168.1.100' // 常见局域网IP
];

// 导出配置对象
const settings = {
  apiBase,
  products,
  categories,
  banners,
  productDetail,
  login,
  register,
  checkToken,
  refreshToken,
  cart,
  cartItem,
  orders,
  orderDetail,
  addresses,
  payment,
  appId,
  isDev,
  pageSize,
  localIP,
  backupIPs,
  // 开发环境配置
  devConfig: {
    useLocalIP: true,
    ignoreUrlCheck: true,
    enableDebug: true
  }
};

// 支持CommonJS模块导入
module.exports = settings;

// 支持解构导入
module.exports.apiBase = apiBase;
module.exports.products = products;
module.exports.categories = categories;
module.exports.banners = banners;
module.exports.productDetail = productDetail;
module.exports.login = login;
module.exports.register = register;
module.exports.checkToken = checkToken;
module.exports.refreshToken = refreshToken;
module.exports.cart = cart;
module.exports.cartItem = cartItem;
module.exports.orders = orders;
module.exports.orderDetail = orderDetail;
module.exports.addresses = addresses;
module.exports.payment = payment;
module.exports.localIP = localIP;