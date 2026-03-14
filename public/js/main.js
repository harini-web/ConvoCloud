const socket = io()

const chatForm = document.getElementById("chat-form")
const msgInput = document.getElementById("msg")
const chatMessages = document.getElementById("chat-messages")
const typingDiv = document.getElementById("typing")
const typingUser = document.getElementById("typing-user")
const fileInput = document.getElementById("file-input")

const roomName = document.getElementById("room-name")
const userList = document.getElementById("users")

const {username,room} = Qs.parse(location.search,{
ignoreQueryPrefix:true
})

socket.emit("joinRoom",{username,room})

let typingTimeout

msgInput.addEventListener("input",()=>{
socket.emit("typing")
})

socket.on("typing",(user)=>{

typingDiv.style.display="block"
typingUser.innerText=user+" is typing..."

clearTimeout(typingTimeout)

typingTimeout=setTimeout(()=>{
typingDiv.style.display="none"
},2000)

})

socket.on("roomUsers",({room,users})=>{

roomName.innerText=room

userList.innerHTML=""

users.forEach(user=>{
const li=document.createElement("li")
li.innerText=user.username
userList.appendChild(li)
})

})

socket.on("message",message=>{

outputMessage(message)

chatMessages.scrollTop=chatMessages.scrollHeight

})

chatForm.addEventListener("submit",e=>{

e.preventDefault()

const msg=msgInput.value

socket.emit("chatMessage",msg)

msgInput.value=""
msgInput.focus()

})

fileInput.addEventListener("change",()=>{

const file=fileInput.files[0]

const reader=new FileReader()

reader.onload=function(){

socket.emit("fileUpload",{
fileName:file.name,
fileUrl:reader.result
})

}

reader.readAsDataURL(file)

})

socket.on("fileMessage",(data)=>{

const div=document.createElement("div")

div.classList.add("message")

div.innerHTML=`
<div class="avatar">${data.username.charAt(0)}</div>
<div>
<b>${data.username}</b>
<span>${data.time}</span>
<p><a href="${data.fileUrl}" download="${data.fileName}">📎 ${data.fileName}</a></p>
</div>
`

chatMessages.appendChild(div)

})

function outputMessage(message){

const div=document.createElement("div")

div.classList.add("message")

/* Assign color based on username */

let colorClass="user1"

const code=message.username.charCodeAt(0)%5

if(code===1) colorClass="user2"
if(code===2) colorClass="user3"
if(code===3) colorClass="user4"
if(code===4) colorClass="user5"

div.classList.add(colorClass)

div.innerHTML=`
<div class="avatar">${message.username.charAt(0)}</div>
<div>
<b>${message.username}</b>
<span>${message.time}</span>
<p>${message.text}</p>
</div>
`

chatMessages.appendChild(div)

}