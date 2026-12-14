const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// تقديم ملفات الواجهة من المجلد الحالي أو مجلد public
app.use(express.static(__dirname));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

io.on('connection', (socket) => {
  console.log('مستخدم متصل:', socket.id);

  // انضمام المستخدم كـ (راكب) أو (تاكسي)
  socket.on('registerRole', (data) => {
    socket.role = data.role;
    socket.userName = data.name;
    if (data.role === 'driver') {
      socket.join('drivers');
      console.log(`السائق ${data.name} متصل وجاهز.`);
    } else {
      console.log(`الراكب ${data.name} متصل.`);
    }
  });

  // استقبال طلب التاكسي من الراكب وإرساله لكل السائقين فوراً
  socket.on('requestTaxi', (rideData) => {
    console.log('طلب تاكسي جديد من:', rideData.name, rideData.location);
    io.to('drivers').emit('incomingRide', {
      passengerId: socket.id,
      name: rideData.name,
      location: rideData.location
    });
  });

  // قبول السائق للطلب وإبلاغ الراكب
  socket.on('acceptRide', (data) => {
    io.to(data.passengerId).emit('rideAccepted', {
      driverName: socket.userName
    });
  });

  socket.on('disconnect', () => {
    console.log('مستخدم غادر:', socket.id);
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`التطبيق يعمل الآن على الرابط: http://localhost:${PORT}`);
});
