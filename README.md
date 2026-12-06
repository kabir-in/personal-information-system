Personal Information System (PIS)

Project Overview

Personal Information System (PIS) is a web-based application developed to manage and organize personal information efficiently. It allows users to store, view, search, update and delete personal records through a simple and responsive interface.

The application uses MongoDB Atlas as its database to store records and a Node.js and Express.js backend to handle API requests.

Features

- Dashboard: Displays an overview of stored records, email addresses and phone numbers.
- Add Records: Add personal information with details such as name, email, phone, date of birth, category, address and notes.
- View Records: View saved personal information.
- Edit Records: Update existing records.
- Delete Records: Remove unwanted records.
- Search: Find records using the search functionality.
- Categories: Organize records into Family, Friends, Work and Other.
- JSON Backup: Export and import records in JSON format.
- CSV Export: Export records for spreadsheet use.
- Responsive Design: Interface supports desktop and mobile screens.
- Cloud Database: Store records in MongoDB Atlas.

Technologies Used

Frontend

- HTML5
- CSS3
- Vanilla JavaScript

Backend

- Node.js
- Express.js
- REST API
- Mongoose

Database

- MongoDB Atlas

Development and Deployment Tools

- GitHub
- Render

Project Architecture

The application follows a client-server architecture.

1. The frontend provides the user interface.
2. JavaScript sends HTTP requests to the backend.
3. Express.js handles API requests.
4. Mongoose manages communication with MongoDB.
5. MongoDB Atlas stores the personal records.
6. The backend returns responses to the frontend.

Data Flow:

Frontend → Express.js API → Mongoose → MongoDB Atlas

Database Description

The application uses MongoDB Atlas, a cloud-based NoSQL database.

Personal records are stored as documents in a MongoDB collection.

Each record contains the following fields:

Field| Description
Name| Person's full name
Email| Email address
Phone| Contact number
DOB| Date of birth
Category| Family, Friends, Work or Other
Address| Residential address
Notes| Additional information

MongoDB provides flexible document-based data storage.

CRUD Operations

The application supports all four basic database operations:

- Create: Add a new personal record.
- Read: Retrieve and display saved records.
- Update: Modify an existing record.
- Delete: Remove a record from the database.

API Endpoints

Method| Endpoint| Purpose
GET| "/api/health"| Check server and database status
GET| "/api/records"| Retrieve all records
POST| "/api/records"| Create a new record
PUT| "/api/records/:id"| Update an existing record
DELETE| "/api/records/:id"| Delete a record

Installation and Setup

Prerequisites

- Node.js installed
- npm installed
- MongoDB Atlas account

Steps

1. Clone or download this repository.
2. Open the project folder in a terminal.
3. Install the required dependencies:

npm install

4. Create a ".env" file in the project root directory.
5. Add the following environment variables:

MONGODB_URI=your_mongodb_connection_string
PORT=5000

6. Replace the MongoDB URI with your own MongoDB Atlas connection string.
7. Start the application:

npm start

8. Open "http://localhost:5000" in your browser.

Environment Variables

Variable| Description
MONGODB_URI| MongoDB Atlas connection string
PORT| Port number used by the server

Security Note: The ".env" file contains sensitive database credentials and should never be uploaded to GitHub.

Data Privacy

Personal records are stored in the MongoDB database connected to the application. Database credentials are managed through environment variables.

Users should avoid storing passwords, banking details or other highly sensitive personal information in this academic project.

Project Purpose

This project was developed as an academic project to understand frontend development, backend development, REST APIs, database connectivity and CRUD operations using MongoDB.

---

Project: Personal Information System (PIS)
Type: Academic Web Development Project
