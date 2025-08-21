# 小卖部小程序

## 真机调试配置指南

### 当前配置状态
- ✅ API地址已更新为局域网IP: `10.13.96.57:8000`
- ✅ Django服务已绑定到 `0.0.0.0:8000` 支持局域网访问
- ✅ Django配置已支持跨域访问 (`CORS_ALLOW_ALL_ORIGINS = True`)
- ✅ 小程序合法域名检查已关闭（开发模式）

### 真机调试步骤

#### 1. 网络环境检查
确保手机和电脑连接到**同一个WiFi网络**。

#### 2. 获取电脑局域网IP
- Windows: 打开命令提示符，输入 `ipconfig`
- Mac/Linux: 打开终端，输入 `ifconfig` 或 `ip a`
- 找到IPv4地址（如：192.168.x.x 或 10.x.x.x）

#### 3. 启动后端服务
```bash
# 在Django项目目录下运行
python manage.py runserver 0.0.0.0:8000
```

#### 4. 小程序配置
1. 打开微信开发者工具
2. 点击右上角菜单 → 详情 → 本地设置
3. 勾选**"不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书"**

#### 5. 测试连接
在小程序中测试以下功能：
- 商品列表加载
- 商品详情查看
- 购物车操作
- 用户登录

### 图片加载问题解决

#### 问题描述
真机调试时商品图片无法显示，通常是因为：
- 图片URL使用localhost或127.0.0.1
- 图片路径配置错误
- 媒体文件未正确配置

#### 解决方案

##### 1. 使用ImageUtils工具类
已创建 `utils/image.js` 工具类，自动处理图片URL：

```javascript
const ImageUtils = require('../../utils/image.js');

// 获取商品主图
const imageUrl = ImageUtils.getProductMainImage(product);

// 获取商品轮播图
const images = ImageUtils.getProductImages(product);

// 处理单个图片URL
const fullUrl = ImageUtils.getFullImageUrl(imagePath);
```

##### 2. 图片URL处理规则
- ✅ 自动将localhost/127.0.0.1替换为局域网IP
- ✅ 相对路径自动拼接完整URL
- ✅ 支持多张图片处理
- ✅ 提供默认图片fallback

##### 3. 后端媒体文件配置
确保Django已正确配置：

```python
# settings.py
MEDIA_URL = '/media/'
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')

# urls.py
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    # ... 其他路由
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
```

### 常见问题排查

#### 1. 图片仍然无法显示
- 检查后端服务是否正常运行
- 验证图片文件是否存在于media目录
- 检查图片URL是否正确（浏览器直接访问测试）
- 确认手机和电脑在同一网络

#### 2. 网络请求失败
- 检查防火墙设置（Windows防火墙可能阻止8000端口）
- 尝试关闭电脑防火墙临时测试
- 检查是否有其他安全软件拦截

#### 3. 获取IP地址失败
- 确保WiFi连接正常
- 使用 `ping 电脑IP地址` 测试手机到电脑的网络连通性

### 防火墙设置（Windows）

#### 允许8000端口入站连接
1. 打开Windows Defender防火墙
2. 高级设置 → 入站规则 → 新建规则
3. 选择"端口" → TCP → 特定本地端口：8000
4. 允许连接 → 应用规则

#### 快速测试命令
```bash
# 测试后端连通性
curl http://10.13.96.57:8000/api/products/

# 测试图片访问
curl http://10.13.96.57:8000/media/products/sample.jpg
```

### 配置更新记录

#### 2024-01-XX 更新
- ✅ 添加ImageUtils图片处理工具
- ✅ 更新所有页面使用新的图片URL处理
- ✅ 支持商品详情页多张图片轮播
- ✅ 优化图片加载性能和兼容性

#### 2024-01-XX 更新
- ✅ 修复localhost导致的真机调试问题
- ✅ 更新API地址为动态局域网IP
- ✅ 添加真机调试完整指南

### 技术支持

如遇到问题，请按以下顺序排查：
1. 检查网络连接
2. 验证后端服务状态
3. 测试图片URL访问
4. 查看小程序调试日志
5. 检查防火墙设置