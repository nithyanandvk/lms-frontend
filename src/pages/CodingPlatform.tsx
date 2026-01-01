import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { codeAPI } from '../utils/api';
import Editor from '@monaco-editor/react';
import type { editor } from 'monaco-editor';
import './CodingPlatform.css';

interface CodeHistory {
  id: string;
  title: string;
  language: string;
  code: string;
  savedAt: string;
}

const CodingPlatform = () => {
  const { isAuthenticated } = useAuth();
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [codeHistory, setCodeHistory] = useState<CodeHistory[]>([]);
  const [saveTitle, setSaveTitle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [error, setError] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  const languages = [
    { value: 'javascript', label: 'JavaScript', monaco: 'javascript' },
    { value: 'python', label: 'Python', monaco: 'python' },
    { value: 'java', label: 'Java', monaco: 'java' },
    { value: 'cpp', label: 'C++', monaco: 'cpp' },
    { value: 'c', label: 'C', monaco: 'c' },
    { value: 'typescript', label: 'TypeScript', monaco: 'typescript' },
    { value: 'go', label: 'Go', monaco: 'go' },
    { value: 'rust', label: 'Rust', monaco: 'rust' },
  ];

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedLanguage(e.target.value);
  };

  const handleEditorDidMount = (editor: editor.IStandaloneCodeEditor) => {
    editorRef.current = editor;
    // Configure editor options
    editor.updateOptions({
      fontSize: 14,
      minimap: { enabled: true },
      scrollBeyondLastLine: false,
      automaticLayout: true,
      tabSize: 2,
      wordWrap: 'on',
      formatOnPaste: true,
      formatOnType: true,
      suggestOnTriggerCharacters: true,
      quickSuggestions: true,
      acceptSuggestionOnCommitCharacter: true,
      acceptSuggestionOnEnter: 'on',
    });
  };

  const handleEditorChange = (value: string | undefined) => {
    setCode(value || '');
  };

  // Load code history on mount and when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadCodeHistory();
    }
  }, [isAuthenticated]);

  const loadCodeHistory = async () => {
    if (!isAuthenticated) return;
    
    setIsLoadingHistory(true);
    setError('');
    try {
      const response = await codeAPI.getCodeHistory();
      if (response.success) {
        setCodeHistory(response.codeHistory.map((item: any) => ({
          ...item,
          savedAt: new Date(item.savedAt).toLocaleString()
        })));
      }
    } catch (error: unknown) {
      console.error('Failed to load code history:', error);
      setError('Failed to load code history');
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleRun = async () => {
    if (!code.trim()) {
      setOutput('Error: No code to execute');
      return;
    }

    setIsRunning(true);
    setOutput('Running...\n');

    try {
      // Use backend execution for ALL languages
      const response = await codeAPI.executeCode(code, selectedLanguage);
      
      if (response.success) {
        setOutput(response.output || 'Code executed successfully (no output)');
      } else {
        setOutput(`Error: ${response.error || response.message || 'Execution failed'}`);
      }
    } catch (error: unknown) {
      let errorMessage = 'Execution failed';
      
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string; error?: string } } };
        if (axiosError.response?.data?.error) {
          errorMessage = axiosError.response.data.error;
        } else if (axiosError.response?.data?.message) {
          errorMessage = axiosError.response.data.message;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      setOutput(`Error: ${errorMessage}`);
    } finally {
      setIsRunning(false);
    }
  };


  const handleSave = async () => {
    if (!isAuthenticated) {
      alert('Please sign in to save your code!');
      return;
    }

    if (!code.trim()) {
      alert('Please write some code before saving!');
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      const title = saveTitle.trim() || `Code ${codeHistory.length + 1} - ${new Date().toLocaleDateString()}`;
      
      const response = await codeAPI.saveCode(title, selectedLanguage, code);
      
      if (response.success) {
        const newHistory: CodeHistory = {
          id: response.codeHistory.id,
          title: response.codeHistory.title,
          language: response.codeHistory.language,
          code: response.codeHistory.code,
          savedAt: new Date(response.codeHistory.savedAt).toLocaleString()
        };
        setCodeHistory([newHistory, ...codeHistory]);
        setSaveTitle('');
        alert('Code saved successfully!');
      }
    } catch (error: unknown) {
      console.error('Failed to save code:', error);
      let errorMessage = 'Failed to save code. Please try again.';
      
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string } } };
        if (axiosError.response?.data?.message) {
          errorMessage = axiosError.response.data.message;
        }
      }
      
      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadHistory = (historyItem: CodeHistory) => {
    setCode(historyItem.code);
    setSelectedLanguage(historyItem.language);
    setShowHistory(false);
  };

  const handleDeleteHistory = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!isAuthenticated) {
      alert('Please sign in to delete code!');
      return;
    }

    if (!confirm('Are you sure you want to delete this code?')) {
      return;
    }

    try {
      const response = await codeAPI.deleteCode(id);
      if (response.success) {
        setCodeHistory(codeHistory.filter(item => item.id !== id));
      }
    } catch (error: unknown) {
      console.error('Failed to delete code:', error);
      alert('Failed to delete code. Please try again.');
    }
  };

  return (
    <div className="coding-platform-page">
      <div className="coding-platform-container">
        {!isAuthenticated && (
          <div className="auth-warning" style={{
            padding: '1rem',
            marginBottom: '1rem',
            background: 'rgba(255, 193, 7, 0.1)',
            border: '1px solid rgba(255, 193, 7, 0.3)',
            borderRadius: '10px',
            color: '#ffc107',
            textAlign: 'center'
          }}>
            Please sign in to save and access your code history.
          </div>
        )}
        {error && (
          <div className="error-message" style={{
            padding: '1rem',
            marginBottom: '1rem',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '10px',
            color: '#ef4444',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}
        <div className="platform-header">
          <h1 className="platform-title">Coding Platform</h1>
          <div className="platform-actions">
            <div className="history-dropdown-wrapper">
              <button
                className="history-button"
                onClick={() => {
                  if (isAuthenticated) {
                    setShowHistory(!showHistory);
                    if (!showHistory) {
                      loadCodeHistory();
                    }
                  } else {
                    alert('Please sign in to view your code history!');
                  }
                }}
                disabled={!isAuthenticated}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 3h18v18H3zM9 9h6v6H9z" />
                  <path d="M9 1v6M15 1v6M9 17v6M15 17v6M1 9h6M1 15h6M17 9h6M17 15h6" />
                </svg>
                History ({codeHistory.length})
              </button>
              {showHistory && (
                <div className="history-dropdown">
                  {isLoadingHistory ? (
                    <div className="history-empty">Loading...</div>
                  ) : codeHistory.length > 0 ? (
                    <>
                      <div className="history-header">Saved Code</div>
                      <div className="history-list">
                        {codeHistory.map((item) => (
                          <div
                            key={item.id}
                            className="history-item"
                            onClick={() => handleLoadHistory(item)}
                          >
                            <div className="history-item-content">
                              <div className="history-item-title">{item.title}</div>
                              <div className="history-item-meta">
                                <span className="history-language">{item.language}</span>
                                <span className="history-date">{item.savedAt}</span>
                              </div>
                            </div>
                            <button
                              className="history-delete"
                              onClick={(e) => handleDeleteHistory(item.id, e)}
                              aria-label="Delete"
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              </svg>
                            </button>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="history-empty">No saved code yet</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="platform-content">
          <div className="code-section">
            <div className="code-header">
              <div className="language-selector">
                <label htmlFor="language">Language:</label>
                <select
                  id="language"
                  value={selectedLanguage}
                  onChange={handleLanguageChange}
                  className="language-dropdown"
                >
                  {languages.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="code-actions">
                <input
                  type="text"
                  placeholder="Enter title to save..."
                  value={saveTitle}
                  onChange={(e) => setSaveTitle(e.target.value)}
                  className="save-title-input"
                />
                <button 
                  className="save-button" 
                  onClick={handleSave}
                  disabled={isLoading || !isAuthenticated}
                >
                  {isLoading ? 'Saving...' : 'Save'}
                </button>
                <button 
                  className="run-button" 
                  onClick={handleRun}
                  disabled={isRunning}
                >
                  {isRunning ? 'Running...' : '▶ Run'}
                </button>
              </div>
            </div>

            <div className="code-editor-wrapper">
              <Editor
                height="500px"
                language={languages.find(l => l.value === selectedLanguage)?.monaco || 'javascript'}
                value={code}
                onChange={handleEditorChange}
                onMount={handleEditorDidMount}
                theme="vs-dark"
                options={{
                  fontSize: 14,
                  minimap: { enabled: true },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  wordWrap: 'on',
                  formatOnPaste: true,
                  formatOnType: true,
                  suggestOnTriggerCharacters: true,
                  quickSuggestions: {
                    other: true,
                    comments: true,
                    strings: true
                  },
                  acceptSuggestionOnCommitCharacter: true,
                  acceptSuggestionOnEnter: 'on',
                  snippetSuggestions: 'top',
                  parameterHints: { enabled: true },
                  hover: { enabled: true },
                  contextmenu: true,
                  quickSuggestionsDelay: 100,
                  suggestSelection: 'first',
                  wordBasedSuggestions: 'allDocuments',
                  // IntelliSense features
                  suggest: {
                    snippetsPreventQuickSuggestions: false,
                    showKeywords: true,
                    showSnippets: true,
                    showClasses: true,
                    showFunctions: true,
                    showVariables: true,
                    showModules: true,
                    showProperties: true,
                    showValues: true,
                    showReferences: true,
                  },
                }}
              />
            </div>
          </div>

          <div className="output-section">
            <div className="output-header">
              <h3 className="output-title">Output</h3>
              <button
                className="clear-output-button"
                onClick={() => setOutput('')}
              >
                Clear
              </button>
            </div>
            <div className="output-content">
              {output ? (
                <pre style={{ 
                  margin: 0, 
                  whiteSpace: 'pre-wrap',
                  wordWrap: 'break-word',
                  color: output.startsWith('Error:') ? '#ef4444' : 
                         output.includes('successfully') ? '#22c55e' : '#ffffff'
                }}>
                  {output}
                </pre>
              ) : (
                <span className="output-placeholder">Output will appear here...</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodingPlatform;

