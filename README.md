# Ormuri Language Preservation Platform

A full-stack MERN application designed to preserve endangered languages, with a special focus on the Ormuri language. This platform allows users to contribute text and audio, validate contributions, and learn languages through an AI-powered chatbot.

## Features

### For Users

- **Authentication**: Secure login and signup with JWT tokens
- **Language Selection**: Choose from multiple endangered languages
- **Contribution System**:
  - Write text contributions in endangered languages
  - Record audio pronunciations
  - Request new language additions
- **Validation System**:
  - Apply to become a validator
  - Review and approve/reject text and audio contributions
- **Learning Interface**:
  - Interactive chatbot for Ormuri language learning
  - Translation between Ormuri and English
  - (Model integration required)

### For Administrators

- **Dashboard**: Overview of platform statistics
- **Language Management**: Add, edit, and manage languages
- **Validator Approval**: Review and approve validator requests
- **Contact Requests**: Manage language inclusion requests
- **Content Moderation**: Monitor contributions and validations

## Tech Stack

### Backend

- **Node.js** & **Express.js** - Server framework
- **MongoDB** with **Mongoose** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File uploads (audio recordings)

### Frontend

- **React** - UI framework
- **React Router** - Navigation
- **Axios** - API calls
- **Context API** - State management

## Project Structure

```
Ormuri Project 100/
├── backend/
│   ├── models/           # MongoDB schemas
│   ├── routes/           # API routes
│   ├── middleware/       # Auth & upload middleware
│   ├── uploads/          # Audio file storage
│   ├── server.js         # Server entry point
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── context/      # Auth context
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend folder:

   ```powershell
   cd backend
   ```

2. Install dependencies:

   ```powershell
   npm install
   ```

3. Create a `.env` file in the backend folder (copy from `.env.example`):

   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/ormuri-platform
   JWT_SECRET=your_secret_key_here_change_in_production
   JWT_EXPIRE=7d
   NODE_ENV=development
   ```

4. Create the uploads directory:

   ```powershell
   mkdir uploads/audio
   ```

5. Start MongoDB (if using local):

   ```powershell
   mongod
   ```

6. Start the backend server:
   ```powershell
   npm run dev
   ```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend folder:

   ```powershell
   cd frontend
   ```

2. Install dependencies:

   ```powershell
   npm install
   ```

3. Configure frontend environment variables:

   ```powershell
   copy .env.example .env
   ```

   Update the RAG settings in `frontend/.env` for your external FastAPI project:

   ```env
   REACT_APP_RAG_API_BASE_URL=http://localhost:8000
   REACT_APP_RAG_API_PATH=/api/rag
   REACT_APP_RAG_ASK_PATH=/ask
   ```

   Notes:
   - `REACT_APP_RAG_API_PATH` should match your FastAPI POST endpoint that accepts `{ "query": "...", "history": [...] }`.
   - `REACT_APP_RAG_ASK_PATH` is used as fallback and should accept `{ "question": "..." }`.
   - If you already use `REACT_APP_RAG_API_URL`, it still works and overrides base/path settings.

4. Start the React development server:
   ```powershell
   npm start
   ```

The frontend will run on `http://localhost:3000`

## Initial Setup

### Create Admin Account

1. First, create a regular account through the signup page
2. Connect to MongoDB and manually update the user's role:

```javascript
// In MongoDB shell or Compass
db.users.updateOne(
  { email: "your-admin@email.com" },
  { $set: { role: "super_admin" } },
);
```

### Admin Credentials

After creating your admin account:

- **Email**: (your email)
- **Password**: (your password)
- **Role**: super_admin

### Verify Languages

1. Log in as admin (admin@ormuri.com / admin123)
2. Go to Admin Dashboard → Languages tab
3. You should see:
   - Ormuri (ORM) - with learning model enabled
   - Wakhi (WBL)
   - Burushaski (BSK)
   - Kalasha (KLS)

You can add more languages through the admin dashboard.

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Languages

- `GET /api/languages` - Get all active languages
- `GET /api/languages/:id` - Get single language

### Contributions

- `POST /api/contributions/text` - Submit text contribution
- `POST /api/contributions/audio` - Submit audio contribution
- `GET /api/contributions/text/pending` - Get texts for recording
- `GET /api/contributions/my` - Get user's contributions

### Validations

- `POST /api/validations/request` - Request validator status
- `GET /api/validations/pending` - Get pending validations
- `POST /api/validations/text/:id` - Validate text
- `POST /api/validations/audio/:id` - Validate audio

### Admin

- `GET /api/admin/dashboard` - Dashboard statistics
- `GET /api/admin/validators/pending` - Pending validator requests
- `POST /api/admin/validators/:id/approve` - Approve validator
- `POST /api/admin/validators/:id/reject` - Reject validator
- `POST /api/admin/languages` - Create language
- `GET /api/admin/languages` - Get all languages
- `PUT /api/admin/languages/:id` - Update language
- `DELETE /api/admin/languages/:id` - Delete language
- `GET /api/admin/contact-requests` - Get contact requests
- `PUT /api/admin/contact-requests/:id` - Update request status

### Contact

- `POST /api/contact` - Submit language request
- `GET /api/contact/my` - Get user's requests

## User Roles

1. **User** (default)
   - Contribute text and audio
   - Submit language requests
   - Learn languages

2. **Validator**
   - All user permissions
   - Validate text and audio contributions
   - Must be approved by admin

3. **Super Admin**
   - All validator permissions
   - Approve validators
   - Manage languages
   - Review contact requests

## Integrating Your Ormuri Learning Model

To integrate your trained Ormuri language model:

1. Create a new API endpoint in the backend (e.g., `/api/ormuri/chat`)
2. Update [LearnOrmuri.js](frontend/src/pages/LearnOrmuri.js) in the `handleSend` function:

```javascript
const handleSend = async () => {
  // ... existing code ...

  try {
    const response = await axios.post("/api/ormuri/chat", {
      message: input,
      history: messages,
    });

    const botResponse = {
      role: "assistant",
      content: response.data.message,
      audio: response.data.audioUrl, // if TTS is available
    };

    setMessages((prev) => [...prev, botResponse]);
  } catch (error) {
    // error handling
  }
};
```

3. For TTS (Text-to-Speech), add audio playback in the message display

## Development Tips

- Backend runs on port 5000
- Frontend runs on port 3000
- Frontend proxies API requests to backend
- Audio files are stored in `backend/uploads/audio/`
- Use MongoDB Compass to view/manage database

## Future Enhancements

- [ ] Email notifications for validator approvals
- [ ] Advanced search and filtering
- [ ] Export validated content
- [ ] Multi-language UI support
- [ ] Mobile app version
- [ ] Analytics dashboard
- [ ] Batch upload for contributions
- [ ] Community forums

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues or questions, please create an issue in the repository or contact the development team.
