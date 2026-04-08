import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import { 
  Home, 
  Users, 
  FileText, 
  MessageSquare, 
  Star, 
  LogIn, 
  LogOut, 
  PlusCircle, 
  LayoutDashboard, 
  Send,
  UserCheck,
  ClipboardList
} from 'lucide-react';

// --- CONTEXT & STATE MANAGEMENT (Simulating Backend) ---

const AppContext = createContext();

const initialState = {
  currentUser: null, // { id, name, role: 'admin' | 'student' }
  users: [
    { id: 't1', name: 'Dr. Smith (Admin)', role: 'admin', password: 'admin123' },
    { id: 's1', name: 'Alice (Student)', role: 'student', password: 'student123' },
    { id: 's2', name: 'Bob (Student)', role: 'student', password: 'student123' },
    { id: 's3', name: 'Charlie (Student)', role: 'student', password: 'student123' },
  ],
  assignments: [
    { id: 'a1', title: 'UI/UX Design Mockup', description: 'Create a mockup for a mobile app.', deadline: '2023-12-31', status: 'active' },
  ],
  submissions: [
    // { id, assignmentId, studentId, content, fileLink }
  ],
  reviews: [
    // { id, submissionId, reviewerId, feedback, rating }
  ],
  messages: [
    // { id, assignmentId, senderId, text, timestamp }
  ]
};

const AppProvider = ({ children }) => {
  const [state, setState] = useState(() => {
    const storedState = localStorage.getItem('appState');
    return storedState ? JSON.parse(storedState) : initialState;
  });

  useEffect(() => {
    localStorage.setItem('appState', JSON.stringify(state));
  }, [state]);

  // Actions
  const login = (username, password) => {
    const user = state.users.find(u => u.name.toLowerCase().includes(username.toLowerCase()) && u.password === password);
    if (user) {
      setState(prev => ({ ...prev, currentUser: user }));
      return { success: true, role: user.role };
    }
    return { success: false };
  };

  const logout = () => setState(prev => ({ ...prev, currentUser: null }));

  const addAssignment = (assignment) => {
    setState(prev => ({
      ...prev,
      assignments: [...prev.assignments, { ...assignment, id: Date.now().toString() }]
    }));
  };

  const submitAssignment = (submission) => {
    setState(prev => ({
      ...prev,
      submissions: [...prev.submissions, { ...submission, id: Date.now().toString() }]
    }));
  };

  const addReview = (review) => {
    setState(prev => ({
      ...prev,
      reviews: [...prev.reviews, { ...review, id: Date.now().toString() }]
    }));
  };

  const addMessage = (message) => {
    setState(prev => ({
      ...prev,
      messages: [...prev.messages, { ...message, id: Date.now().toString(), timestamp: new Date().toISOString() }]
    }));
  };

  return (
    <AppContext.Provider value={{ state, login, logout, addAssignment, submitAssignment, addReview, addMessage }}>
      {children}
    </AppContext.Provider>
  );
};

const useApp = () => useContext(AppContext);

// --- SHARED COMPONENTS ---

const Navbar = () => {
  const { state, logout } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={styles.navbar}>
      <div style={styles.navBrand}>
        <Home size={24} /> 
        <span style={{ marginLeft: '10px', fontWeight: 'bold' }}>PeerLearn</span>
      </div>
      <div style={styles.navLinks}>
        {state.currentUser ? (
          <>
            <Link to="/dashboard" style={styles.navLink}><LayoutDashboard size={18} /> Dashboard</Link>
            {state.currentUser.role === 'admin' && (
              <Link to="/admin" style={styles.navLink}><ClipboardList size={18} /> Manage</Link>
            )}
            <span style={styles.userInfo}><UserCheck size={18} /> {state.currentUser.name}</span>
            <button onClick={handleLogout} style={styles.logoutBtn}><LogOut size={18} /> Logout</button>
          </>
        ) : (
          <Link to="/login" style={styles.navLink}><LogIn size={18} /> Login</Link>
        )}
      </div>
    </nav>
  );
};

// --- AUTH PAGES ---

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useApp();
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    const result = login(username, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError('Invalid credentials. Try "Dr. Smith" / "admin123" or "Alice" / "student123"');
    }
  };

  return (
    <div style={styles.centerScreen}>
      <div style={styles.card}>
        <h2><LogIn size={24} /> Login to Platform</h2>
        <form onSubmit={handleLogin} style={styles.form}>
          <input 
            style={styles.input} 
            placeholder="Username (e.g., Alice)" 
            value={username} 
            onChange={e => setUsername(e.target.value)} 
          />
          <input 
            style={styles.input} 
            type="password" 
            placeholder="Password (e.g., student123)" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
          />
          <button type="submit" style={styles.primaryBtn}>Login</button>
          {error && <p style={styles.error}>{error}</p>}
        </form>
        <p style={styles.hint}>
          <strong>Test Accounts:</strong><br/>
          Admin: Dr. Smith / admin123<br/>
          Student: Alice / student123
        </p>
      </div>
    </div>
  );
};

// --- DASHBOARD PAGES ---

const DashboardPage = () => {
  const { state } = useApp();
  
  if (!state.currentUser) return <LoginPage />;
  
  return state.currentUser.role === 'admin' ? <AdminDashboard /> : <StudentDashboard />;
};

const AdminDashboard = () => {
  const { state } = useApp();
  
  return (
    <div style={styles.container}>
      <h1>Admin Dashboard</h1>
      <div style={styles.grid}>
        <div style={styles.statCard}>
          <h3><Users /> Total Students</h3>
          <p style={styles.statNumber}>{state.users.filter(u => u.role === 'student').length}</p>
        </div>
        <div style={styles.statCard}>
          <h3><FileText /> Active Assignments</h3>
          <p style={styles.statNumber}>{state.assignments.length}</p>
        </div>
        <div style={styles.statCard}>
          <h3><MessageSquare /> Total Submissions</h3>
          <p style={styles.statNumber}>{state.submissions.length}</p>
        </div>
      </div>

      <div style={styles.section}>
        <h2>Submission Progress</h2>
        {state.assignments.map(a => {
          const subs = state.submissions.filter(s => s.assignmentId === a.id);
          return (
            <div key={a.id} style={styles.listItem}>
              <div>
                <strong>{a.title}</strong>
                <p style={styles.subText}>{subs.length} students submitted</p>
              </div>
              <div>
                {subs.map(s => {
                  const student = state.users.find(u => u.id === s.studentId);
                  return <span key={s.id} style={styles.tag}>{student?.name}</span>
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const StudentDashboard = () => {
  const { state } = useApp();
  const studentId = state.currentUser.id;

  return (
    <div style={styles.container}>
      <h1>Welcome, {state.currentUser.name}</h1>
      
      <div style={styles.section}>
        <h2><FileText /> My Projects</h2>
        {state.assignments.map(a => {
          const submission = state.submissions.find(s => s.assignmentId === a.id && s.studentId === studentId);
          return (
            <div key={a.id} style={styles.listItem}>
              <div>
                <strong>{a.title}</strong>
                <p style={styles.subText}>{a.description}</p>
              </div>
              <div>
                {submission ? (
                  <span style={styles.successTag}>Submitted</span>
                ) : (
                  <Link to={`/submit/${a.id}`} style={styles.primaryBtn}>
                    <PlusCircle size={16} /> Submit Work
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div style={styles.section}>
        <h2><Star /> Peer Review Tasks</h2>
        <p style={styles.subText}>Review your peers' work to provide constructive feedback.</p>
        {state.assignments.map(a => {
          // Find submissions that are NOT mine
          const peerSubmissions = state.submissions.filter(s => s.assignmentId === a.id && s.studentId !== studentId);
          if (peerSubmissions.length === 0) return null;
          
          return (
            <div key={a.id} style={styles.listItem}>
              <div>
                <strong>{a.title}</strong>
                <p>{peerSubmissions.length} peers submitted work</p>
              </div>
              <Link to={`/review/${a.id}`} style={styles.secondaryBtn}>
                Start Reviewing
              </Link>
            </div>
          );
        })}
      </div>

      <div style={styles.section}>
        <h2><MessageSquare /> Collaboration Rooms</h2>
        <div style={styles.grid}>
          {state.assignments.map(a => (
            <Link to={`/collaborate/${a.id}`} key={a.id} style={styles.roomCard}>
              <h3>{a.title}</h3>
              <p>Discuss and collaborate with your team.</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- FEATURE PAGES ---

const CreateAssignmentPage = () => {
  const { addAssignment } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', deadline: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    addAssignment({ ...form, status: 'active' });
    navigate('/admin');
  };

  return (
    <div style={styles.container}>
      <h2>Create New Assignment</h2>
      <form onSubmit={handleSubmit} style={styles.card}>
        <input 
          style={styles.input} 
          placeholder="Title" 
          value={form.title} 
          onChange={e => setForm({...form, title: e.target.value})} 
          required 
        />
        <textarea 
          style={{...styles.input, height: '100px'}} 
          placeholder="Description" 
          value={form.description} 
          onChange={e => setForm({...form, description: e.target.value})} 
          required 
        />
        <input 
          style={styles.input} 
          type="date" 
          value={form.deadline} 
          onChange={e => setForm({...form, deadline: e.target.value})} 
          required 
        />
        <button type="submit" style={styles.primaryBtn}>Create Assignment</button>
      </form>
    </div>
  );
};

const SubmitWorkPage = () => {
  const { id } = useParams();
  const { state, submitAssignment } = useApp();
  const navigate = useNavigate();
  const [content, setContent] = useState('');
  const assignment = state.assignments.find(a => a.id === id);

  const handleSubmit = (e) => {
    e.preventDefault();
    submitAssignment({
      assignmentId: id,
      studentId: state.currentUser.id,
      content,
      fileLink: "https://mock-link.com/file.pdf"
    });
    navigate('/dashboard');
  };

  if (!assignment) return <div>Assignment not found</div>;

  return (
    <div style={styles.container}>
      <h2>Submitting: {assignment.title}</h2>
      <form onSubmit={handleSubmit} style={styles.card}>
        <label>Project Description / Notes</label>
        <textarea 
          style={{...styles.input, height: '150px'}} 
          value={content} 
          onChange={e => setContent(e.target.value)} 
          placeholder="Describe your project or paste a link to your work..." 
          required 
        />
        <button type="submit" style={styles.primaryBtn}><Send size={16} /> Submit Project</button>
      </form>
    </div>
  );
};

const ReviewListPage = () => {
  const { id } = useParams();
  const { state } = useApp();
  const assignment = state.assignments.find(a => a.id === id);
  
  // Get submissions for this assignment, excluding current user
  const submissions = state.submissions.filter(
    s => s.assignmentId === id && s.studentId !== state.currentUser.id
  );

  if (!assignment) return <div>Assignment not found</div>;

  return (
    <div style={styles.container}>
      <h2>Reviewing: {assignment.title}</h2>
      <p>Select a peer's submission to review.</p>
      
      {submissions.length === 0 ? (
        <p>No peer submissions available yet.</p>
      ) : (
        submissions.map(sub => {
          const author = state.users.find(u => u.id === sub.studentId);
          const hasReviewed = state.reviews.find(r => r.submissionId === sub.id && r.reviewerId === state.currentUser.id);
          
          return (
            <div key={sub.id} style={styles.listItem}>
              <div>
                <strong>Submission by: {author?.name}</strong>
                <p style={styles.subText}>{sub.content.substring(0, 50)}...</p>
              </div>
              {hasReviewed ? (
                <span style={styles.successTag}>Reviewed ✓</span>
              ) : (
                <Link to={`/review-submission/${sub.id}`} style={styles.secondaryBtn}>
                  Review
                </Link>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

const ReviewSubmissionPage = () => {
  const { subId } = useParams();
  const { state, addReview } = useApp();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState(3);
  
  const submission = state.submissions.find(s => s.id === subId);
  const author = state.users.find(u => u.id === submission?.studentId);

  const handleSubmit = (e) => {
    e.preventDefault();
    addReview({
      submissionId: subId,
      reviewerId: state.currentUser.id,
      feedback,
      rating
    });
    navigate('/dashboard');
  };

  if (!submission) return <div>Submission not found</div>;

  return (
    <div style={styles.container}>
      <h2>Reviewing Work by {author?.name}</h2>
      <div style={styles.card}>
        <h4>Work Content:</h4>
        <p style={{ background: '#f0f0f0', padding: '15px', borderRadius: '5px' }}>
          {submission.content}
        </p>
        
        <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
          <label>Rating (1-5)</label>
          <select style={styles.input} value={rating} onChange={e => setRating(Number(e.target.value))}>
            <option value="1">1 - Poor</option>
            <option value="2">2 - Fair</option>
            <option value="3">3 - Good</option>
            <option value="4">4 - Very Good</option>
            <option value="5">5 - Excellent</option>
          </select>
          
          <label>Constructive Feedback</label>
          <textarea 
            style={{...styles.input, height: '100px'}} 
            value={feedback} 
            onChange={e => setFeedback(e.target.value)} 
            placeholder="Provide detailed feedback..." 
            required 
          />
          <button type="submit" style={styles.primaryBtn}>Submit Review</button>
        </form>
      </div>
    </div>
  );
};

const CollaborationRoomPage = () => {
  const { id } = useParams();
  const { state, addMessage } = useApp();
  const [text, setText] = useState('');
  
  const assignment = state.assignments.find(a => a.id === id);
  const messages = state.messages.filter(m => m.assignmentId === id);

  const handleSend = (e) => {
    e.preventDefault();
    if(!text.trim()) return;
    addMessage({
      assignmentId: id,
      senderId: state.currentUser.id,
      text
    });
    setText('');
  };

  return (
    <div style={styles.container}>
      <h2>Collaboration Room: {assignment?.title}</h2>
      <div style={styles.chatContainer}>
        <div style={styles.messagesArea}>
          {messages.length === 0 ? (
            <p style={{textAlign: 'center', color: '#666'}}>No messages yet. Start the conversation!</p>
          ) : (
            messages.map(msg => {
              const sender = state.users.find(u => u.id === msg.senderId);
              const isMe = msg.senderId === state.currentUser.id;
              return (
                <div key={msg.id} style={{...styles.messageBubble, alignSelf: isMe ? 'flex-end' : 'flex-start', background: isMe ? '#4f46e5' : '#e5e7eb', color: isMe ? 'white' : 'black'}}>
                  <strong style={{fontSize: '0.8em'}}>{sender?.name}</strong>
                  <p>{msg.text}</p>
                </div>
              );
            })
          )}
        </div>
        <form onSubmit={handleSend} style={styles.chatInputArea}>
          <input 
            style={{...styles.input, flex: 1}} 
            value={text} 
            onChange={e => setText(e.target.value)} 
            placeholder="Type your message..." 
          />
          <button type="submit" style={styles.primaryBtn}><Send size={18}/></button>
        </form>
      </div>
    </div>
  );
};

// --- ADMIN MANAGEMENT PAGE ---
const AdminManagePage = () => {
  return (
    <div style={styles.container}>
      <div style={styles.section}>
        <h2>Teacher Controls</h2>
        <div style={styles.grid}>
          <Link to="/create-assignment" style={styles.actionCard}>
            <PlusCircle size={32} />
            <h3>Create Assignment</h3>
            <p>Set up a new project or peer review task.</p>
          </Link>
          <div style={{...styles.actionCard, opacity: 0.6, cursor: 'not-allowed'}}>
            <Users size={32} />
            <h3>Manage Students</h3>
            <p>View and manage student accounts.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP STRUCTURE ---

const styles = {
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px 30px',
    backgroundColor: '#1e293b',
    color: 'white',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  navBrand: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '1.2rem',
    fontWeight: 'bold',
    color: 'white',
    textDecoration: 'none'
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    color: '#94a3b8',
    textDecoration: 'none',
    transition: 'color 0.2s'
  },
  userInfo: {
    color: '#4ade80',
    display: 'flex',
    alignItems: 'center',
    gap: '5px'
  },
  logoutBtn: {
    background: '#ef4444',
    border: 'none',
    color: 'white',
    padding: '8px 15px',
    borderRadius: '5px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '5px'
  },
  container: {
    maxWidth: '1000px',
    margin: '30px auto',
    padding: '0 20px'
  },
  centerScreen: {
    height: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: '#f1f5f9'
  },
  card: {
    background: 'white',
    padding: '30px',
    borderRadius: '10px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  },
  input: {
    width: '100%',
    padding: '12px',
    margin: '10px 0',
    border: '1px solid #cbd5e1',
    borderRadius: '5px',
    fontSize: '16px',
    boxSizing: 'border-box'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  primaryBtn: {
    backgroundColor: '#4f46e5',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '16px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    textDecoration: 'none'
  },
  secondaryBtn: {
    backgroundColor: '#e5e7eb',
    color: '#1e293b',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '16px',
    textDecoration: 'none'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px'
  },
  statCard: {
    background: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
  },
  statNumber: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#4f46e5'
  },
  listItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'white',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '10px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
  },
  subText: {
    color: '#64748b',
    fontSize: '0.9rem'
  },
  successTag: {
    background: '#dcfce7',
    color: '#16a34a',
    padding: '5px 10px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: 'bold'
  },
  tag: {
    background: '#f1f5f9',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '0.8rem',
    marginRight: '5px'
  },
  error: {
    color: 'red',
    fontSize: '0.9rem',
    textAlign: 'center'
  },
  hint: {
    background: '#f8fafc',
    padding: '15px',
    marginTop: '20px',
    borderRadius: '5px',
    fontSize: '0.85rem',
    color: '#475569'
  },
  section: {
    marginTop: '40px'
  },
  roomCard: {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    padding: '20px',
    borderRadius: '8px',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'transform 0.2s, box-shadow 0.2s'
  },
  actionCard: {
    background: '#4f46e5',
    color: 'white',
    padding: '30px',
    borderRadius: '10px',
    textDecoration: 'none',
    textAlign: 'center'
  },
  chatContainer: {
    background: 'white',
    height: '60vh',
    display: 'flex',
    flexDirection: 'column',
    borderRadius: '10px',
    overflow: 'hidden',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
  },
  messagesArea: {
    flex: 1,
    padding: '20px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    background: '#f8fafc'
  },
  messageBubble: {
    maxWidth: '70%',
    padding: '10px 15px',
    borderRadius: '15px',
    marginBottom: '5px'
  },
  chatInputArea: {
    padding: '15px',
    borderTop: '1px solid #e2e8f0',
    display: 'flex',
    gap: '10px'
  }
};

function App() {
  return (
    <AppProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/admin" element={<AdminManagePage />} />
          <Route path="/create-assignment" element={<CreateAssignmentPage />} />
          <Route path="/submit/:id" element={<SubmitWorkPage />} />
          <Route path="/review/:id" element={<ReviewListPage />} />
          <Route path="/review-submission/:subId" element={<ReviewSubmissionPage />} />
          <Route path="/collaborate/:id" element={<CollaborationRoomPage />} />
          <Route path="/" element={<LoginPage />} />
        </Routes>
      </Router>
    </AppProvider>
  );
}

export default App;