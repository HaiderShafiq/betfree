# BetFree - Gambling Recovery Companion

BetFree is a personal companion app designed to help people overcome gambling addiction through tracking, motivation, and community support. Built with React, Express.js, and Supabase.

## ✨ Features

- **Progress Tracking**: Monitor your days gamble-free with automatic counter
- **Urge Management**: Log and track gambling urges with intensity and triggers
- **Visual Analytics**: Chart.js powered graphs showing urge patterns over 30 days
- **Motivation Library**: Access quotes, facts, and success stories for inspiration
- **Accountability Partners**: Invite trusted friends/family for support notifications
- **Email Alerts**: Automatic notifications to partners when urges are logged
- **Streak Recovery**: Handle relapses with counter reset and progress tracking
- **Mobile Responsive**: Works seamlessly on desktop and mobile devices
- **Secure Authentication**: Email/password signup and login system

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- A Supabase account and project

### 1. Database Setup

1. Go to the [Supabase dashboard](https://supabase.com/dashboard/projects)
2. Create a new project if you haven't already
3. Once in the project page, click the "Connect" button on the top toolbar
4. Copy URI value under "Connection string" → "Transaction pooler"
5. Replace `[YOUR-PASSWORD]` with the database password you set for the project

### 2. Installation

```bash
# Clone the repository
git clone <repository-url>
cd betfree

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your configuration
nano .env
