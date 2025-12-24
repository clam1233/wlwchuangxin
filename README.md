# 基于MQTT的面粉厂环境监测系统

本项目是一个基于MQTT协议的面粉厂环境监测系统，通过多种传感器监测面粉厂的环境参数，确保生产安全。

## 创新设计特点

### 1. 功能创新
- **多传感器监测**：监测温度、湿度、粉尘浓度、气体浓度、烟雾状态、光照强度等参数
- **执行器控制**：包括通风系统、喷雾降尘系统、报警系统和照明系统
- **智能联动**：当粉尘浓度超过阈值时自动启动喷雾系统，检测到烟雾时自动启动报警
- **数据存储**：使用SQLite数据库存储历史数据，支持数据查询和分析

### 2. 界面创新
- **实时监控界面**：显示所有传感器的实时数据
- **数据可视化界面**：使用Chart.js展示历史趋势图
- **状态指示**：用颜色标识传感器状态（正常/警告/危险）
- **响应式设计**：支持桌面和移动设备访问

## 系统架构

### 传感器节点
- 温湿度传感器：监测环境温湿度
- 粉尘浓度传感器：监测面粉粉尘浓度，预防粉尘爆炸风险
- 气体传感器：检测CO、CO2等有害气体浓度
- 烟雾传感器：火灾预警
- 光照传感器：自动控制照明系统

### 执行器节点
- 通风系统：根据粉尘浓度和温湿度自动启停
- 喷雾降尘系统：当粉尘浓度超标时自动启动
- 报警器：声光报警系统
- 自动断电装置：危险情况下自动切断电源

### 数据处理
- 数据采集：通过MQTT协议收集传感器数据
- 数据存储：SQLite数据库存储历史数据
- 数据展示：Web界面实时显示和可视化

## MQTT主题设计

- `factory/sensor/temperature` - 温度传感器
- `factory/sensor/dust` - 粉尘传感器
- `factory/sensor/gas` - 气体传感器
- `factory/sensor/smoke` - 烟雾传感器
- `factory/sensor/light` - 光照传感器
- `factory/actuator/ventilation` - 通风系统
- `factory/actuator/spray` - 喷雾系统
- `factory/actuator/alarm` - 报警系统
- `factory/actuator/light` - 照明系统

## 安装和运行

1. 确保已安装Node.js和Mosquitto MQTT Broker
2. 克隆项目：
   ```
   git clone <repository-url>
   cd iot-demo
   ```
3. 安装依赖：
   ```
   npm install
   ```
4. 启动系统：
   ```
   npm run start
   ```
   这将同时启动传感器数据发布者、Web服务器和执行器控制器

## 访问系统

- Web监控界面：[http://localhost:8080](http://localhost:8080)
- 数据可视化界面：[http://localhost:8080/visualization.html](http://localhost:8080/visualization.html)

## 项目开发环境

- VS Code：代码编辑器
- Mosquitto：MQTT Broker
- Git：版本控制管理

## Git版本管理策略

- `main`：生产环境代码
- `develop`：开发环境代码
- `feature/`：功能开发分支
- `bugfix/`：bug修复分支
- `release/`：发布准备分支

## 未来扩展

- 添加3D工厂模型，传感器和执行器位置可视化
- 集成AR功能，通过摄像头叠加传感器数据
- 增加语音控制功能
- 实现AI助手，智能分析异常数据并提供建议
- 添加多级权限管理功能

## 技术栈

- Node.js
- MQTT
- Express.js
- Socket.IO
- Chart.js
- SQLite
- HTML/CSS/JavaScript