require('dotenv').config();
const mqtt = require('mqtt');

const url = process.env.MQTT_URL || 'mqtt://localhost:1883';

const client = mqtt.connect(url, {
  username: process.env.MQTT_USERNAME || undefined,
  password: process.env.MQTT_PASSWORD || undefined,
});

// 订阅控制命令主题
const controlTopics = [
  'factory/actuator/ventilation',
  'factory/actuator/spray',
  'factory/actuator/alarm',
  'factory/actuator/light'
];

client.on('connect', () => {
  console.log('[ACTUATOR] Connected to broker:', url);
  
  client.subscribe(controlTopics, { qos: 0 }, (err) => {
    if (err) {
      console.error('[ACTUATOR] Subscribe error:', err);
    } else {
      console.log('[ACTUATOR] Subscribed to control topics:', controlTopics.join(', '));
    }
  });
});

// 模拟执行器响应
client.on('message', (topic, payload) => {
  console.log(`[ACTUATOR] Received command on ${topic}: ${payload.toString()}`);
  
  try {
    const command = JSON.parse(payload.toString());
    
    switch(topic) {
      case 'factory/actuator/ventilation':
        handleVentilationCommand(command);
        break;
      case 'factory/actuator/spray':
        handleSprayCommand(command);
        break;
      case 'factory/actuator/alarm':
        handleAlarmCommand(command);
        break;
      case 'factory/actuator/light':
        handleLightCommand(command);
        break;
      default:
        console.log(`[ACTUATOR] Unknown topic: ${topic}`);
    }
  } catch (e) {
    console.error('[ACTUATOR] Error parsing command:', e);
  }
});

// 处理通风系统命令
function handleVentilationCommand(command) {
  console.log(`[VENTILATION] Setting ventilation to: ${command.status ? 'ON' : 'OFF'} with speed: ${command.speed || 'N/A'}`);
  
  // 模拟通风系统响应
  setTimeout(() => {
    const response = {
      deviceId: 'ventilation-system-001',
      command: 'ventilation',
      status: 'executed',
      timestamp: Date.now()
    };
    
    client.publish('factory/response/ventilation', JSON.stringify(response), { qos: 0 });
    console.log('[VENTILATION] Response sent:', JSON.stringify(response));
  }, 500);
}

// 处理喷雾降尘系统命令
function handleSprayCommand(command) {
  console.log(`[SPRAY] Setting spray system to: ${command.status ? 'ON' : 'OFF'} with intensity: ${command.intensity || 'N/A'}`);
  
  // 模拟喷雾系统响应
  setTimeout(() => {
    const response = {
      deviceId: 'spray-system-001',
      command: 'spray',
      status: 'executed',
      timestamp: Date.now()
    };
    
    client.publish('factory/response/spray', JSON.stringify(response), { qos: 0 });
    console.log('[SPRAY] Response sent:', JSON.stringify(response));
  }, 500);
}

// 处理报警系统命令
function handleAlarmCommand(command) {
  console.log(`[ALARM] Setting alarm to: ${command.status ? 'ON' : 'OFF'} with level: ${command.level || 'N/A'}`);
  
  // 模拟报警系统响应
  setTimeout(() => {
    const response = {
      deviceId: 'alarm-system-001',
      command: 'alarm',
      status: 'executed',
      timestamp: Date.now()
    };
    
    client.publish('factory/response/alarm', JSON.stringify(response), { qos: 0 });
    console.log('[ALARM] Response sent:', JSON.stringify(response));
  }, 500);
}

// 处理照明系统命令
function handleLightCommand(command) {
  console.log(`[LIGHT] Setting light to: ${command.status ? 'ON' : 'OFF'} with brightness: ${command.brightness || 'N/A'}`);
  
  // 模拟照明系统响应
  setTimeout(() => {
    const response = {
      deviceId: 'light-system-001',
      command: 'light',
      status: 'executed',
      timestamp: Date.now()
    };
    
    client.publish('factory/response/light', JSON.stringify(response), { qos: 0 });
    console.log('[LIGHT] Response sent:', JSON.stringify(response));
  }, 500);
}

client.on('error', (err) => {
  console.error('[ACTUATOR] Error:', err.message);
});

// 模拟传感器数据，用于测试执行器联动
setInterval(() => {
  // 模拟高粉尘浓度时自动启动喷雾系统
  if (Math.random() > 0.8) {
    const dustLevel = 80 + Math.random() * 20; // 高粉尘浓度
    
    if (dustLevel > 70) {
      console.log(`[AUTOMATION] High dust detected: ${dustLevel}, activating spray system`);
      const sprayCommand = {
        deviceId: 'spray-system-001',
        command: 'activate',
        status: true,
        intensity: 70,
        timestamp: Date.now()
      };
      
      client.publish('factory/actuator/spray', JSON.stringify(sprayCommand), { qos: 0 });
    }
  }
  
  // 模拟烟雾检测时启动报警
  if (Math.random() > 0.9) {
    console.log('[AUTOMATION] Smoke detected, activating alarm');
    const alarmCommand = {
      deviceId: 'alarm-system-001',
      command: 'activate',
      status: true,
      level: 'high',
      timestamp: Date.now()
    };
    
    client.publish('factory/actuator/alarm', JSON.stringify(alarmCommand), { qos: 0 });
  }
}, 5000); // 每5秒检查一次

console.log('[ACTUATOR] Automation system started');