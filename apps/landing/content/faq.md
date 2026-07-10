# Basics

## ❔ What is Senswave?
Senswave is a smart home solution that allows you to provide configurable UI for your custom smart devices and sensors, it will allow you to create a personalized experience for your home and share it with your family without technical hassle.

## 🤔 Why we are creating Senswave?
We are creating senswave to simplify the smart home experience for everyone. (Including ourselves!) We want to make it easy for anyone to design custom smart devices, connect sensors, and create personalized automations for their home without any technical hassle.

## 🧑‍🤝‍🧑 Who are we?
We are a team of passionate individuals who were inspired during studies to create something useful and innovative. We are also passionate about creating a smart devices, soldering the hardware and writing the software that makes them work.

# Application Concepts

## 🚀 How to start using Senswave?
Senswave is a smart home platform that allows you to design custom devices, connect sensors, and create personalized automations for your home without any technical hassle.

## 🏠 What's inside my Home?
Well above all **Home** is about the **People**, so you can invite them to join your home with proper rights assigned. Home also is splited by walls into **Rooms** where you can group your devices. Finally **Devices** are the smart gadgets you add to your home to make it smart.

## 📡 What is data source?
A **Data Source** is a way to connect your smart devices and sensors to the **Senswave**. It allows you to send and receive data from your devices, enabling you to monitor and control them remotely. Currently we support a MQTT server as data source. You can get one for free on the internet!

## 🔒 How is data transmited?
First of all, you provide us with cloud MQTT server url and port, you have to make sure it is using secure connection (SSL/TLS). Secondly we accept user and password for authentication to the server, but we are not storing them in our servers, so in case of breach your credentials are safe, but it also causes you to re-enter them each time connection is lost.

## 🔒 Do we keep connection to MQTT server?
Yes, we keep a persistent connection to the MQTT server. This allows us to receive real-time updates from your devices and sensors, ensuring that you always have the latest data. But sometimes we may require you to re-authenticate, for example when your session expires or connection is lost for a long period of time.

## ⚙️ How to virtualize my devices?
Well lets start by defining what is a device. A device is smart gadget that can be connected to the data-source and can send or receive data (device should be secure and we are not taking responsibility for devices and harm they cause we just allow you to send and receive data from devices). To virtualize your devices, you need to create a new device in the Senswave app and provide list of **Operations** - actions that can be performed on the device. Basing on each operation we can provide multiple **Widgets** to control and monitor the device that you will place on **Dashboard** as you like.

## 📚 Are there any tutorials available?
Currently no, but we are sure you will work this out!
