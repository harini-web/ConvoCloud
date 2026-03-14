const path = require('path')
const http = require('http')
const express = require('express')
const socketio = require('socket.io')

const formatMessage = require('./utils/messages')
const {
userJoin,
getCurrentUser,
userLeave,
getRoomUsers
} = require('./utils/users')

const app = express()
const server = http.createServer(app)
const io = socketio(server)

app.use(express.static(path.join(__dirname,'public')))

const botName="Convocloud Bot"

io.on("connection",socket=>{

socket.on("joinRoom",({username,room})=>{

const user=userJoin(socket.id,username,room)

socket.join(user.room)

socket.emit("message",
formatMessage(botName,"Welcome to Convocloud"))

socket.broadcast
.to(user.room)
.emit("message",
formatMessage(botName,`${user.username} joined the chat`))

io.to(user.room).emit("roomUsers",{
room:user.room,
users:getRoomUsers(user.room)
})

})

socket.on("chatMessage",msg=>{

const user=getCurrentUser(socket.id)

io.to(user.room).emit("message",
formatMessage(user.username,msg))

})

/* typing indicator */

socket.on("typing",()=>{

const user=getCurrentUser(socket.id)

if(user){
socket.broadcast.to(user.room).emit("typing",user.username)
}

})

/* file sharing */

socket.on("fileUpload",(data)=>{

const user=getCurrentUser(socket.id)

io.to(user.room).emit("fileMessage",{

username:user.username,
fileName:data.fileName,
fileUrl:data.fileUrl,
time:new Date().toLocaleTimeString()

})

})

socket.on("disconnect",()=>{

const user=userLeave(socket.id)

if(user){

io.to(user.room).emit("message",
formatMessage(botName,
`${user.username} left the chat`))

io.to(user.room).emit("roomUsers",{
room:user.room,
users:getRoomUsers(user.room)
})

}

})

})

const PORT=3000

server.listen(PORT,()=>console.log("Server running on port 3000"))