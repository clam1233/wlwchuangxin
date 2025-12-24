const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mqtt = require('mqtt');
const DatabaseManager = require('./db');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const port = process.env.PORT || 8080;  // 改为8080端口以避免冲突
const url = process.env.MQTT_URL || 'mqtt://localhost:1883';

// 初始化数据库
const db = new DatabaseManager();

// 提供静态文件
app.use(express.static('public'));

// 添加API端点以获取历史数据
app.get('/api/data', (req, res) => {
  const limit = req.query.limit || 50;
  
  db.getLatestData(limit)
    .then(rows => {
      res.json(rows);
    })
    .catch(err => {
      res.status(500).json({ error: err.message });
    });
});

// MQTT客户端
const mqttClient = mqtt.connect(url, {
  username: process.env.MQTT_USERNAME || undefined,
  password: process.env.MQTT_PASSWORD || undefined,
  reconnectPeriod: 1000,
});

mqttClient.on('connect', () => {
  console.log('[WEB] Connected to MQTT:', url);
  
  // 订阅所有传感器主题
  const topics = [
    'factory/sensor/temperature',
    'factory/sensor/dust', 
    'factory/sensor/gas',
    'factory/sensor/smoke',
    'factory/sensor/light'
  ];
  
  mqttClient.subscribe(topics, { qos: 0 }, (err) => {
    if (err) {
      console.error('[WEB] Subscribe error:', err);
    } else {
      console.log('[WEB] Subscribed to factory sensor topics');
    }
  });
});

// 存储传感器数据的对象，用于合并相关数据（全局单一数据对象）
const sensorDataBuffer = {
  deviceId: 'merged-sensor-data',
  ts: Date.now()
};

// 合并数据的函数
function mergeSensorData(topic, data) {
  // 根据主题更新相应的传感器值
  switch(topic) {
    case 'factory/sensor/temperature':
      sensorDataBuffer.temperature = data.temperature;
      sensorDataBuffer.humidity = data.humidity;
      sensorDataBuffer.ts = data.ts; // 更新时间戳为最新数据的时间
      break;
    case 'factory/sensor/dust':
      sensorDataBuffer.dust_concentration = data.dust_concentration;
      sensorDataBuffer.ts = data.ts;
      break;
    case 'factory/sensor/gas':
      sensorDataBuffer.gas_concentration = data.gas_concentration;
      sensorDataBuffer.ts = data.ts;
      break;
    case 'factory/sensor/smoke':
      sensorDataBuffer.smoke_status = data.smoke_status;
      sensorDataBuffer.ts = data.ts;
      break;
    case 'factory/sensor/light':
      sensorDataBuffer.light_intensity = data.light_intensity;
      sensorDataBuffer.ts = data.ts;
      break;
  }

  // 检查是否有足够的数据来发送（至少有温度或粉尘或气体数据）
  if (sensorDataBuffer.temperature !== undefined || 
      sensorDataBuffer.dust_concentration !== undefined || 
      sensorDataBuffer.gas_concentration !== undefined) {
    
    // 将数据插入数据库
    db.insertSensorData({...sensorDataBuffer}); // 插入数据副本
    
    // 通过WebSocket发送给所有连接的客户端
    io.emit('data', {...sensorDataBuffer}); // 发送数据副本，避免引用问题
    
    console.log(`Data sent to clients:`, JSON.stringify({...sensorDataBuffer}));
  }
}

mqttClient.on('message', (topic, payload) => {
  try {
    const data = JSON.parse(payload.toString());
    
    // 合并传感器数据并处理
    mergeSensorData(topic, data);
  } catch (e) {
    console.error('Error parsing MQTT message:', e);
  }
});

mqttClient.on('error', (err) => {
  console.error('[WEB] MQTT Error:', err.message);
});

// 处理WebSocket连接
io.on('connection', (socket) => {
  console.log('A user connected');
  
  // 监听来自前端的控制命令
  socket.on('control', (data) => {
    console.log('Received control command:', data);
    
    // 将控制命令转发到MQTT执行器主题
    mqttClient.publish(data.topic, JSON.stringify(data.command), { qos: 0 }, (err) => {
      if (err) {
        console.error(`[WEB] Publish control command error to ${data.topic}:`, err.message);
      } else {
        console.log(`[WEB] Sent control command to ${data.topic}:`, JSON.stringify(data.command));
      }
    });
  });
  
  socket.on('disconnect', () => {
    console.log('A user disconnected');
  });
});

server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

// 优雅关闭
process.on('SIGINT', () => {
  console.log('[WEB] Closing database connection...');
  db.close();
  process.exit(0);
});