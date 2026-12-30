
import { useEffect, useState } from 'react'
import './AdminDashboard.css'

function AdminDashboard() {
  const API_URL = 'http://localhost:8080/api/applications'

  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const fetchApplications = async () => {
    setLoading(true)

    try {
      const response = await fetch(API_URL, {
        credentials: 'include'
      })

      if (response.status === 401 || response.status === 403) {
        throw new Error('Admin session expired. Please login again.')
      }

      if (!response.ok) {
        throw new Error('Unable to fetch applications')
      }

      const data = await response.json()
      setApplications(data)
      setError('')
    } catch (err) {
      setError(err.message || 'Cannot connect to backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApplications()
  }, [])

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(
        `${API_URL}/${id}/status?status=${status}`,
        {
          method: 'PUT',
          credentials: 'include'
        }
      )

      if (response.status === 401 || response.status === 403) {
        throw new Error('Admin session expired. Please login again.')
      }

      if (!response.ok) {
        throw new Error('Status update failed')
      }

      alert(`Application ${status} successfully!`)
      await fetchApplications()
    } catch (err) {
      alert(err.message || 'Unable to update application status.')
    }
  }

  const downloadResume = async (fileName) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/resumes/download/${encodeURIComponent(fileName)}`,
        {
          method: 'GET',
          credentials: 'include'
        }
      )

      if (response.status === 401 || response.status === 403) {
        throw new Error('Admin session expired. Please login again.')
      }

      if (!response.ok) {
        throw new Error('Unable to download resume.')
      }

      const blob = await response.blob()
      const fileURL = window.URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = fileURL
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      link.remove()

      window.URL.revokeObjectURL(fileURL)

    } catch (err) {
      alert(err.message || 'Resume download failed.')
    }
  }

  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      (app.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
      (app.email || '').toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' || app.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const pendingCount = applications.filter(
    app => app.status === 'Pending'
  ).length

  const acceptedCount = applications.filter(
    app => app.status === 'Accepted'
  ).length

  const rejectedCount = applications.filter(
    app => app.status === 'Rejected'
  ).length

  return (
    <div className="admin-dashboard">

      <header className="admin-header">
        <div className="admin-brand">
          <h1>JobConnect</h1>
          <p>Admin Dashboard</p>
        </div>
        <span className="admin-label">Administrator</span>
      </header>

      <main className="admin-container">

        <section className="admin-welcome">
          <h2>Welcome, Admin!</h2>
          <p>Manage job applications and candidate information.</p>
        </section>

        <section className="admin-stats">

          <div className="stat-card">
            <span className="stat-icon">📋</span>
            <h3>Total Applications</h3>
            <p>{applications.length}</p>
          </div>

          <div className="stat-card pending">
            <span className="stat-icon">⏳</span>
            <h3>Pending</h3>
            <p>{pendingCount}</p>
          </div>

          <div className="stat-card accepted">
            <span className="stat-icon">✅</span>
            <h3>Accepted</h3>
            <p>{acceptedCount}</p>
          </div>

          <div className="stat-card rejected">
            <span className="stat-icon">❌</span>
            <h3>Rejected</h3>
            <p>{rejectedCount}</p>
          </div>

        </section>

        <section className="applications-section">

          <div className="applications-heading">
            <div>
              <h2>Candidate Applications</h2>
              <p>Review candidate details and manage applications.</p>
            </div>

            <button className="refresh-button" onClick={fetchApplications}>
              ↻ Refresh
            </button>
          </div>

          <div className="admin-filters">

            <input
              type="text"
              placeholder="Search by candidate name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
            </select>

          </div>

          {loading && <p className="loading-message">Loading applications...</p>}

          {error && <p className="admin-error">{error}</p>}

          {!loading && !error && filteredApplications.length === 0 && (
            <div className="empty-message">
              <h3>No applications found</h3>
              <p>Try changing your search or status filter.</p>
            </div>
          )}

          <div className="application-list">

            {filteredApplications.map((app) => (

              <article className="application-card" key={app.id}>

                <div className="candidate-heading">
                  <div>
                    <h3>{app.fullName}</h3>
                    <p>Application ID: #{app.id}</p>
                  </div>

                  <span className={`status ${(app.status || 'Pending').toLowerCase()}`}>
                    {app.status || 'Pending'}
                  </span>
                </div>

                <div className="candidate-details">
                  <p><strong>Email:</strong> {app.email}</p>
                  <p><strong>Phone:</strong> {app.phone}</p>
                  <p><strong>Job ID:</strong> {app.jobId}</p>
                  <p><strong>Resume:</strong> {app.resumeFileName || 'Not uploaded'}</p>

                  {app.resumeFileName && (
                    <button
                      className="download-button"
                      onClick={() => downloadResume(app.resumeFileName)}
                    >
                      ⬇ Download Resume
                    </button>
                  )}
                </div>

                <div className="cover-letter">
                  <strong>Cover Letter</strong>
                  <p>{app.coverLetter || 'No cover letter provided.'}</p>
                </div>

                <div className="application-actions">

                  <button
                    className="accept-button"
                    disabled={app.status === 'Accepted'}
                    onClick={() => updateStatus(app.id, 'Accepted')}
                  >
                    ✓ Accept
                  </button>

                  <button
                    className="reject-button"
                    disabled={app.status === 'Rejected'}
                    onClick={() => updateStatus(app.id, 'Rejected')}
                  >
                    ✕ Reject
                  </button>

                </div>

              </article>

            ))}

          </div>
        </section>

      </main>

      <footer className="admin-footer">
        © 2026 JobConnect. All rights reserved.
      </footer>

    </div>
  )
}

export default AdminDashboard
