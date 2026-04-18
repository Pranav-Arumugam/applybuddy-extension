import { useState, useEffect } from "react"
import applyBuddyApi from "../api/client"
import axios from "axios"
import {
  Lock,
  Rocket,
  TriangleAlert,
  ClipboardCheck,
  Briefcase,
  MapPin,
} from "lucide-react"

type AuthState = "loading" | "authenticated" | "unauthenticated"
type SyncState = "idle" | "syncing" | "success" | "error"
type JobData = {
  position: string
  company: string
  jobUrl: string
  jobDescription: string
  jobLocation: string
  jobMode: string | undefined
  jobType: string | undefined
}
interface AuthResponse {
  authenticated: boolean
  user: { userId: string; name: string }
}

function App() {
  const [authState, setAuthState] = useState<AuthState>("loading")
  const [jobData, setJobData] = useState<JobData | null>(null)
  const [syncState, setSyncState] = useState<SyncState>("idle")
  const [isFullPage, setIsFullPage] = useState<boolean>(true)

  async function syncJobToApplyFlow(): Promise<void> {
    if (!jobData) return
    setSyncState("syncing")
    try {
      await applyBuddyApi.post("/applybuddy", jobData)
      setSyncState("success")
      await chrome.storage.local.remove("currentJob")
      setTimeout(() => {
        setJobData(null)
        setSyncState("idle")
      }, 2000)
    } catch (error) {
      console.error("Error syncing job:", error)
      setSyncState("error")
    }
  }

  async function checkAuthStatus(): Promise<void> {
    try {
      await applyBuddyApi.get<AuthResponse>("/auth/status")
      setAuthState((prev) =>
        prev !== "authenticated" ? "authenticated" : prev,
      )
    } catch (error) {
      if (axios.isAxiosError(error))
        console.log("Auth status:", error.response?.status)
      setAuthState("unauthenticated")
    }
  }

  function fetchJobData() {
    chrome.storage.local.get(["currentJob", "isFullPage"], (result) => {
      setIsFullPage(result.isFullPage !== false)
      const job = result.currentJob as JobData | undefined
      if (job) setJobData(job)
    })
  }

  useEffect(() => {
    const initializeApp = async () => {
      await checkAuthStatus()
      fetchJobData()
    }
    initializeApp()
  }, [])

  return (
    <div
      style={{
        width: "360px",
        minHeight: "200px",
        background: "#0f1117",
        fontFamily: "'DM Sans', system-ui, sans-serif",
        color: "#e8eaf0",
        padding: "0",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "linear-gradient(135deg, #1a1d2e 0%, #0f1117 100%)",
          borderBottom: "1px solid #1e2235",
          padding: "14px 18px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <div
          style={{
            width: "28px",
            height: "28px",
            background: "linear-gradient(135deg, #3b82f6, #6366f1)",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "14px",
            fontWeight: "800",
            color: "white",
            letterSpacing: "-0.5px",
          }}
        >
          A
        </div>
        <div>
          <div
            style={{
              fontSize: "13px",
              fontWeight: "700",
              letterSpacing: "0.3px",
              color: "#e8eaf0",
            }}
          >
            ApplyBuddy
          </div>
          <div
            style={{
              fontSize: "10px",
              color: "#4b5278",
              letterSpacing: "0.5px",
              textTransform: "uppercase",
            }}
          >
            by ApplyFlow
          </div>
        </div>
        <div style={{ marginLeft: "auto" }}>
          {authState === "authenticated" && (
            <div
              style={{
                width: "7px",
                height: "7px",
                borderRadius: "50%",
                background: "#22c55e",
                boxShadow: "0 0 6px #22c55e",
              }}
            />
          )}
          {authState === "unauthenticated" && (
            <div
              style={{
                width: "7px",
                height: "7px",
                borderRadius: "50%",
                background: "#ef4444",
                boxShadow: "0 0 6px #ef4444",
              }}
            />
          )}
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: "16px 18px" }}>
        {/* Loading */}
        {authState === "loading" && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              color: "#4b5278",
            }}
          >
            <div
              style={{
                width: "16px",
                height: "16px",
                border: "2px solid #1e2235",
                borderTop: "2px solid #3b82f6",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
              }}
            />
            <span style={{ fontSize: "13px" }}>Checking authentication...</span>
          </div>
        )}

        {/* Unauthenticated */}
        {authState === "unauthenticated" && (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
          >
            <div
              style={{
                background: "#1a1d2e",
                border: "1px solid #2a2d42",
                borderRadius: "10px",
                padding: "14px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "22px", marginBottom: "6px" }}>
                <Lock size={22} color='#4b5278' />
              </div>
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: "600",
                  color: "#e8eaf0",
                  marginBottom: "4px",
                }}
              >
                Not logged in
              </div>
              <div
                style={{
                  fontSize: "11px",
                  color: "#4b5278",
                  lineHeight: "1.5",
                }}
              >
                Login to ApplyFlow to start tracking jobs
              </div>
            </div>
            <button
              onClick={() =>
                chrome.tabs.create({
                  url: "https://applyflow-10e4.onrender.com/login",
                })
              }
              style={{
                background: "linear-gradient(135deg, #3b82f6, #6366f1)",
                border: "none",
                borderRadius: "8px",
                padding: "10px",
                color: "white",
                fontSize: "12px",
                fontWeight: "600",
                cursor: "pointer",
                letterSpacing: "0.3px",
              }}
            >
              Login to ApplyFlow <Rocket size={13} />
            </button>
            <button
              onClick={checkAuthStatus}
              style={{
                background: "transparent",
                border: "1px solid #1e2235",
                borderRadius: "8px",
                padding: "9px",
                color: "#4b5278",
                fontSize: "11px",
                cursor: "pointer",
              }}
            >
              I've logged in, check again
            </button>
          </div>
        )}

        {/* Not full page */}
        {authState === "authenticated" && !isFullPage && (
          <div
            style={{
              background: "#1a1d2e",
              border: "1px solid #2a2d42",
              borderLeft: "3px solid #f59e0b",
              borderRadius: "10px",
              padding: "14px",
            }}
          >
            <div
              style={{
                fontSize: "12px",
                fontWeight: "600",
                color: "#f59e0b",
                marginBottom: "4px",
              }}
            >
              <span className='flex gap-2'>
                {" "}
                <TriangleAlert size={14} color='#f59e0b' /> Full page view
                required
              </span>
            </div>
            <div
              style={{ fontSize: "11px", color: "#4b5278", lineHeight: "1.6" }}
            >
              Click the job title to open it in full page view, then click the
              extension again.
            </div>
          </div>
        )}

        {/* No job data */}
        {authState === "authenticated" && !jobData && isFullPage && (
          <div
            style={{
              background: "#1a1d2e",
              border: "1px solid #1e2235",
              borderRadius: "10px",
              padding: "14px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "22px", marginBottom: "6px" }}>
              <Briefcase size={22} color='#4b5278' />
            </div>
            <div
              style={{ fontSize: "12px", color: "#4b5278", lineHeight: "1.6" }}
            >
              Open a LinkedIn job posting to capture it
            </div>
          </div>
        )}

        {/* Job data */}
        {authState === "authenticated" && jobData && (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "10px" }}
          >
            {/* Job card */}
            <div
              style={{
                background: "#1a1d2e",
                border: "1px solid #1e2235",
                borderRadius: "10px",
                padding: "14px",
              }}
            >
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: "700",
                  color: "#e8eaf0",
                  marginBottom: "4px",
                  lineHeight: "1.3",
                }}
              >
                {jobData.position}
              </div>
              <div
                style={{
                  fontSize: "12px",
                  color: "#3b82f6",
                  fontWeight: "600",
                  marginBottom: "8px",
                }}
              >
                {jobData.company}
              </div>
              <div
                style={{ display: "flex", flexDirection: "column", gap: "4px" }}
              >
                {jobData.jobLocation && (
                  <div
                    style={{
                      fontSize: "11px",
                      color: "#4b5278",
                      display: "flex",
                      gap: "6px",
                    }}
                  >
                    <span>
                      <MapPin size={11} color='#4b5278' />
                    </span>
                    <span>{jobData.jobLocation}</span>
                  </div>
                )}
                <div
                  style={{
                    display: "flex",
                    gap: "6px",
                    flexWrap: "wrap",
                    marginTop: "4px",
                  }}
                >
                  {jobData.jobType && (
                    <span
                      style={{
                        fontSize: "10px",
                        background: "#0f1117",
                        border: "1px solid #1e2235",
                        borderRadius: "4px",
                        padding: "2px 7px",
                        color: "#6b7280",
                        textTransform: "capitalize",
                      }}
                    >
                      {jobData.jobType}
                    </span>
                  )}
                  {jobData.jobMode && (
                    <span
                      style={{
                        fontSize: "10px",
                        background: "#0f1117",
                        border: "1px solid #1e2235",
                        borderRadius: "4px",
                        padding: "2px 7px",
                        color: "#6b7280",
                        textTransform: "capitalize",
                      }}
                    >
                      {jobData.jobMode}
                    </span>
                  )}
                </div>
              </div>
              <div
                style={{
                  marginTop: "8px",
                  paddingTop: "8px",
                  borderTop: "1px solid #1e2235",
                }}
              >
                <div
                  style={{
                    fontSize: "11px",
                    color: "#4b5278",
                    lineHeight: "1.5",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical" as const,
                    overflow: "hidden",
                  }}
                >
                  {jobData.jobDescription.substring(0, 120)}...
                </div>
              </div>
            </div>

            {/* Actions */}
            <button
              onClick={syncJobToApplyFlow}
              disabled={syncState === "syncing"}
              style={{
                background:
                  syncState === "syncing"
                    ? "#1e2235"
                    : "linear-gradient(135deg, #3b82f6, #6366f1)",
                border: "none",
                borderRadius: "8px",
                padding: "11px",
                color: syncState === "syncing" ? "#4b5278" : "white",
                fontSize: "12px",
                fontWeight: "600",
                cursor: syncState === "syncing" ? "not-allowed" : "pointer",
                letterSpacing: "0.3px",
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
              }}
            >
              {syncState === "syncing" ? (
                <>
                  <div
                    style={{
                      width: "12px",
                      height: "12px",
                      border: "2px solid #4b5278",
                      borderTop: "2px solid #6b7280",
                      borderRadius: "50%",
                      animation: "spin 0.8s linear infinite",
                    }}
                  />
                  Saving...
                </>
              ) : (
                <span className='flex gap-2'>
                  <Rocket size={13} /> "Add to ApplyFlow"
                </span>
              )}
            </button>

            {syncState === "success" && (
              <div
                style={{
                  background: "#0d1f17",
                  border: "1px solid #166534",
                  borderRadius: "8px",
                  padding: "10px",
                  fontSize: "12px",
                  color: "#22c55e",
                  textAlign: "center",
                  fontWeight: "600",
                }}
              >
                <span className='flex gap-2'>
                  <ClipboardCheck /> Job saved to ApplyFlow
                </span>
              </div>
            )}

            {syncState === "error" && (
              <div
                style={{
                  background: "#1f0d0d",
                  border: "1px solid #991b1b",
                  borderRadius: "8px",
                  padding: "10px",
                  fontSize: "12px",
                  color: "#ef4444",
                  textAlign: "center",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                }}
              >
                Failed to save.
                <button
                  onClick={syncJobToApplyFlow}
                  style={{
                    background: "transparent",
                    border: "1px solid #991b1b",
                    borderRadius: "4px",
                    padding: "2px 8px",
                    color: "#ef4444",
                    fontSize: "11px",
                    cursor: "pointer",
                  }}
                >
                  Retry
                </button>
              </div>
            )}

            <a
              href={jobData.jobUrl}
              target='_blank'
              rel='noopener noreferrer'
              style={{
                fontSize: "11px",
                color: "#4b5278",
                textAlign: "center",
                textDecoration: "none",
              }}
            >
              View original posting
            </a>
          </div>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        button:hover { opacity: 0.9; }
      `}</style>
    </div>
  )
}

export default App
