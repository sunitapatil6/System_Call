// ==========================================
// OS LEARNHUB - CORE ENGINE & STATE MANAGER
// ==========================================

// --- State Definition ---
let progress = {
  completed: ['intro'], // Intro is unlocked by default
  scores: { quiz: 0 },
  lastVisit: new Date().toISOString().split('T')[0]
};

// --- System Calls Catalog ---
const syscalls = [
  { id: 'sys_fork', name: 'sys_fork (clone)', cat: 'process', desc: 'Clones the calling parent process to create an identical child process. Copies memory pages (using Copy-on-Write).', code: 'asmlinkage long sys_fork(void);\n// Returns child PID to parent, 0 to child' },
  { id: 'sys_execve', name: 'sys_execve (load)', cat: 'process', desc: 'Overwrites current process memory layout and loads a fresh compiled binary executable into execution state.', code: 'int sys_execve(const char *filename, char *const argv[], char *const envp[]);' },
  { id: 'sys_wait4', name: 'sys_wait4 (wait)', cat: 'process', desc: 'Suspends the execution of the calling process until one of its spawned child threads exits or receives a kill signal.', code: 'pid_t sys_wait4(pid_t pid, int *stat_addr, int options, struct rusage *ru);' },
  { id: 'sys_exit', name: 'sys_exit (terminate)', cat: 'process', desc: 'Terminates the calling process, releases all allocated memory blocks, files, and updates exit code status for the parent wait.', code: 'void sys_exit(int status);' },
  { id: 'sys_open', name: 'sys_open (create)', cat: 'file', desc: 'Allocates a new file pointer slot in the system descriptor index table, establishing path links with desired access flags.', code: 'int sys_open(const char *filename, int flags, umode_t mode);' },
  { id: 'sys_read', name: 'sys_read (fetch)', cat: 'file', desc: 'Fetches sequential characters or raw bytes from an allocated file descriptor index buffer into user thread memory.', code: 'ssize_t sys_read(unsigned int fd, char *buf, size_t count);' },
  { id: 'sys_write', name: 'sys_write (push)', cat: 'file', desc: 'Pushes character sequences or data buffers from user memory space out to an open file descriptor output channel.', code: 'ssize_t sys_write(unsigned int fd, const char *buf, size_t count);' },
  { id: 'sys_close', name: 'sys_close (release)', cat: 'file', desc: 'Deallocates a file descriptor index from the active table, allowing the operating system to reuse the descriptor slot.', code: 'int sys_close(unsigned int fd);' },
  { id: 'sys_chmod', name: 'sys_chmod (secure)', cat: 'security', desc: 'Alters access mask security configurations of target storage paths using standard octal permissions configurations.', code: 'int sys_chmod(const char *filename, umode_t mode);' },
  { id: 'sys_ioctl', name: 'sys_ioctl (device control)', cat: 'device', desc: 'Invokes physical hardware or driver controls not covered by standard file operations (e.g. terminal resizing).', code: 'int sys_ioctl(unsigned int fd, unsigned int cmd, unsigned long arg);' }
];

// --- Process Sandbox Nodes ---
let processes = [
  { pid: 1, ppid: 0, name: 'systemd (init)', state: 'Running', children: [200] },
  { pid: 200, ppid: 1, name: 'bash', state: 'Running', children: [] }
];
let selectedPid = 200;
let pidCounter = 201;

// --- File Sandbox Descriptors ---
let fileDescriptors = [
  { fd: 0, path: '/dev/stdin (Keyboard Console input)', flags: 'O_RDONLY', status: 'Open' },
  { fd: 1, path: '/dev/stdout (Display terminal)', flags: 'O_WRONLY', status: 'Open' },
  { fd: 2, path: '/dev/stderr (Display terminal error buffer)', flags: 'O_WRONLY', status: 'Open' }
];
let fdCounter = 3;

// --- Pipeline Sequence State ---
let activePipeline = [];

// --- Quiz Questions ---
const quizQuestions = [
  {
    q: 'Which protection ring represents standard user applications running in unprivileged state?',
    opts: ['A. Ring 0 (Kernel Mode)', 'B. Ring 3 (User Mode)', 'C. Ring -1 (Hypervisor Mode)', 'D. Ring 1 (Device Drivers)'],
    correct: 1,
    exp: 'Ring 3 User Mode restricts programs from accessing raw disk or hardware registers directly, requiring a trap/interrupt to delegate instructions.'
  },
  {
    q: 'What is the primary function of the wait() system call in Unix-based process scheduling?',
    opts: [
      'A. Force a process to enter sleep state indefinitely',
      'B. Force a child process to exit immediately',
      'C. Suspend the parent thread until one of its children terminates',
      'D. Synchronize memory caches across distinct physical hardware boards'
    ],
    correct: 2,
    exp: 'A parent process calls wait() to block execution until a spawned child process terminates, allowing it to reap the child exit status.'
  },
  {
    q: 'What happens to a child process if its parent terminates before calling wait()?',
    opts: [
      'A. It becomes a Zombie process and is permanently frozen',
      'B. It is adopted by init (PID 1) and continues normal cleanup lifecycle',
      'C. The kernel kills the child thread instantly',
      'D. It gains full CPU super-user execution rights'
    ],
    correct: 1,
    exp: 'Orphaned child processes whose parents exit are adopted by the init daemon (PID 1) to ensure proper exit reaping.'
  },
  {
    q: 'Which system file descriptor is allocated automatically for stderr stream operations?',
    opts: ['A. Descriptor Index 0', 'B. Descriptor Index 1', 'C. Descriptor Index 2', 'D. Descriptor Index 3'],
    correct: 2,
    exp: 'Standard streams map as: Stdin = FD 0, Stdout = FD 1, and Stderr = FD 2.'
  },
  {
    q: 'Which machine instruction triggers a low level CPU privilege mode shift (Trap) on x86_64 architectures?',
    opts: ['A. syscall / int 0x80', 'B. jmp kernel_start', 'C. push %rax', 'D. cli / sti interrupt locks'],
    correct: 0,
    exp: 'The hardware syscall assembly command triggers an interrupt gate, forcing the processor execution pointer to shift to kernel registers.'
  }
];
let activeQuizIndex = 0;
let quizScore = 0;


// ==========================================
// INITIALIZATION AND LIFECYCLE
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize State
  loadProgress();

  // 2. Set Up Navigation Listeners
  setUpNavigation();

  // 3. Set Up Concept Lab Events
  setUpConceptLab();

  // 4. Set Up SimLab Handlers
  setUpSimulators();

  // 5. Set Up Mock Terminal
  setUpTerminal();

  // 6. Set Up System Directory
  setUpDirectory();

  // 7. Set Up Workflow Builder
  setUpPipelineBuilder();

  // 8. Set Up Quiz Lab
  setUpQuiz();

  // 9. Initial Render
  renderDashboard();
  renderProcessTree();
  renderFileTable();
  renderSyscallDirectory();
  lucide.createIcons();
});


// ==========================================
// STATE MANAGEMENT (LOCAL STORAGE)
// ==========================================
function loadProgress() {
  const saved = localStorage.getItem('os_student_progress');
  if (saved) {
    progress = JSON.parse(saved);
  } else {
    progress = {
      completed: ['intro'],
      scores: { quiz: 0 },
      lastVisit: new Date().toISOString().split('T')[0]
    };
    saveProgress();
  }
}

function saveProgress() {
  localStorage.setItem('os_student_progress', JSON.stringify(progress));
}

function completeStep(stepId) {
  if (!progress.completed.includes(stepId)) {
    progress.completed.push(stepId);
    saveProgress();
    renderDashboard();
    
    // Show a small, non-blocking toast or banner in dashboard
    addProcessLog(`[ACHIEVEMENT] Completed learning checkpoint: ${stepId}`);
  }
}


// ==========================================
// LAYOUT & NAVIGATION CONTROLLERS
// ==========================================
function setUpNavigation() {
  const tabButtons = document.querySelectorAll('.nav-tab-btn');
  const mobileButtons = document.querySelectorAll('.mobile-nav-btn');
  const footerLinks = document.querySelectorAll('.footer-mod-link');
  const allTabContents = document.querySelectorAll('.tab-content');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileTrigger = document.getElementById('mobile-menu-trigger');

  function switchTab(tabId) {
    // Hide all contents
    allTabContents.forEach(content => content.classList.add('hidden'));
    
    // Show active content
    const activeSection = document.getElementById(`tab-content-${tabId}`);
    if (activeSection) {
      activeSection.classList.remove('hidden');
    }

    // Update active visual styles on desktop tabs
    tabButtons.forEach(btn => {
      const target = btn.getAttribute('data-tab');
      if (target === tabId) {
        btn.className = 'nav-tab-btn flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all text-indigo-400 bg-indigo-500/10 border border-indigo-500/20';
      } else {
        btn.className = 'nav-tab-btn flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all text-slate-400 hover:text-slate-200';
      }
    });

    // Update active styles on mobile drawers
    mobileButtons.forEach(btn => {
      const target = btn.getAttribute('data-tab');
      if (target === tabId) {
        btn.className = 'mobile-nav-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-indigo-400 bg-indigo-500/10';
      } else {
        btn.className = 'mobile-nav-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-slate-400';
      }
    });

    // Hide mobile menu drawer if showing
    if (mobileDrawer) {
      mobileDrawer.classList.add('hidden');
    }

    // Scroll to learning hub focus point
    const headerOffset = 80;
    const offsetPosition = activeSection.getBoundingClientRect().top + window.pageYOffset - headerOffset;
    window.scrollTo({ top: offsetPosition, behavior: 'smooth' });

    // Refresh icons
    lucide.createIcons();
  }

  // Desktop navigation click handlers
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab(btn.getAttribute('data-tab'));
    });
  });

  // Mobile navigation click handlers
  mobileButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab(btn.getAttribute('data-tab'));
    });
  });

  // Footer modular links click handlers
  footerLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab(link.getAttribute('data-tab'));
    });
  });

  // Toggle mobile drawer
  if (mobileTrigger && mobileDrawer) {
    mobileTrigger.addEventListener('click', () => {
      mobileDrawer.classList.toggle('hidden');
    });
  }
}


// ==========================================
// MODULE 1: STUDENT DASHBOARD RENDERS
// ==========================================
function renderDashboard() {
  const totalSteps = 6;
  const completedCount = progress.completed.length;
  const calculatedPercent = Math.min(100, Math.round((completedCount / totalSteps) * 100));

  // 1. Update text elements
  document.getElementById('progress-percent').innerText = `${calculatedPercent}%`;
  document.getElementById('dashboard-steps-ratio').innerText = `${completedCount} of ${totalSteps} completed`;
  
  // 2. Update progress bars
  const progressBar = document.getElementById('dashboard-progress-bar');
  progressBar.style.width = `${calculatedPercent}%`;

  // 3. Update SVG Circular dash offsets (Total radius is 64, circumference is 402px)
  const circleElement = document.getElementById('progress-circle');
  const circumference = 402;
  const dashOffset = circumference - (calculatedPercent / 100) * circumference;
  circleElement.setAttribute('stroke-dashoffset', dashOffset);

  // 4. Update visit dates & quiz metrics
  document.getElementById('dashboard-last-visit').innerText = progress.lastVisit || 'Today';
  document.getElementById('dashboard-quiz-score').innerText = `${progress.scores.quiz || 0}%`;

  // 5. Update lock status states for achievement cards
  updateAchievementBadges();

  // Reset Progress Button Trigger
  const resetBtn = document.getElementById('reset-progress-btn');
  resetBtn.onclick = () => {
    if (confirm('Are you sure you want to reset all OS LearnHub progress and achievements? This cannot be undone.')) {
      progress = {
        completed: ['intro'],
        scores: { quiz: 0 },
        lastVisit: new Date().toISOString().split('T')[0]
      };
      saveProgress();
      renderDashboard();
      location.reload();
    }
  };
}

function updateAchievementBadges() {
  // Explorer: Unlocked if at least 3 checkpoints are completed
  const explorerUnlocked = progress.completed.length >= 3;
  const explorerCard = document.getElementById('badge-explorer');
  const explorerStatus = document.getElementById('badge-status-explorer');
  if (explorerUnlocked) {
    explorerCard.className = 'p-4 rounded-2xl border bg-slate-900 border-indigo-500/30 text-indigo-300 flex items-start gap-3';
    explorerStatus.className = 'inline-block mt-2 text-[8px] bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/25 uppercase font-mono tracking-wider font-bold';
    explorerStatus.innerText = 'UNLOCKED';
    explorerCard.querySelector('i').setAttribute('data-lucide', 'award');
  }

  // Pipeline Architect: Unlocked if 'pipeline' completed step is recorded
  const pipelineUnlocked = progress.completed.includes('pipeline');
  const expertCard = document.getElementById('badge-expert');
  const expertStatus = document.getElementById('badge-status-expert');
  if (pipelineUnlocked) {
    expertCard.className = 'p-4 rounded-2xl border bg-slate-900 border-indigo-500/30 text-indigo-300 flex items-start gap-3';
    expertStatus.className = 'inline-block mt-2 text-[8px] bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/25 uppercase font-mono tracking-wider font-bold';
    expertStatus.innerText = 'UNLOCKED';
    expertCard.querySelector('i').setAttribute('data-lucide', 'award');
  }

  // OS Master Trophy: Unlocked if quiz high score >= 80%
  const masterUnlocked = (progress.scores.quiz || 0) >= 80;
  const masterCard = document.getElementById('badge-master');
  const masterStatus = document.getElementById('badge-status-master');
  if (masterUnlocked) {
    masterCard.className = 'p-4 rounded-2xl border bg-slate-900 border-indigo-500/30 text-indigo-300 flex items-start gap-3';
    masterStatus.className = 'inline-block mt-2 text-[8px] bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/25 uppercase font-mono tracking-wider font-bold';
    masterStatus.innerText = 'UNLOCKED';
    masterCard.querySelector('i').setAttribute('data-lucide', 'trophy');
  }
}


// ==========================================
// MODULE 2: SYSTEM ARCHITECTURE LAB
// ==========================================
function setUpConceptLab() {
  const conceptTabs = document.querySelectorAll('.concept-tab-btn');
  const conceptPanels = document.querySelectorAll('.concept-panel');

  conceptTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetConcept = tab.getAttribute('data-concept');

      // Update button classes
      conceptTabs.forEach(btn => {
        if (btn === tab) {
          btn.className = 'concept-tab-btn px-4 py-2 bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-medium rounded-xl transition-all';
        } else {
          btn.className = 'concept-tab-btn px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium rounded-xl transition-all';
        }
      });

      // Show/Hide target panel
      conceptPanels.forEach(panel => {
        if (panel.id === `concept-content-${targetConcept}`) {
          panel.classList.remove('hidden');
        } else {
          panel.classList.add('hidden');
        }
      });

      lucide.createIcons();
    });
  });

  // Animated Trap event trigger demo
  const triggerTrapBtn = document.getElementById('trigger-trap-demo');
  if (triggerTrapBtn) {
    triggerTrapBtn.addEventListener('click', () => {
      const s1 = document.getElementById('trap-step-1');
      const s2 = document.getElementById('trap-step-2');
      const s3 = document.getElementById('trap-step-3');
      const arrow1 = document.getElementById('trap-arrow-1');
      const arrow2 = document.getElementById('trap-arrow-2');

      // Reset
      s1.className = 'p-2 rounded bg-slate-900 border border-slate-800 text-slate-300 transition-all';
      s2.className = 'p-2 rounded bg-slate-900 border border-slate-800 text-slate-500 transition-all';
      s3.className = 'p-2 rounded bg-slate-900 border border-slate-800 text-slate-500 transition-all';
      arrow1.className = 'text-slate-600 font-bold transition-all';
      arrow2.className = 'text-slate-600 font-bold transition-all';

      // Step 1: User mode triggers
      setTimeout(() => {
        s1.className = 'p-2 rounded border border-cyan-500 bg-cyan-500/10 text-white font-bold transition-all';
        arrow1.className = 'text-cyan-400 font-bold animate-pulse scale-125';
      }, 300);

      // Step 2: Trap interrupt
      setTimeout(() => {
        s2.className = 'p-2 rounded border border-amber-500 bg-amber-500/10 text-white font-bold transition-all animate-pulse';
        arrow2.className = 'text-amber-400 font-bold animate-pulse scale-125';
      }, 1300);

      // Step 3: Kernel Executes Ring 0
      setTimeout(() => {
        s3.className = 'p-2 rounded border border-purple-500 bg-purple-500/10 text-white font-bold transition-all';
      }, 2300);
    });
  }

  // Mark checkpoint complete
  document.getElementById('concept-checkpoint-btn').onclick = () => {
    completeStep('intro');
    alert('Theoretical Lab completed successfully! Progress has been saved.');
  };
}


// ==========================================
// MODULE 3: PROCESS & FILE SIMULATORS
// ==========================================
function setUpSimulators() {
  const btnProcess = document.getElementById('sim-tab-btn-process');
  const btnFile = document.getElementById('sim-tab-btn-file');
  const panelProcess = document.getElementById('sim-panel-process');
  const panelFile = document.getElementById('sim-panel-file');

  // Tab switching
  btnProcess.addEventListener('click', () => {
    btnProcess.className = 'sim-selector-btn px-4 py-2 text-xs font-mono border-b-2 border-indigo-500 text-white font-bold transition-all';
    btnFile.className = 'sim-selector-btn px-4 py-2 text-xs font-mono border-b-2 border-transparent text-slate-400 hover:text-slate-200 transition-all';
    panelProcess.classList.remove('hidden');
    panelFile.classList.add('hidden');
    lucide.createIcons();
  });

  btnFile.addEventListener('click', () => {
    btnFile.className = 'sim-selector-btn px-4 py-2 text-xs font-mono border-b-2 border-indigo-500 text-white font-bold transition-all';
    btnProcess.className = 'sim-selector-btn px-4 py-2 text-xs font-mono border-b-2 border-transparent text-slate-400 hover:text-slate-200 transition-all';
    panelFile.classList.remove('hidden');
    panelProcess.classList.add('hidden');
    lucide.createIcons();
  });

  // --- Process Simulator Triggers ---
  document.getElementById('proc-btn-fork').addEventListener('click', handleFork);
  document.getElementById('proc-btn-exec').addEventListener('click', handleExec);
  document.getElementById('proc-btn-wait').addEventListener('click', handleWait);
  document.getElementById('proc-btn-exit').addEventListener('click', handleExit);

  // Sync selector menu changes
  const procSelect = document.getElementById('sim-process-select');
  procSelect.addEventListener('change', (e) => {
    selectedPid = parseInt(e.target.value);
    highlightActiveNode();
  });

  // --- File Simulator Triggers ---
  document.getElementById('file-btn-open').addEventListener('click', handleFileOpen);
  document.getElementById('file-btn-read').addEventListener('click', handleFileRead);
  document.getElementById('file-btn-write').addEventListener('click', handleFileWrite);
  document.getElementById('file-btn-close').addEventListener('click', handleFileClose);

  // Mark checkpoint complete
  document.getElementById('sim-checkpoint-btn').onclick = () => {
    completeStep('simulator_proc');
    completeStep('simulator_file');
    alert('SimLab interactive modules saved to achievements! Excellent work.');
  };
}

// --- Process Logic Blocks ---
function addProcessLog(msg) {
  const box = document.getElementById('process-log-box');
  const d = new Date();
  const timeStr = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;
  box.innerHTML = `<div><span class="text-indigo-500 font-mono">[${timeStr}]</span> ${msg}</div>` + box.innerHTML;
}

function renderProcessTree() {
  const container = document.getElementById('process-nodes-container');
  const selectMenu = document.getElementById('sim-process-select');
  
  // Clear layout
  container.innerHTML = '';
  
  // Rebuild select options
  const prevVal = selectMenu.value;
  selectMenu.innerHTML = '';

  processes.forEach(p => {
    // 1. Rebuild UI nodes
    const isSelected = p.pid === selectedPid;
    let stateColor = 'bg-emerald-500 animate-pulse';
    let borderStyle = isSelected ? 'border-indigo-500 glow-indigo bg-indigo-500/10' : 'border-slate-800 bg-slate-900';

    if (p.state === 'Waiting') {
      stateColor = 'bg-amber-500';
    } else if (p.state === 'Zombie') {
      stateColor = 'bg-slate-500';
      borderStyle = isSelected ? 'border-indigo-400 bg-slate-900' : 'border-slate-950 bg-slate-900/40 opacity-70';
    }

    const nodeHtml = `
      <div data-pid="${p.pid}" class="process-node-card p-3 rounded-xl border ${borderStyle} text-slate-200 font-mono text-xs cursor-pointer hover:border-indigo-500/60 transition-all">
        <div class="flex justify-between items-center font-bold">
          <span>${p.name}</span>
          <span class="text-[10px] bg-slate-950 px-1 rounded text-cyan-400">PID: ${p.pid}</span>
        </div>
        <div class="mt-2 text-[10px] text-slate-400 space-y-1">
          <div>PPID: ${p.ppid}</div>
          <div class="flex items-center gap-1.5 mt-1">
            <span class="w-1.5 h-1.5 rounded-full ${stateColor}"></span>
            <span>State: ${p.state}</span>
          </div>
        </div>
      </div>
    `;
    container.innerHTML += nodeHtml;

    // 2. Rebuild select options
    const option = document.createElement('option');
    option.value = p.pid;
    option.text = `${p.name} [PID: ${p.pid}]`;
    if (p.pid === selectedPid) {
      option.selected = true;
    }
    selectMenu.appendChild(option);
  });

  // Attach click events on elements
  document.querySelectorAll('.process-node-card').forEach(card => {
    card.addEventListener('click', () => {
      selectedPid = parseInt(card.getAttribute('data-pid'));
      selectMenu.value = selectedPid;
      highlightActiveNode();
    });
  });

  lucide.createIcons();
}

function highlightActiveNode() {
  document.querySelectorAll('.process-node-card').forEach(card => {
    const cardPid = parseInt(card.getAttribute('data-pid'));
    const isSelected = cardPid === selectedPid;
    const targetNode = processes.find(p => p.pid === cardPid);
    
    if (targetNode) {
      if (isSelected) {
        card.className = `process-node-card p-3 rounded-xl border border-indigo-500 bg-indigo-500/10 text-slate-200 font-mono text-xs cursor-pointer hover:border-indigo-500 transition-all glow-indigo`;
      } else {
        let opac = targetNode.state === 'Zombie' ? 'opacity-70 border-slate-950 bg-slate-900/40' : 'border-slate-800 bg-slate-900';
        card.className = `process-node-card p-3 rounded-xl border ${opac} text-slate-200 font-mono text-xs cursor-pointer hover:border-indigo-500/60 transition-all`;
      }
    }
  });
}

function handleFork() {
  const parent = processes.find(p => p.pid === selectedPid);
  if (!parent) return;

  if (parent.state === 'Zombie') {
    alert('Cannot fork a child from a Zombie state process!');
    return;
  }

  const childPid = pidCounter++;
  const child = {
    pid: childPid,
    ppid: selectedPid,
    name: `${parent.name} (cloned)`,
    state: 'Running',
    children: []
  };

  parent.children.push(childPid);
  processes.push(child);
  
  addProcessLog(`fork() system gate triggered on parent PID ${selectedPid}. Cloned state to new child PID ${childPid}.`);
  renderProcessTree();
}

function handleExec() {
  const target = processes.find(p => p.pid === selectedPid);
  if (!target) return;

  if (target.pid === 1) {
    alert('Init daemon is write-locked. Cannot replace execution executable!');
    return;
  }

  const binaries = ['python_server', 'web_worker', 'sqlite_proc', 'rust_engine', 'bash_task'];
  const newName = binaries[Math.floor(Math.random() * binaries.length)];
  target.name = newName;
  target.state = 'Running';

  addProcessLog(`execve() loaded binary '${newName}' on target PID ${selectedPid}. Cleared virtual instruction caches.`);
  renderProcessTree();
}

function handleWait() {
  const target = processes.find(p => p.pid === selectedPid);
  if (!target) return;

  if (target.children.length === 0) {
    alert('Cannot block on wait()! Active process has no active children.');
    return;
  }

  target.state = 'Waiting';
  addProcessLog(`wait() process block initiated on PID ${selectedPid}. Thread context halted until children trigger exit trap.`);
  renderProcessTree();
}

function handleExit() {
  if (selectedPid === 1 || selectedPid === 200) {
    alert('System boundaries prohibit exit routines on primary shell threads!');
    return;
  }

  const target = processes.find(p => p.pid === selectedPid);
  if (!target) return;

  const parentPid = target.ppid;
  const parentNode = processes.find(p => p.pid === parentPid);

  // Adopt orphans if children exist
  if (target.children.length > 0) {
    const initNode = processes.find(p => p.pid === 1);
    target.children.forEach(cid => {
      const childNode = processes.find(p => p.pid === cid);
      if (childNode) {
        childNode.ppid = 1;
        initNode.children.push(cid);
      }
    });
    addProcessLog(`Adopted orphan nodes from PID ${selectedPid} by systemd root daemon.`);
  }

  // Handle parent state update
  if (parentNode && parentNode.state === 'Waiting') {
    parentNode.state = 'Running';
    parentNode.children = parentNode.children.filter(id => id !== selectedPid);
    // Remove process
    processes = processes.filter(p => p.pid !== selectedPid);
    selectedPid = parentPid;
    addProcessLog(`exit() triggered on child PID ${selectedPid}. Parent reaped child context and resumed running status.`);
  } else {
    // Parent not waiting, child turns Zombie
    target.state = 'Zombie';
    addProcessLog(`exit() completed on child PID ${selectedPid}. Parent was busy; PID ${selectedPid} enters ZOMBIE hold.`);
  }

  renderProcessTree();
}

// --- File System Logic Blocks ---
function addFileLog(msg) {
  const box = document.getElementById('file-log-box');
  const d = new Date();
  const timeStr = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;
  box.innerHTML = `<div><span class="text-indigo-400 font-mono">[${timeStr}]</span> ${msg}</div>` + box.innerHTML;
}

function renderFileTable() {
  const tbody = document.getElementById('fd-table-body');
  tbody.innerHTML = '';

  fileDescriptors.forEach(item => {
    tbody.innerHTML += `
      <tr class="hover:bg-slate-900 border-b border-slate-900">
        <td class="py-2.5 font-bold text-cyan-400 font-mono">${item.fd}</td>
        <td class="py-2.5 text-slate-300 font-mono">${item.path}</td>
        <td class="py-2.5 text-slate-500 font-mono">${item.flags}</td>
        <td class="py-2.5 text-emerald-400 font-mono uppercase font-bold">${item.status}</td>
      </tr>
    `;
  });
}

function handleFileOpen() {
  const pathInput = document.getElementById('sim-file-path');
  const flagSelect = document.getElementById('sim-file-flags');

  const path = pathInput.value.trim() || 'unnamed_file.txt';
  const flags = flagSelect.value;

  const newFd = fdCounter++;
  const item = {
    fd: newFd,
    path: path,
    flags: flags,
    status: 'Open'
  };

  fileDescriptors.push(item);
  addFileLog(`sys_open allocated FD pointer slot ${newFd} for file path '${path}' with mode ${flags}.`);
  renderFileTable();
}

function handleFileRead() {
  // Grab standard or open FD
  if (fileDescriptors.length <= 3) {
    alert('Please open a custom file channel before triggering standard sys_read operations.');
    return;
  }
  const customFd = fileDescriptors[fileDescriptors.length - 1];
  addFileLog(`sys_read invoked on FD slot ${customFd.fd}. Loaded 256 bytes from memory stream.`);
}

function handleFileWrite() {
  if (fileDescriptors.length <= 3) {
    alert('Please open a custom file channel with write access before triggering system output flags.');
    return;
  }
  const customFd = fileDescriptors[fileDescriptors.length - 1];
  const inputStr = prompt('Enter text parameters to append to the system storage buffer:', 'System Call Log: OK');
  if (inputStr === null) return;

  addFileLog(`sys_write appended "${inputStr}" into virtual device index for FD ${customFd.fd}.`);
}

function handleFileClose() {
  if (fileDescriptors.length <= 3) {
    alert('Closing standard OS streams is forbidden to maintain shell standard channels.');
    return;
  }

  const removed = fileDescriptors.pop();
  addFileLog(`sys_close deallocated FD descriptor link index ${removed.fd}. released device resource.`);
  renderFileTable();
}


// ==========================================
// MODULE 4: INTERACTIVE terminal 
// ==========================================
function setUpTerminal() {
  const textInput = document.getElementById('terminal-text-input');
  const enterBtn = document.getElementById('terminal-enter-btn');
  const scrollArea = document.getElementById('terminal-scroll-area');

  function appendTerminalLine(text, type = 'output') {
    const line = document.createElement('div');
    if (type === 'cmd') {
      line.className = 'text-white font-mono flex gap-1.5 font-semibold';
      line.innerHTML = `<span class="text-emerald-400">student@learnhub:~$</span> <span>${text}</span>`;
    } else if (type === 'error') {
      line.className = 'text-rose-400 font-mono text-[11px] leading-relaxed pl-4 border-l border-rose-500/30';
      line.innerHTML = `[error] ${text}`;
    } else if (type === 'system') {
      line.className = 'text-cyan-400 font-mono text-[10px] bg-slate-900 border border-slate-800 p-2 rounded-lg leading-relaxed';
      line.innerHTML = `<i data-lucide="shield-alert" class="inline-block w-3 h-3 text-cyan-400 mr-1 shrink-0"></i> <span>${text}</span>`;
    } else {
      line.className = 'text-slate-300 font-mono text-[11px] leading-relaxed pl-2';
      line.innerHTML = text;
    }
    scrollArea.appendChild(line);
    scrollArea.scrollTop = scrollArea.scrollHeight;
    lucide.createIcons();
  }

  function handleTerminalCommand() {
    const rawInput = textInput.value.trim();
    if (!rawInput) return;

    appendTerminalLine(rawInput, 'cmd');
    textInput.value = '';

    const args = rawInput.split(' ');
    const cmd = args[0].toLowerCase();

    switch (cmd) {
      case 'help':
        appendTerminalLine('Available sandbox system commands:<br>' +
          '- <span class="text-indigo-400">fork</span>: Spawn a simulated child process layer<br>' +
          '- <span class="text-indigo-400">exec &lt;binary&gt;</span>: Swaps child executable layout<br>' +
          '- <span class="text-indigo-400">open &lt;file_path&gt;</span>: Allocates a file descriptor entry<br>' +
          '- <span class="text-indigo-400">chmod &lt;octal&gt; &lt;path&gt;</span>: Alters path privilege levels<br>' +
          '- <span class="text-indigo-400">ls</span>: Lists simulated workspace index<br>' +
          '- <span class="text-indigo-400">clear</span>: Flush terminal screen buffer<br>' +
          '- <span class="text-indigo-400">man &lt;syscall&gt;</span>: Review low level manual documentation');
        break;

      case 'fork':
        appendTerminalLine('CPU executing assembly: sys_fork() traps Ring 3 vectors.', 'system');
        appendTerminalLine('Resulting logs: Parent pid cloned successfully. Allocating PID: 202. Virtual address registers synced.');
        break;

      case 'exec':
        if (!args[1]) {
          appendTerminalLine('Syntax error: exec requires a program binary path parameter (e.g. "exec web_server").', 'error');
        } else {
          appendTerminalLine(`CPU executing instruction: sys_execve("${args[1]}")`, 'system');
          appendTerminalLine(`Successful execution. Executable state shifted. Memory mappings flushed and loaded binary: ${args[1]}.`);
        }
        break;

      case 'open':
        if (!args[1]) {
          appendTerminalLine('Syntax error: open requires a file path parameter.', 'error');
        } else {
          appendTerminalLine(`CPU executing instruction: sys_open("${args[1]}", O_RDONLY)`, 'system');
          appendTerminalLine(`Success. FD Allocation Pointer: fd 3 allocated.`);
        }
        break;

      case 'chmod':
        if (!args[1] || !args[2]) {
          appendTerminalLine('Syntax error: chmod requires permission mask and path parameter (e.g. "chmod 755 app").', 'error');
        } else {
          appendTerminalLine(`CPU executing instruction: sys_chmod("${args[2]}", ${args[1]})`, 'system');
          appendTerminalLine(`Success. Changed access descriptor of ${args[2]} to octal privileges ${args[1]}.`);
        }
        break;

      case 'ls':
        appendTerminalLine('drwxr-xr-x  2 student learnhub  4096 Jul 14 02:00 <span class="text-indigo-400 font-bold">src/</span><br>' +
          '-rwxr-xr-x  1 student learnhub  2048 Jul 14 02:05 <span class="text-emerald-400 font-bold">bin_worker</span><br>' +
          '-rw-r--r--  1 student learnhub  1024 Jul 14 02:10 logs.txt');
        break;

      case 'clear':
        scrollArea.innerHTML = '';
        break;

      case 'man':
        if (!args[1]) {
          appendTerminalLine('Syntax error: man requires a system call target name (e.g. "man fork").', 'error');
        } else {
          const matched = syscalls.find(s => s.id.includes(args[1].toLowerCase()) || s.name.includes(args[1].toLowerCase()));
          if (matched) {
            appendTerminalLine(`<span class="text-indigo-400 font-bold uppercase">${matched.name} Manual Overview</span><br>${matched.desc}<br><span class="text-slate-500 font-mono">${matched.code}</span>`);
          } else {
            appendTerminalLine(`No manual entry found for '${args[1]}' in sections.`, 'error');
          }
        }
        break;

      default:
        appendTerminalLine(`command not found: ${cmd}. Type <span class="text-indigo-400 font-bold">help</span> to view lists.`, 'error');
    }

    completeStep('terminal');
  }

  enterBtn.onclick = handleTerminalCommand;
  textInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleTerminalCommand();
  });

  // Enable click references to populate terminal command bar
  document.querySelectorAll('.cmd-ref').forEach(btn => {
    btn.onclick = () => {
      textInput.value = btn.getAttribute('data-cmd');
      textInput.focus();
    };
  });

  document.getElementById('terminal-checkpoint-btn').onclick = () => {
    completeStep('terminal');
    alert('Terminal integration step verified and logged in achievements!');
  };
}


// ==========================================
// MODULE 5: SYSTEM CALLS DIRECTORY
// ==========================================
function setUpDirectory() {
  const searchInput = document.getElementById('directory-search');
  searchInput.addEventListener('input', renderSyscallDirectory);

  // Filters buttons
  document.querySelectorAll('.cat-filter-btn').forEach(btn => {
    btn.onclick = () => {
      // Toggle styles
      document.querySelectorAll('.cat-filter-btn').forEach(b => {
        b.className = 'cat-filter-btn px-3 py-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-lg transition-all';
      });
      btn.className = 'cat-filter-btn px-3 py-1.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-lg transition-all';
      
      // Store selected category
      searchInput.setAttribute('data-active-cat', btn.getAttribute('data-cat'));
      renderSyscallDirectory();
    };
  });

  document.getElementById('directory-checkpoint-btn').onclick = () => {
    completeStep('directory');
    alert('System Calls profiles marked as completed!');
  };
}

function renderSyscallDirectory() {
  const container = document.getElementById('syscall-cards-container');
  const searchInput = document.getElementById('directory-search');
  
  const query = searchInput.value.toLowerCase();
  const selectedCat = searchInput.getAttribute('data-active-cat') || 'all';

  container.innerHTML = '';

  const filtered = syscalls.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(query) || s.desc.toLowerCase().includes(query);
    const matchesCat = selectedCat === 'all' || s.cat === selectedCat;
    return matchesSearch && matchesCat;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div class="col-span-2 text-center text-slate-600 font-mono py-8">No matching system calls found in database sections.</div>`;
    return;
  }

  filtered.forEach(s => {
    let catPill = 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
    if (s.cat === 'process') catPill = 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    if (s.cat === 'security') catPill = 'bg-purple-500/10 text-purple-400 border-purple-500/20';

    container.innerHTML += `
      <div id="card-${s.id}" class="glass-card rounded-2xl border border-slate-800/80 p-5 space-y-4 hover:border-indigo-500/30 transition-all">
        <div class="flex justify-between items-start">
          <h4 class="text-sm font-bold text-white font-sans">${s.name}</h4>
          <span class="text-[9px] uppercase px-2 py-0.5 rounded border ${catPill} font-mono">${s.cat}</span>
        </div>
        <p class="text-xs text-slate-400 leading-relaxed font-sans">${s.desc}</p>
        
        <div class="space-y-1.5">
          <div class="text-[9px] uppercase font-mono tracking-wider text-slate-500">C syntax signature</div>
          <pre class="bg-slate-950 p-2.5 rounded-xl border border-slate-900 font-mono text-[10px] text-indigo-300 overflow-x-auto">${s.code}</pre>
        </div>

        <div class="flex justify-end pt-2">
          <button class="try-syscall-btn px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-xl text-[10px] font-mono flex items-center gap-1.5 transition-all" data-name="${s.id.replace('sys_', '')}">
            <i data-lucide="terminal" class="w-3.5 h-3.5 text-indigo-400"></i>
            Try in Terminal
          </button>
        </div>
      </div>
    `;
  });

  // Attach Terminal Copier event listeners
  document.querySelectorAll('.try-syscall-btn').forEach(btn => {
    btn.onclick = () => {
      const name = btn.getAttribute('data-name');
      const termInput = document.getElementById('terminal-text-input');
      const tabBtn = document.getElementById('nav-btn-terminal');
      
      termInput.value = name;
      tabBtn.click();
      termInput.focus();
    };
  });

  lucide.createIcons();
}


// ==========================================
// MODULE 6: PIPELINE BUILDER
// ==========================================
function setUpPipelineBuilder() {
  const activeChainContainer = document.getElementById('pipeline-active-chain');
  const poolSteps = document.querySelectorAll('.pool-step');

  poolSteps.forEach(step => {
    step.onclick = () => {
      const stepId = step.getAttribute('data-step');
      
      // Avoid duplicate steps in simple sequencing
      if (activePipeline.includes(stepId)) {
        alert('This component is already configured in the current sequence pipeline.');
        return;
      }

      activePipeline.push(stepId);
      renderPipelineChain();
    };
  });

  document.getElementById('pipeline-reset-btn').onclick = () => {
    activePipeline = [];
    renderPipelineChain();
  };

  document.getElementById('pipeline-verify-btn').onclick = verifyPipeline;
}

function renderPipelineChain() {
  const container = document.getElementById('pipeline-active-chain');
  container.innerHTML = '';

  if (activePipeline.length === 0) {
    container.innerHTML = `
      <div class="text-slate-500 text-center py-8">
        <i data-lucide="git-commit" class="w-10 h-10 mx-auto text-slate-700 animate-pulse mb-2"></i>
        <span>Click components on the left to start assembling the pipeline structure</span>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  activePipeline.forEach((stepId, idx) => {
    const matched = syscalls.find(s => s.id === stepId);
    if (!matched) return;

    // Build Step Node HTML
    const stepHtml = `
      <div class="flex items-center gap-2">
        <div class="px-3.5 py-2 rounded-xl bg-slate-900 border border-indigo-500 text-indigo-300 font-bold flex items-center gap-2 relative">
          <span class="text-[10px] text-cyan-400 font-extrabold bg-slate-950 px-1.5 rounded">${idx + 1}</span>
          <span>${matched.name.split(' ')[0]}</span>
        </div>
        ${idx < activePipeline.length - 1 ? '<i data-lucide="chevron-right" class="w-4 h-4 text-slate-600 shrink-0"></i>' : ''}
      </div>
    `;
    container.innerHTML += stepHtml;
  });

  lucide.createIcons();
}

function verifyPipeline() {
  if (activePipeline.length < 4) {
    alert('Pipeline lacks necessary process boundary triggers. Ensure all 4 basic operations are sequential.');
    return;
  }

  // Proper sequential flow matches: fork -> execve -> wait4 -> exit
  const isCorrect = activePipeline[0] === 'sys_fork' && 
                    activePipeline[1] === 'sys_execve' && 
                    activePipeline[2] === 'sys_wait' && 
                    activePipeline[3] === 'sys_exit';

  if (isCorrect) {
    completeStep('pipeline');
    alert('Pipeline verified: 100% CORRECT sequence logic! "Pipeline Architect" milestone unlocked.');
  } else {
    alert('Pipeline verification failed. Sequence violates core POSIX requirements. Check parent-child synchronization!');
  }
}


// ==========================================
// MODULE 7: INTERACTIVE EVALUATION QUIZ
// ==========================================
function setUpQuiz() {
  renderQuizQuestion();

  document.getElementById('quiz-next-btn').onclick = () => {
    if (activeQuizIndex < quizQuestions.length - 1) {
      activeQuizIndex++;
      renderQuizQuestion();
    } else {
      // Quiz complete
      progress.scores.quiz = Math.round((quizScore / quizQuestions.length) * 100);
      completeStep('quiz');
      saveProgress();

      // Show final scores modal alert
      alert(`Quiz completed successfully! Final Score: ${progress.scores.quiz}%. Outstanding results have been synced.`);
      activeQuizIndex = 0;
      quizScore = 0;
      renderQuizQuestion();
      renderDashboard();
    }
  };
}

function renderQuizQuestion() {
  const currentQ = quizQuestions[activeQuizIndex];
  
  // Progress ratio
  document.getElementById('quiz-question-index').innerText = `Question ${activeQuizIndex + 1} of ${quizQuestions.length}`;
  
  // Question text
  document.getElementById('quiz-question-text').innerText = currentQ.q;

  // Options
  const container = document.getElementById('quiz-options-container');
  container.innerHTML = '';

  currentQ.opts.forEach((opt, idx) => {
    container.innerHTML += `
      <button class="quiz-opt-btn w-full p-4 rounded-xl border border-slate-800 hover:border-indigo-500 bg-slate-950 text-left text-slate-300 hover:text-white transition-all flex justify-between items-center" data-idx="${idx}">
        <span>${opt}</span>
        <i data-lucide="chevron-right" class="w-4 h-4 opacity-0 text-indigo-400 shrink-0"></i>
      </button>
    `;
  });

  // Reset feedback box
  const feedbackBox = document.getElementById('quiz-feedback-box');
  feedbackBox.className = 'hidden p-4 rounded-xl leading-relaxed text-xs space-y-1';

  // Disable next button
  const nextBtn = document.getElementById('quiz-next-btn');
  nextBtn.disabled = true;
  nextBtn.innerText = activeQuizIndex === quizQuestions.length - 1 ? 'Finish & Sync Scores' : 'Next Question';

  // Attach click handlers to options
  document.querySelectorAll('.quiz-opt-btn').forEach(btn => {
    btn.onclick = () => {
      // Prevent clicking multiple choices
      if (!nextBtn.disabled) return;

      const chosenIdx = parseInt(btn.getAttribute('data-idx'));
      const isCorrect = chosenIdx === currentQ.correct;

      // Style correct and chosen nodes
      document.querySelectorAll('.quiz-opt-btn').forEach((b, i) => {
        if (i === currentQ.correct) {
          b.className = 'quiz-opt-btn w-full p-4 rounded-xl border border-emerald-500/60 bg-emerald-500/10 text-emerald-300 text-left transition-all flex justify-between items-center font-semibold';
          b.querySelector('i').setAttribute('data-lucide', 'check-circle');
          b.querySelector('i').className = 'w-4 h-4 text-emerald-400 shrink-0';
        } else if (i === chosenIdx && !isCorrect) {
          b.className = 'quiz-opt-btn w-full p-4 rounded-xl border-rose-500/60 bg-rose-500/10 text-rose-300 text-left transition-all flex justify-between items-center';
          b.querySelector('i').setAttribute('data-lucide', 'x-circle');
          b.querySelector('i').className = 'w-4 h-4 text-rose-400 shrink-0';
        } else {
          b.className = 'quiz-opt-btn w-full p-4 rounded-xl border border-slate-900 bg-slate-950/60 text-slate-600 text-left transition-all flex justify-between items-center cursor-not-allowed';
        }
      });

      // Show feedback
      feedbackBox.classList.remove('hidden');
      const title = document.getElementById('quiz-feedback-title');
      const desc = document.getElementById('quiz-feedback-text');

      if (isCorrect) {
        quizScore++;
        title.className = 'font-bold flex items-center gap-1.5 text-emerald-400';
        title.innerHTML = '<i data-lucide="check-circle" class="w-4 h-4"></i> Correct Choice!';
        desc.innerText = currentQ.exp;
      } else {
        title.className = 'font-bold flex items-center gap-1.5 text-rose-400';
        title.innerHTML = '<i data-lucide="x-circle" class="w-4 h-4"></i> Incorrect Choice';
        desc.innerText = `The correct answer was: "${currentQ.opts[currentQ.correct]}". ${currentQ.exp}`;
      }

      nextBtn.disabled = false;
      lucide.createIcons();
    };
  });

  lucide.createIcons();
}
