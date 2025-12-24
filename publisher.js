require('dotenv').config();
const mqtt = require('mqtt');

const url = process.env.MQTT_URL || 'mqtt://localhost:1883';

const client = mqtt.connect(url, {
  username: process.env.MQTT_USERNAME || undefined,
  password: process.env.MQTT_PASSWORD || undefined,
});

client.on('connect', () => {
  console.log('[PUB] Connected:', url);

  // 模拟多个传感器的数据发布
  setInterval(() => {
    // 温湿度传感器数据
    const tempHumData = {
      deviceId: 'temp-humidity-sensor-001',
      ts: Date.now(),
      temperature: (20 + Math.random() * 5).toFixed(2),
      humidity: (40 + Math.random() * 10).toFixed(2),
    };
    
    // 粉尘浓度传感器数据
    const dustData = {
      deviceId: 'dust-sensor-001',
      ts: Date.now(),
      dust_concentration: (50 + Math.random() * 30).toFixed(2), // 单位: μg/m³
    };
    
    // 气体传感器数据
    const gasData = {
      deviceId: 'gas-sensor-001',
      ts: Date.now(),
      gas_concentration: (0.5 + Math.random() * 0.3).toFixed(2), // 单位: ppm
    };
    
    // 烟雾传感器数据
    const smokeData = {
      deviceId: 'smoke-sensor-001',
      ts: Date.now(),
      smoke_status: Math.random() > 0.95 ? 1 : 0, // 1表示检测到烟雾，0表示正常
    };
    
    // 光照传感器数据
    const lightData = {
      deviceId: 'light-sensor-001',
      ts: Date.now(),
      light_intensity: (200 + Math.random() * 300).toFixed(2), // 单位: lux
    };
    
    // 发布所有传感器数据到不同的MQTT主题
    const topics = [
      { topic: 'factory/sensor/temperature', data: tempHumData },
      { topic: 'factory/sensor/dust', data: dustData },
      { topic: 'factory/sensor/gas', data: gasData },
      { topic: 'factory/sensor/smoke', data: smokeData },
      { topic: 'factory/sensor/light', data: lightData }
    ];

    topics.forEach(item => {
      const payload = JSON.stringify(item.data);
      client.publish(item.topic, payload, { qos: 0 }, (err) => {
        if (err) {
          console.error(`[PUB] Publish error to ${item.topic}:`, err.message);
        } else {
          console.log(`[PUB] Sent to ${item.topic}:`, payload);
        }
      });
    });
  }, 3000); // 每3秒发送一次数据
});

client.on('error', (err) => console.error('[PUB] Error:', err.message));