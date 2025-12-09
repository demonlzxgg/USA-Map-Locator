# USA Map Locator

一个精美的美国地址地图定位网站，支持实时地址搜索、州高亮显示和流畅的动画效果。

## 功能特点

✅ **精确地址定位** - 使用 OpenStreetMap Nominatim API 精确搜索美国地址
✅ **州识别与显示** - 自动识别地址所在的州并高亮显示
✅ **精美动画** - 流畅的动画效果，包括淡入、缩放、脉冲等视觉效果
✅ **响应式设计** - 支持桌面端和移动端浏览
✅ **交互式地图** - 支持缩放、拖动等常用地图操作
✅ **实时反馈** - 显示地址信息和地理坐标

## 安装与运行

1. 下载所有文件到本地目录
2. 确保文件结构如下：
   ```
   ├── index.html
   ├── style.css
   ├── map-styles.css
   ├── script.js
   ```
3. 在浏览器中打开 `index.html` 即可使用

## 使用说明

1. 在输入框中输入美国地址（支持街道、城市、州或邮政编码）
2. 点击"定位地址"按钮或按回车键搜索
3. 地图将自动定位到该地址，并高亮显示所在州
4. 右侧信息面板显示州名、地址和坐标信息

### 示例地址

可以测试以下地址：
- 1600 Pennsylvania Avenue, Washington, DC（白宫）
- 350 5th Ave, New York, NY（帝国大厦）
- 1600 Amphitheatre Parkway, Mountain View, CA（Google 总部）
- 200 W Santa Clara St, San Jose, CA 95113
- 1 Infinite Loop, Cupertino, CA 95014（苹果总部）

## 技术栈

- **前端框架**：纯 HTML + CSS + JavaScript
- **地图库**：Leaflet.js (v1.9.4)
- **地图数据**：OpenStreetMap
- **地理编码**：Nominatim API
- **样式设计**：现代 CSS + CSS 变量

## 浏览器兼容

支持所有现代浏览器：
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 注意事项

- 需要网络连接才能使用地理编码功能
- API 调用频率有限制，请勿频繁请求
- 支持美国境内的地址定位

## 开发者

如需自定义或扩展功能：
- 修改 `script.js` 中的地图配置
- 调整 `style.css` 中的颜色方案和动画
- 添加更多州的边界数据

## 许可证

MIT License - 可自由使用和修改
