# 🎓 OS LearnHub

OS LearnHub is a interactive, gamified learning portal designed to demystify **Operating System System Calls**. Combining visual simulators, interactive mock terminal commands, step-by-step guides, and integrated knowledge check-ins, the suite helps students and developers build a robust mental model of how applications communicate with the OS Kernel (User Mode vs. Kernel Mode, Ring 3 vs. Ring 0).

---

## 🚀 Core Features

- **🏆 Achievement & Stats Dashboard**: Visual, live-updating progress dashboard with persistent achievement badges (`Beginner Medal`, `Explorer Badge`, `System Call Expert`, `OS Master Trophy`) linked directly to task completions.
- **🖥️ Interactive Linux Terminal**: A responsive bash-like command-line simulation. Execute low-level system call triggers such as `fork()`, `execve()`, `wait()`, `exit()`, `open()`, `chmod()`, and visualize kernel-level traps in real time.
- **🧪 SimLab Interactive Simulators**:
  - **Process Control Simulator**: Visualize real-time process forks, execl loads, parent-child process trees, zombie states, and init adoption of orphan processes.
  - **File Descriptor Simulator**: Open, write, read, and close simulated file descriptors, managing standard streams (stdin, stdout, stderr) and file metadata.
- **📝 Comprehensive System Call Database**: Browse and search low-level APIs like `sys_fork`, `sys_write`, `sys_read`, and trigger "Try In Terminal" quick starts.
- **📋 Workflow Pipeline Builder**: Assemble standard process execution flows in an interactive flow pipeline and test your design sequence for correctness.
- **📝 Interactive Knowledge Check**: Test your understanding with a responsive multiple-choice quiz that saves high scores in local storage.
- **📚 Curated Resource Hub**: Access quick-reference guides, cheatsheets, and standard C library header configurations (`<unistd.h>`, `<sys/wait.h>`).

---

## 🛠️ Technology Stack

- **Client-Side Framework**: Plain Vanilla JavaScript (ES6+ Module Standard)
- **Styling**: Tailwind CSS (compiled via Vite build system)
- **Icons**: Lucide Icons representation (highly optimized SVGs)
- **Development & Bundler**: Vite Development Server
- **Persistence**: Browser `localStorage` (for student grades, achievements, and scores)

---

## 📁 Project Directory Structure

```text
├── assets/                  # Public asset store and templates
├── index.html               # Main single-page application structure
├── style.css                # Global CSS (compiled Tailwind setup)
├── script.js                # Core interactive simulation state and controllers
├── LICENSE                  # Open-source MIT license distribution
└── README.md                # General documentation
```

---

## 🚀 How to Run Locally

You can run this application locally using any standard HTTP server or via the pre-configured Vite development server.

### Method 1: Using Node.js (Vite Dev Server)

1. Ensure [Node.js](https://nodejs.org/) is installed.
2. In the project root, install packages:
   ```bash
   npm install
   ```
3. Run the development environment:
   ```bash
   npm run dev
   ```
4. Access the portal at `http://localhost:3000`.

### Method 2: Pure Offline Static Playback
Simply launch the `index.html` file using any static file extension (e.g., VS Code Live Server) or compile static assets via:
```bash
npm run build
```
This produces a compiled, optimized standalone build in the `/dist` directory.

---

## 📄 License
This project is licensed under the [MIT License](LICENSE). Feel free to modify, extend, and share!
