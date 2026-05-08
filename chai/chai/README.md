# SIM Agentic Platform

A comprehensive web application for SIM card blocking and replacement services with intelligent fraud detection and secure verification processes.

## Features

### 🔐 Security & Verification
- **Digital Identifier Verification**: Secure authentication using unique digital identifiers
- **Fraud Detection**: Advanced system to detect and prevent unauthorized SIM blocking attempts
- **OTP Verification**: Two-factor authentication via email and alternate phone number
- **Alternate Number Verification**: Additional security layer using registered backup contact

### 📱 Core Functionality
- **SIM Blocking**: Instant blocking of lost or stolen SIM cards
- **Replacement Requests**: Easy ordering of replacement SIM cards
- **Agent Chat Interface**: Interactive conversational agent for guided assistance
- **Real-time Status Updates**: Live tracking of request status

### 🎨 User Experience
- **Modern UI/UX**: Clean, responsive design using Tailwind CSS
- **Mobile-Friendly**: Fully responsive interface for all devices
- **Intuitive Navigation**: Simple, user-friendly interface
- **Security Indicators**: Visual feedback for security status

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Build Tool**: Create React App

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd sim-agentic-platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## Application Flow

### 1. Report Lost SIM
- User initiates SIM blocking process
- Agent requests phone number to be blocked
- Digital identifier verification
- Alternate number verification (fraud detection)
- OTP verification via email/alternate number
- SIM successfully blocked

### 2. Request Replacement
- User fills out replacement form
- Delivery information collection
- Identity verification details
- Request submission with unique tracking ID
- Confirmation and next steps

## Security Features

### Fraud Detection System
The application includes sophisticated fraud detection:
- **Alternate Number Matching**: Verifies against registered backup contact
- **Automatic Flagging**: Suspicious requests are immediately blocked
- **Security Alerts**: Real-time notifications for fraudulent attempts

### Verification Process
1. **Phone Number**: Primary contact identification
2. **Digital Identifier**: Unique account verification
3. **Alternate Number**: Secondary security check
4. **OTP Code**: Two-factor authentication

## Demo Credentials

For testing purposes, you can use the following credentials:

- **Phone Number**: +1234567890
- **Digital Identifier**: A1B2C3D4E5F6
- **Alternate Number**: +0987654321
- **Email**: john.doe@example.com
- **OTP Code**: 123456

## Project Structure

```
sim-agentic-platform/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── HomePage.tsx          # Main landing page
│   │   ├── AgentChat.tsx         # Interactive agent interface
│   │   └── SimReplacement.tsx    # Replacement request form
│   ├── App.tsx                   # Main application component
│   ├── App.css                   # Application styles
│   ├── index.css                 # Global styles with Tailwind
│   └── index.tsx                 # Application entry point
├── package.json                  # Dependencies and scripts
├── tsconfig.json                 # TypeScript configuration
├── tailwind.config.js            # Tailwind CSS configuration
└── README.md                     # This file
```

## Key Components

### HomePage
- Landing page with two main options
- Report Lost SIM and Request Replacement
- Modern gradient design with clear CTAs

### AgentChat
- Conversational interface for SIM blocking
- Step-by-step verification process
- Real-time fraud detection
- Security status indicators

### SimReplacement
- Comprehensive replacement form
- Delivery method selection
- Identity verification collection
- Request confirmation with tracking

## Customization

### Adding New Verification Methods
To add new verification methods, modify the `AgentChat` component:
1. Add new steps to the `currentStep` type
2. Implement verification logic in `processUserInput`
3. Update the UI to handle new input types

### Styling
The application uses Tailwind CSS for styling:
- Modify `tailwind.config.js` for theme customization
- Update component classes for design changes
- Responsive design is built-in

## Security Considerations

- **Never hardcode sensitive information** in production
- **Implement proper backend validation** for all inputs
- **Use HTTPS** in production environments
- **Implement rate limiting** for OTP requests
- **Add audit logging** for security events

## Future Enhancements

- [ ] Backend API integration
- [ ] Real database implementation
- [ ] Email/SMS service integration
- [ ] Advanced fraud detection algorithms
- [ ] Multi-language support
- [ ] Admin dashboard
- [ ] Analytics and reporting

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.

---

**⚠️ Important**: This is a demonstration application. For production use, ensure proper security measures, backend integration, and compliance with telecommunications regulations.
